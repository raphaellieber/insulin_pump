import { expect, test, vi } from "vitest";
import { exercises, recordChoice } from "./staff-assessment";
import { lessons } from "./staff-curriculum";
import { staffGuide } from "./staff-knowledge";

vi.mock("server-only", () => ({}));

test("a wrong answer followed by a correction retains the first attempt separately by model", () => {
  const a = recordChoice({}, "all/safety-low", 0);
  const b = recordChoice(a, "all/safety-low", 1);
  const c = recordChoice(b, "tandem-mobi/safety-low", 2);
  expect(c["all/safety-low"]).toEqual({ first: 0, latest: 1 });
  expect(c["tandem-mobi/safety-low"]).toEqual({ first: 2, latest: 2 });
});

test("practice has a key, feedback, debrief and a real route back to the lesson", () => {
  const practice = exercises(staffGuide());
  for (const unit of practice) {
    expect(
      lessons.some((u) => u.id === unit.reviewId),
      unit.id,
    ).toBe(true);
    const { answers, correct } = unit.quiz!;
    expect(answers[correct] && unit.question && unit.check && unit.steps[0]).toBeTruthy();
    expect(new Set(answers).size).toBe(answers.length);
    expect(unit.question.includes(answers[correct]!)).toBe(false);
  }
  const safety = practice.filter((unit) => unit.group === "safety");
  expect(safety.map((u) => u.reviewId)).toEqual(
    expect.arrayContaining(["low", "sick", "delivery", "duplicate", "mismatch", "restart", "hospital", "distress"]),
  );
});

test("urgent routes lead with escalation and preserve safety boundaries", () => {
  for (const id of ["low", "delivery", "duplicate", "sick", "occlusion"]) {
    expect(lessons.find((u) => u.id === id)?.emphasis, id).toContain("101");
  }
  expect(lessons.find((u) => u.id === "low")?.emphasis).toContain("אין לתת דבר דרך הפה");
  expect(lessons.find((u) => u.id === "restart")?.steps.join(" ")).toContain("ארוך טווח");
});
