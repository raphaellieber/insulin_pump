import { writeFileSync } from "node:fs";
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
writeFileSync("src/lib/recordings.json", JSON.stringify(revisions, null, 2) + "\n");
