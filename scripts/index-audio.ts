import { existsSync, writeFileSync } from "node:fs";
import { demosFor } from "../src/lib/demos";
import { PUMPS } from "../src/lib/pumps";
import { GUIDES } from "../src/lib/guides";
import { SCENES } from "../src/lib/lesson";
import { recordingRevision } from "../src/lib/recording";

const revisions: Record<string, string> = {};
for (const scene of SCENES) revisions[scene.id] = recordingRevision(scene.id, scene.text);
for (const [pump, guide] of Object.entries(GUIDES)) {
  for (const [scene, part] of Object.entries(guide.scenes)) {
    const key = pump + "/" + scene;
    revisions[key] = recordingRevision(key, part.text);
  }
}
// The step-by-step demonstrations are recorded gradually, so index only the files that exist.
for (const { id } of PUMPS)
  for (const step of demosFor(id).flatMap((d) => d.steps)) {
    const key = "demos/" + id + "/" + step.id;
    if (existsSync("public/audio/" + key + ".mp3")) revisions[key] = recordingRevision(key, step.text);
  }
writeFileSync("src/lib/recordings.json", JSON.stringify(revisions, null, 2) + "\n");
