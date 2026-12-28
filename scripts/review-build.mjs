import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
// A change anywhere in the shared teaching material conservatively reopens review.
export function reviewDigest() {
  const hash = createHash("sha256");
  for (const dir of ["src", "public/audio"]) {
    for (const file of readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name).replaceAll("\\", "/"))
      .sort()) {
      if (file.endsWith("review-signoffs.json") || file.endsWith(".test.ts")) continue;
      hash.update(file + "\0");
      const bytes = readFileSync(file);
      hash.update(/\.(tsx?|json|css)$/.test(file) ? bytes.toString().replaceAll("\r\n", "\n") : bytes);
    }
  }
  return hash.digest("hex");
}
