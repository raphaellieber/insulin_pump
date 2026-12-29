import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
// A change anywhere in the shared teaching material conservatively reopens review.
export function reviewDigest(root = ".") {
  const hash = createHash("sha256");
  for (const name of [
    "package-lock.json",
    "scripts/prepare-carbs.mjs",
    "public/carbs/plate-worker.js",
    "public/carbs/plate-v1.bin",
  ]) {
    const bytes = readFileSync(join(root, name));
    hash.update(name + "\0");
    hash.update(name.endsWith(".bin") ? bytes : bytes.toString().replaceAll("\r\n", "\n"));
  }
  for (const dir of ["src", "public/audio"]) {
    for (const file of readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name).replaceAll("\\", "/"))
      .sort()) {
      if (file.endsWith("review-signoffs.json") || file.endsWith(".test.ts")) continue;
      hash.update(relative(root, file).replaceAll("\\", "/") + "\0");
      const bytes = readFileSync(file);
      hash.update(/\.(tsx?|json|css|svg)$/.test(file) ? bytes.toString().replaceAll("\r\n", "\n") : bytes);
    }
  }
  return hash.digest("hex");
}

// Rule descriptions alone do not capture changes in the implementation or its inputs.
export function ruleDigest() {
  const hash = createHash("sha256");
  for (const name of ["matching", "clinical", "questions", "pumps", "systems"]) {
    hash.update(readFileSync("src/lib/" + name + ".ts", "utf8").replaceAll("\r\n", "\n"));
  }
  return hash.digest("hex");
}
