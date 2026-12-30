import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Pin each reviewed transcript to its actual local MP3. Public files are checked at build time.
export function recordingRevision(key: string, text: string) {
  const bytes = readFileSync(join(process.cwd(), "public", "audio", key + ".mp3"));
  return createHash("sha256").update(text).update(bytes).digest("hex").slice(0, 20);
}

/** The scenes whose recording says exactly what is on screen. The others play silently until recorded again. */
export function recordedScenes(scenes: readonly { id: string; text: string }[], prefix: string, index: Record<string, string>) {
  return scenes.filter((scene) => {
    const key = prefix + scene.id;
    try {
      return recordingRevision(key, scene.text) === index[key];
    } catch {
      return false;
    }
  }).map((scene) => scene.id);
}
