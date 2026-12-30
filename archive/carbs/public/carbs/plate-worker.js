// Only the public model and reference vectors are fetched. The photo stays in this worker.
const modelUrl = "https://huggingface.co/onnx-community/mobilenet_v2_1.0_224/resolve/c5903ea5f5bb219f02c85a778af0fedf14f502d8/onnx/model_fp16.onnx";
const size = 224;
const dimensions = 1001;

async function bytes(url) {
  const cache = url === modelUrl ? await caches.open("carbs-mobilenet-v1").catch(() => null) : null;
  const cached = await cache?.match(url);
  if (cached) return cached.arrayBuffer();
  const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", cache: "force-cache" });
  if (!response.ok) throw Error("download");
  const data = await response.arrayBuffer();
  if (cache && data.byteLength === 7024601) await cache.put(url, new Response(data)).catch(() => {});
  return data;
}

function pixels(bitmap, x, y, width) {
  const context = new OffscreenCanvas(size, size).getContext("2d");
  context.drawImage(bitmap, x, y, width, width, 0, 0, size, size);
  const rgba = context.getImageData(0, 0, size, size).data;
  const data = new Float32Array(3 * size * size);
  for (let p = 0; p < size * size; p++) {
    for (let c = 0; c < 3; c++) data[c * size * size + p] = rgba[4 * p + c] / 127.5 - 1;
  }
  return new ort.Tensor("float32", data, [1, 3, size, size]);
}

function normalized(vector, center) {
  const values = Float32Array.from(vector, (x, i) => x - center[i]);
  const length = Math.hypot(...values);
  return values.map(x => x / (length || 1));
}

self.onmessage = async ({data: file}) => {
  try {
    importScripts("/carbs/runtime/ort.wasm.min.js");
    ort.env.wasm.wasmPaths = self.location.origin + "/carbs/runtime/";
    ort.env.wasm.numThreads = 1;
    const [model, reference, bitmap] = await Promise.all([bytes(modelUrl), bytes("/carbs/plate-v1.bin"), createImageBitmap(file)]);
    if (model.byteLength !== 7024601 || reference.byteLength !== 100 * dimensions) throw Error("incomplete");
    const session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ["wasm"] });
    const vectors = Array.from({ length: 100 }, (_, i) => new Int8Array(reference, i * dimensions, dimensions));
    const mean = new Float32Array(dimensions);
    for (const row of vectors) for (let j = 0; j < dimensions; j++) mean[j] += row[j] / vectors.length;
    const known = vectors.map(v => normalized(v, mean));
    const side = Math.min(bitmap.width, bitmap.height);
    const scores = new Float32Array(known.length);
    // Assess the whole center and four overlapping crops, so multiple foods can surface.
    const crops = [[0.5, 0.5, 1], [0.15, 0.1, 0.57], [0.85, 0.1, 0.57], [0.15, 0.9, 0.57], [0.85, 0.9, 0.57]];
    if (bitmap.width / side > 1.6) crops.push([0.36, 0.12, 0.48], [0.64, 0.8, 0.48]);
    for (const [x, y, scale] of crops) {
      const width = side * scale;
      const input = pixels(bitmap, x * (bitmap.width - width), y * (bitmap.height - width), width);
      const { logits } = await session.run({ pixel_values: input });
      // Prefer a direct ImageNet class when it is the strongest prediction for a crop.
      const direct = {929:84, 933:88, 934:76, 936:24, 938:58, 939:59, 944:46, 946:49,
        949:25, 950:32, 951:28, 953:43, 954:35, 955:26, 958:44, 964:75};
      const peak = Math.max(...logits.data);
      const photo = direct[logits.data.indexOf(peak)];
      if (photo !== undefined && peak > 6) scores[photo] = Math.max(scores[photo], 0.6 + peak / 100);
      const multiplier = 127 / Math.max(...logits.data.map(Math.abs));
      const query = normalized(logits.data.map(value => value * multiplier), mean);
      known.forEach((row, i) => {
        let similarity = 0;
        for (let j = 0; j < dimensions; j++) similarity += row[j] * query[j];
        scores[i] = Math.max(scores[i], similarity * (scale === 1 ? 1 : 0.92));
      });
    }
    bitmap.close();
    const matches = Array.from(scores.keys()).sort((a, b) => scores[b] - scores[a]).filter(i => scores[i] >= 0.22).slice(0, 6);
    self.postMessage({matches});
  } catch {
    self.postMessage({error: true});
  }
};
