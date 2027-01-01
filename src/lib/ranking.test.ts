import { expect, test } from "vitest";
import { preferences } from "./matching";
import { PUMPS } from "./pumps";
import type { Answers } from "./questions";
import { rankPumps } from "./ranking";

const rank = (answers: Answers) => rankPumps(PUMPS.map((p) => ({ id: p.id, findings: preferences(answers, p) })));

test("the pump that meets the most preferences comes first, with its reasons", () => {
  const { ranked, decided } = rank({ tubing: "tubeless", water: "often", size: "very", phone: "iphone" });
  expect(decided).toBe(true);
  expect(ranked[0]).toMatchObject({ id: "omnipod-5", place: 1, shared: false, less: [] });
  expect(ranked[0]!.good).toHaveLength(3);
  expect(ranked.every((e) => e.place <= 3)).toBe(true);
});
test("Mobi is left out without an iPhone", () => {
  const { ranked, noPhone } = rank({ phone: "android", extended: "essential" });
  expect(noPhone).toEqual(["tandem-mobi"]);
  expect(ranked.map((e) => e.id)).not.toContain("tandem-mobi");
  expect(ranked[0]!.id).toBe("tandem-tslim");
});
test("equal pumps share a place and answers without a preference rank nothing", () => {
  const { ranked } = rank({ extended: "essential", phone: "iphone" });
  expect(ranked.map((e) => [e.place, e.shared])).toEqual([[1, true], [1, true], [3, true], [3, true]]);
  expect(rank({ phone: "iphone" }).decided).toBe(false);
});
test("staff see the patient's places and the last one too", () => {
  const { ranked, placed } = rank({ tubing: "tubeless", water: "often", size: "very", phone: "iphone" });
  expect(placed).toHaveLength(PUMPS.length);
  expect(placed.filter((e) => e.place <= 3)).toEqual(ranked);
});
test("a clinical block removes the pump without exposing the reason", () => {
  const findings = [{ rule: "pregnancy", kind: "block" as const, text: "private", weight: 0 }];
  const result = rankPumps(PUMPS.map((p) => ({ id: p.id, findings })));
  expect(result.ranked).toEqual([]);
  expect(JSON.stringify(result)).not.toContain("private");
});
test("Hebrew and hands-on control count for the Tandem pumps", () => {
  const { ranked } = rank({ language: "essential", phone: "iphone" });
  expect(ranked.slice(0, 2).map((e) => e.id)).toEqual(["omnipod-5", "minimed-780g"]);
  expect(rank({ intervention: "manual", phone: "iphone" }).ranked[0]!.id).toMatch(/^tandem/);
});
