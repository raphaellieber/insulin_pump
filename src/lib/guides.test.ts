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
  // The same amount of space for every pump, so that none looks better by length.
  expect([guide.fits.length, guide.consider.length, guide.ask.length]).toEqual([4, 4, 4]);
});
