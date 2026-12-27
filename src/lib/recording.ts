import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Pin each reviewed transcript to its actual local MP3. Public files are checked at build time.
export function recordingRevision(key: string, text: string) {
  const bytes = readFileSync(join(process.cwd(), "public", "audio", key + ".mp3"));
  return createHash("sha256").update(text).update(bytes).digest("hex").slice(0, 20);
}

export function allRecorded(scenes: readonly { id: string; text: string }[], prefix: string, index: Record<string, string>) {
  return scenes.every((scene) => {
    const key = prefix + scene.id;
    try {
      return recordingRevision(key, scene.text) === index[key];
    } catch {
      return false;
    }
  });
}
