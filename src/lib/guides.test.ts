import { allRecorded } from "./recording";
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

test("all audio matches its versioned text and a stale transcript falls back",()=>{
  expect(allRecorded(SCENES,"",recordings)).toBe(true);
  expect(allRecorded([{id:"body",text:"stale"}],"",recordings)).toBe(false);
  for(const p of PUMPS) expect(allRecorded(SCENE_IDS.map(id=>({id,...GUIDES[p.id].scenes[id]})),p.id+"/",recordings)).toBe(true);
});
