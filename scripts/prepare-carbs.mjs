// Ship worker code, WASM and OCR language data with the app, on demand only.
import { copyFile, mkdir } from "node:fs/promises";
import { basename } from "node:path";

const dir = "public/carbs/runtime";
await mkdir(dir, { recursive: true });
for (const path of [
  "tesseract.js/dist/worker.min.js",
  ...["", "simd-", "relaxedsimd-"].map(simd => "tesseract.js-core/tesseract-core-" + simd + "lstm.wasm.js"),
  ...["heb", "eng"].map(lang => "@tesseract.js-data/" + lang + "/4.0.0_best_int/" + lang + ".traineddata.gz"),
  "onnxruntime-web/dist/ort.wasm.min.js",
  "onnxruntime-web/dist/ort-wasm-simd-threaded.mjs",
  "onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
]) await copyFile("node_modules/" + path, dir + "/" + basename(path));
