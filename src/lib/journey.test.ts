import { expect, it } from "vitest";
import { claims, state, signoff } from "./review-register";
import { timeline, queueFor } from "./follow-up";
import { preferences } from "./matching";
import { PUMPS } from "./pumps";
import { newRound, answer } from "./lab";
import { stops, schedules } from "./day";
import { rangeStats } from "./simulation";

it("isolates pump state and provides playable day schedules", () => {
  const lanes = newRound("auto", "try", 1560);
  expect(new Set(lanes.map((l) => l.s.id)).size).toBe(4);
  expect(lanes.every((l) => l.s.minute === 1560 && l.s.signal === "missing")).toBe(true);
  expect(rangeStats(lanes[0]!.s, 24, true).count).toBe(0);
  for (const indices of Object.values(schedules)) {
    expect(indices.length).toBeGreaterThan(0);
    expect(indices.every((n, i) => stops[n] && (i === 0 || indices[i - 1]! < n))).toBe(true);
  }
  const first = newRound("power", "try", 540)[0]!;
  expect(answer(first, PUMPS[0]!, "power", false)).toMatchObject({ error: true, step: 0 });
  expect(answer(first, PUMPS[0]!, "power", true)).toMatchObject({ done: false, step: 1 });
});
it("never infers clinical facts or a score from public answers", () => {
  for (const p of PUMPS) {
    const base = preferences({ tubing: "tubeless" }, p);
    for (const dailyBand of ["high", "low", "unknown"]) {
      expect(preferences({ tubing: "tubeless", dailyBand }, p)).toEqual(base);
    }
    expect(base.every((f) => f.weight === 0)).toBe(true);
  }
});
it("reopens review on changes and expiry and fails closed without approval", () => {
  const digest = "a".repeat(64);
  const entry = signoff.parse({
    status: "approved",
    reviewerRef: "fixture",
    date: "2026-01-01",
    next: "2027-01-01",
    section: "4",
    localScope: "test",
    digest,
  });
  expect(state(entry, digest, "2026-08-01")).toBe("approved");
  expect(state(entry, digest, "2027-01-01")).toBe("expired");
  expect(state(entry, "b".repeat(64), "2026-08-01")).toBe("changed");
  expect(state(undefined, digest)).toBe("hold");
  expect(state({ ...entry, status: "hold" }, digest)).toBe("hold");
  const all = claims(digest);
  expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
  expect(all.filter((c) => c.id.includes("/fact/"))).toHaveLength(PUMPS.length * 13);
});
it("separates decisions, unresolved issues and follow-up dates by clinic day", () => {
  const at = new Date("2026-07-01T22:00Z");
  const history = (...types: string[]) => types.map((type) => ({ type, at }));
  expect(queueFor(history("discussed", "plan-current"), false)).toEqual([]);
  expect(queueFor(history("discussed", "plan-current", "plan-issue", "plan-clear"), false)).toEqual([]);
  expect(queueFor(history("submitted", "plan-later", "plan-clarify"), false)).toEqual(["pending", "clarify"]);
  expect(queueFor(history("discussed", "plan-later"), false)).toEqual(["pending"]);
  expect(queueFor(history("plan-later", "chosen"), false)).toEqual([]);
  expect(queueFor(history("plan-training", "plan-issue"), true)).toEqual(["review", "training", "issue"]);
  expect(queueFor(history("plan-issue", "plan-clear"), false)).toEqual([]);
  expect(timeline(history("connected"), at)[0]).toMatchObject({ date: "2026-07-05", due: false });
  expect(queueFor(history("connected", "visit-3"), false, new Date("2026-07-06"))).toEqual([]);
  expect(queueFor(history("connected"), false, new Date("2026-07-29"))).toEqual(["due", "trial"]);
});
