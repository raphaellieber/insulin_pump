// Rebuild the photo reference vectors using the same pinned MobileNet model as the browser worker.
// Usage: node scripts/index-plates.mjs path/to/model_fp16.onnx
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import * as ort from "onnxruntime-web";
ort.env.wasm.numThreads = 1;
const session = await ort.InferenceSession.create(await readFile(process.argv[2]));
const features = [];
const size = 224;
for (let i = 0; i < 100; i++) {
  const vectors = [];
  for (const margin of [0, 29, 47]) {
    const pixels = await sharp("public/carbs/foods-" + Math.floor(i / 25) + ".webp")
      .extract({ left: i % 5 * 192 + margin, top: Math.floor(i % 25 / 5) * 192 + margin,
        width: 192 - 2 * margin, height: 192 - 2 * margin })
      .resize(size, size).removeAlpha().raw().toBuffer();
    const data = new Float32Array(3 * size * size);
    for (let p = 0; p < size * size; p++) {
      for (let c = 0; c < 3; c++) data[c * size * size + p] = pixels[3 * p + c] / 127.5 - 1;
    }
    const output = await session.run({ pixel_values: new ort.Tensor("float32", data, [1, 3, size, size]) });
    vectors.push(output.logits.data);
  }
  const average = vectors[0].map((value, j) => value + vectors[1][j] + vectors[2][j]);
  const scale = 127 / Math.max(...average.map(Math.abs));
  features.push(...average.map(x => Math.round(x * scale)));
}
await writeFile("public/carbs/plate-v1.bin", new Int8Array(features));
await session.release();
