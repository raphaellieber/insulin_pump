import { recordedScenes } from "./recording";
import recordings from "./recordings.json";
import { SCENES } from "./lesson";
import { expect, test } from "vitest";
import { SCENE_IDS, TOPICS } from "./guide-types";
import { GUIDES } from "./guides";
import { PUMPS } from "./pumps";

test.each(PUMPS.map((p) => p.id))("%s: every topic has text and a source, every scene has text", (id) => {
  const guide = GUIDES[id];
  expect(Object.keys(guide.topics)).toEqual(Object.keys(TOPICS));
  for (const t of Object.values(guide.topics)) {
    expect(t.short && t.more.every(Boolean) && t.more.length).toBeTruthy();
    expect(t.sources.length).toBeGreaterThan(0);
    for (const s of t.sources) expect(s).toMatch(/^https:\/\//);
    expect(new Set(t.sources).size).toBe(t.sources.length);
  }
  expect(Object.keys(guide.scenes)).toEqual([...SCENE_IDS]);
  expect(guide.fits.length).toBeGreaterThanOrEqual(3);
  expect(guide.consider.length).toBeGreaterThanOrEqual(3);
});

// Remove a scene from this list once its new text is recorded and indexed.
const AWAITING_VOICE = ["pump", "minimed-780g/change", "omnipod-5/change", "tandem-mobi/change", "tandem-mobi/power", "tandem-tslim/change", "tandem-tslim/power"];
test("audio matches its versioned text, and only the listed scenes wait for a recording", () => {
  const silent = (scenes: { id: string; text: string }[], prefix: string) => {
    const voiced = recordedScenes(scenes, prefix, recordings);
    return scenes.filter((s) => !voiced.includes(s.id)).map((s) => prefix + s.id);
  };
  const pending = [
    ...silent([...SCENES], ""),
    ...PUMPS.flatMap((p) => silent(SCENE_IDS.map((id) => ({ id, ...GUIDES[p.id].scenes[id] })), p.id + "/")),
  ];
  expect(pending.sort()).toEqual([...AWAITING_VOICE].sort());
  expect(recordedScenes([{ id: "body", text: "stale" }], "", recordings)).toEqual([]);
});
