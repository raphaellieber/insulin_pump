import { describe, expect, it } from "vitest";
import type { ClinicalFacts } from "./clinical";
import { ageOn, clinicalSchema } from "./clinical";
import { RULES, matchPumps } from "./matching";
import type { Answers } from "./questions";
import { cleanAnswer } from "./questions";
import { currentStep, nextManualStep, trialDaysLeft } from "./progress";

const today = new Date("2026-12-22T10:00:00Z");
const adult: ClinicalFacts = { diabetesType: "type1", dailyUnits: 40, weightKg: 70, rapidInsulin6m: true, cgmEntitlement: true, diabetesRecommendation: true, pregnancy: "no", criteria: ["hba1c"] };
const run = (clinical: Partial<ClinicalFacts> = {}, answers: Answers = {}, birth = "1990-01-01") => {
  const list = matchPumps({ ...adult, ...clinical }, birth, answers, today);
  return { list, of: (id: string) => list.find((m) => m.pump.id === id)!, rules: (id: string) => list.find((m) => m.pump.id === id)!.findings.map((f) => f.rule) };
};

describe("eligibility", () => {
  it("lets an eligible adult consider all four", () => expect(run().list.map((m) => m.level)).toEqual(["fits", "fits", "fits", "fits"]));
  it("blocks every hybrid for type 2", () => expect(run({ diabetesType: "type2", criteria: ["resistance"] }).list.every((m) => m.level === "blocked")).toBe(true));
  it("checks adult sensor entitlement, a recommendation and six months of rapid insulin", () => {
    expect(run({ cgmEntitlement: false }).rules("omnipod-5")).toContain("adult-cgm");
    expect(run({ rapidInsulin6m: false }).rules("omnipod-5")).toContain("adult-rapid");
  });
  it("does not infer either entitlement or recommendation from legacy usage", () => {
    const check = (c: Partial<ClinicalFacts>) => run(c).list[0]!.findings.find(f => f.rule === "adult-cgm")?.text;
    const legacy = { regularCgm: true, cgmEntitlement: undefined, diabetesRecommendation: undefined };
    expect(check(legacy)).toMatch(/זכאות.*המלצה/);
    expect(check({ diabetesRecommendation: false })).toContain("המלצה");
    expect(check({ diabetesRecommendation: false })).not.toContain("זכאות");
    expect(check({ cgmEntitlement: false })).not.toContain("המלצה");
    expect(check({})).toBeUndefined();
  });
  it("describes the Tandem upper TDI input separately from device warnings", () => {
    for (const id of ["tandem-tslim","tandem-mobi"]) {
      expect(run({dailyUnits:200}).rules(id)).not.toContain("dose-range");
      expect(run({dailyUnits:201}).of(id).findings.find(f=>f.rule==="dose-range")?.text).toContain("להזין");
    }
  });
  it("does not ask that of a child", () => expect(run({ cgmEntitlement: false, rapidInsulin6m: false }, {}, "2015-01-01").of("omnipod-5").level).toBe("fits"));
  it("does not count the type 2 criterion for type 1", () => expect(run({ criteria: ["resistance"] }).rules("omnipod-5")).toContain("criterion"));
  it("blocks under the minimum age", () => expect(run({}, {}, "2025-06-01").list.every((m) => m.level === "blocked")).toBe(true));
});

describe("pregnancy", () => {
  it("requires reconciliation before counting a conflicting criterion, including on old records", () => {
    const input = { ...adult, criteria: ["pregnancy"] };
    expect(clinicalSchema.safeParse(input).success).toBe(false);
    expect(clinicalSchema.safeParse({ ...input, pregnancy: "planning" }).success).toBe(true);
    const r = run({ criteria: ["pregnancy"] });
    for (const m of r.list) {
      expect(m.level).toBe("check");
      expect(r.rules(m.pump.id)).toEqual(expect.arrayContaining(["criterion", "pregnancy"]));
    }
  });
  it("holds uncertain pregnancy indications for the team and excludes contraindicated automation", () => {
    const r = run({ pregnancy: "pregnant" });
    expect(r.of("omnipod-5").level).toBe("blocked");
    expect(r.of("tandem-mobi").level).toBe("check");
    expect(r.of("minimed-780g").level).toBe("blocked");
    expect(r.of("minimed-780g").findings.find(f => f.rule === "pregnancy")?.text).toContain("Simplera Sync");
    expect(r.of("tandem-tslim").level).toBe("check");
  });
  it("does not recommend any device before a pregnancy review", () => {
    const r = run({ pregnancy: "planning" }, { tubing: "tubeless", size: "very", water: "often" });
    expect(r.of("omnipod-5").level).toBe("check");
    expect(r.of("minimed-780g").findings).toContainEqual(expect.objectContaining({rule:"pregnancy",kind:"check"}));
    expect(r.list.every(m=>m.level==="check")).toBe(true);
  });
});

describe("insulin amount", () => {
  it("flags 200-unit pumps when they would last under two days", () => {
    const r = run({ dailyUnits: 110 });
    expect(r.of("omnipod-5").level).toBe("check");
    expect(r.of("minimed-780g").level).toBe("fits");
    expect(r.rules("minimed-780g")).toContain("reservoir");
  });
  it("says nothing when the amount is unknown", () => expect(run({ dailyUnits: null }).rules("omnipod-5")).not.toContain("reservoir"));
  it("flags doses outside the automatic mode's range", () => {
    expect(run({ dailyUnits: 4 }).rules("tandem-tslim")).toContain("dose-range");
    expect(run({ dailyUnits: 220 }).rules("tandem-tslim")).toContain("dose-range");
    expect(run({ dailyUnits: 220 }).rules("minimed-780g")).not.toContain("dose-range");
  });
});

describe("preferences", () => {
  it("keeps every pump visible regardless of competing preferences",()=>{
    const tubeless = run({}, {tubing:"tubeless", water:"often"});
    expect(tubeless.list.map(m=>m.pump.id)).toEqual(run({dailyUnits:80},{tubing:"detachable"}).list.map(m=>m.pump.id));
    expect(tubeless.rules("omnipod-5")).toContain("water");
  });
  it("blocks Mobi without an iPhone", () => {
    expect(run({}, { phone: "android" }).of("tandem-mobi").level).toBe("blocked");
    expect(run({}, { phone: "none" }).of("tandem-mobi").level).toBe("blocked");
    expect(run({}, { phone: "iphone" }).of("tandem-mobi").level).toBe("fits");
  });
  it("records sensor compromises when they matter", () => {
    expect(run({}, { sensor: "libre", keepSensor: "important" }).list[0]!.pump.id).toBe("omnipod-5");
    expect(run({}, { sensor: "libre", keepSensor: "open" }).rules("minimed-780g")).not.toContain("sensor");
  });
});

it("gives every rule its own id and an explanation", () => {
  expect(new Set(RULES.map((r) => r.id)).size).toBe(RULES.length);
  expect(RULES.every((r) => r.describe.length > 20)).toBe(true);
});

describe("small helpers", () => {
  it("counts age by birthday", () => {
    expect(ageOn("2008-12-22", today)).toBe(18);
    expect(ageOn("2008-12-23", today)).toBe(17);
  });
  it("rejects unknown answers", () => {
    expect(cleanAnswer("tubing", "nonsense")).toBeNull();
    expect(cleanAnswer("nope", "x")).toBeNull();
    expect(cleanAnswer("handling", ["vision", "x", "vision"])).toEqual(["vision"]);
    expect(cleanAnswer("questions", "a".repeat(2000))).toHaveLength(1000);
  });
  it("only offers a manual step once its prerequisite is recorded", () => {
    const done = new Set(["created", "sent", "opened"]);
    expect(nextManualStep(done)).toBeUndefined();
    done.add("submitted");
    expect(nextManualStep(done)?.type).toBe("discussed");
    done.add("discussed");
    expect(nextManualStep(done)).toBeUndefined();
    done.add("chosen");
    expect(nextManualStep(done)?.type).toBe("ordered");
  });
  it("finds the furthest step and what needs attention", () => {
    const ago = (d: number) => new Date(today.getTime() - d * 86_400_000);
    expect(currentStep(["created", "submitted", "sent"])).toBe("submitted");
    expect(trialDaysLeft(ago(10), today)).toBe(20);
    expect(trialDaysLeft(new Date("2026-07-01T22:00Z"), new Date("2026-07-26T21:00Z"))).toBe(5);
    expect(trialDaysLeft(ago(31), today)).toBeNull();
  });
});
