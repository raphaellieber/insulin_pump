// Preview lesson edits with Windows speech. Keep previews separate from the published narration.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Mp3Encoder } from "@breezystack/lamejs";
import { SCENES } from "../src/lib/lesson";

const work = mkdtempSync(path.join(tmpdir(), "narration-"));
const list = path.join(work, "scenes.json");
writeFileSync(list, JSON.stringify(SCENES.map(({ id, text }) => ({ id, text }))));
execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "scripts/speak.ps1", "-Scenes", list, "-OutDir", work], { stdio: "inherit" });

const output = path.join("test-results", "windows-narration");
mkdirSync(output, { recursive: true });
let total = 0;
for (const { id } of SCENES) {
  const wav = readFileSync(path.join(work, `${id}.wav`));
  const rate = wav.readUInt32LE(24), channels = wav.readUInt16LE(22), bits = wav.readUInt16LE(34);
  if (channels !== 1 || bits !== 16) throw new Error(`Unexpected WAV format: ${channels} channels, ${bits} bits`);
  const start = wav.indexOf("data") + 8;
  const samples = new Int16Array(wav.buffer.slice(wav.byteOffset + start, wav.byteOffset + wav.length - ((wav.length - start) % 2)));
  const encoder = new Mp3Encoder(1, rate, 64);
  const mp3 = [encoder.encodeBuffer(samples), encoder.flush()];
  writeFileSync(path.join(output, `${id}.mp3`), Buffer.concat(mp3.map((b) => Buffer.from(b))));
  total += samples.length / rate;
  console.log(id, (samples.length / rate).toFixed(1), "s");
}
rmSync(work, { recursive: true, force: true });
console.log("total", total.toFixed(0), "s", output);
