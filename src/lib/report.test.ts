import { expect, test } from "vitest";
import { comparisonEntries, makeReport, isCurrent } from "./report";
import { cleanAnswer, missingAnswers, visibleQuestions, summaryQuestions, withAnswer, QUESTIONS } from "./questions";
import { systems } from "./systems";
import { practice, tasks } from "./practice";
import { PUMPS } from "./pumps";
import type { ClinicalFacts } from "./clinical";

const adult: ClinicalFacts = {
  diabetesType: "type1",
  dailyUnits: 65,
  weightKg: 65,
  pregnancy: "no",
  rapidInsulin6m: true,
  cgmEntitlement: true, diabetesRecommendation: true,
  criteria: ["hba1c"],
};
const birth = "1980-01-01";
test("the 13 topics branch and reject hidden or ambiguous combinations", () => {
  expect(QUESTIONS).toHaveLength(13);
  const a = withAnswer({ sensor: "g7", keepSensor: "important" }, "sensor", "none");
  expect(a.keepSensor).toBeUndefined();
  expect(visibleQuestions(a)).toHaveLength(12);
  expect(missingAnswers(a).some((q) => q.id === "keepSensor")).toBe(false);
  expect(cleanAnswer("control", ["phone", "any"])).toBeNull();
  expect(cleanAnswer("control", ["pump", "controller"])).toEqual(["pump", "controller"]);
  expect(summaryQuestions({}, 1)[0]?.id).toBe("filledBy");
});
test("comparison keeps every tie at the cutoff and never promotes unranked rows", () => {
  const { entries } = makeReport(adult, birth, {});
  for (const ranks of [
    [null, null, null, null],
    [1, null, null, null],
    [1, 2, 3, 4],
    [1, 1, 3, 4],
    [1, 2, 2, 4],
    [1, 1, 1, 1],
  ]) {
    const rows = entries.map((e, i) => ({ ...e, rank: ranks[i] ?? null }));
    const count = ranks.filter((rank) => rank === 1 || rank === 2).length;
    expect(comparisonEntries(rows)).toEqual(rows.slice(0, count));
    expect(comparisonEntries([...rows].reverse())).toEqual(rows.slice(0, count).reverse());
  }
});

test("catalogue order, missing clinical values and outdated versions stay explicit", () => {
  const report = makeReport(adult, birth, { dailyBand: "low", planning: "skip", cycle: "skip" });
  expect(report.entries.map((e) => e.rank)).toEqual([null, null, null, null]);
  expect(isCurrent({ report, revision: 4 }, 5)).toBe(false);
  expect(isCurrent({ report, revision: 4 }, 4)).toBe(true);
  expect(isCurrent({ report: { ...report, questionnaire: 1 }, revision: 4 }, 4)).toBe(false);
  expect(isCurrent({ report: { ...report, evidence: "prior" }, revision: 4 }, 4)).toBe(false);
  for (const units of [66, null])
    expect(makeReport({ ...adult, dailyUnits: units }, birth, { dailyBand: "low" }).entries.every((e) => e.level !== "fits")).toBe(true);
});
test("a supported control route counts once and preferences never override restrictions", () => {
  const report = makeReport({ ...adult, dailyUnits: 40 }, birth, {
    phone: "android",
    control: ["pump", "phone"],
    extended: "essential",
    sensor: "g7",
    keepSensor: "important",
  });
  expect(report.entries.map(e=>e.id)).toEqual(PUMPS.map(p=>p.id));
  expect(report.entries.find(e=>e.id==="tandem-tslim")?.findings.filter(f=>f.rule==="control")).toHaveLength(1);
  expect(report.entries.find((e) => e.id === "tandem-mobi")?.level).toBe("blocked");
  expect(makeReport({ ...adult, diabetesType: "type2" }, birth, {}).entries.every((e) => e.level === "blocked")).toBe(true);
});
test("reports expire at the clinic midnight when age rules change", () => {
  const report = makeReport(adult, "2008-07-14", {}, new Date("2026-07-13T20:59Z"));
  expect(report.reviewOn).toBe("2026-07-14");
  expect(isCurrent({ report, revision: 1 }, 1, new Date("2026-07-13T20:59Z"))).toBe(true);
  expect(isCurrent({ report, revision: 1 }, 1, new Date("2026-07-13T21:00Z"))).toBe(false);
});
test.each(PUMPS)("all $id scenarios have separate correct and retry paths and referenced facts", (p) => {
  const { scenarios } = practice(p);
  expect(Object.keys(scenarios).sort()).toEqual(Object.keys(tasks).sort());
  for (const scene of Object.values(scenarios)) {
    expect(scene.summary.length).toBeGreaterThan(15);
    for (const step of scene.steps) expect(step.action).not.toEqual(step.other);
  }
  for (const row of Object.values(p.facts)) expect(row.source.startsWith("https://")).toBe(true);
  expect(p.facts.automation.text).toContain(systems[p.id].name);
});
