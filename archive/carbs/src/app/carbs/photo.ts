import { library } from "@/lib/carbs";
import { photoSuggestions } from "@/lib/meal-input";

export async function readLabel(file: File, signal: AbortSignal) {
  const { createWorker } = await import("tesseract.js");
  signal.throwIfAborted();
  const root = location.origin + "/carbs/runtime";
  const worker = await createWorker(["heb", "eng"], 1, {
    workerPath: root + "/worker.min.js", corePath: root, langPath: root,
    workerBlobURL: false, errorHandler: () => {},
  });
  const stop = () => { void worker.terminate(); };
  try {
    signal.throwIfAborted();
    signal.addEventListener("abort", stop, { once: true });
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const scale = Math.min(2, 2000 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d")!;
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const result = await worker.recognize(canvas);
    return result.data.text;
  } finally {
    signal.removeEventListener("abort", stop);
    stop();
  }
}

export async function readPlate(file: File, signal: AbortSignal) {
  const worker = new Worker("/carbs/plate-worker.js");
  const ids = await new Promise<number[]>((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    worker.onmessage = e => e.data.error ? reject(Error("plate")) : resolve(e.data.matches);
    worker.onerror = () => reject(Error("worker"));
    worker.postMessage(file);
  }).finally(() => worker.terminate());
  return photoSuggestions(ids.flatMap(id => library.filter(f => f.photo === id).slice(0, 1)));
}
