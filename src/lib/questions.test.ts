import { expect, test } from "vitest";
import { answersText, EXTRAS, QUESTIONS } from "./questions";

test("the summary excludes skipped branches, empty extras and duplicate questions", () => {
  const all = [...QUESTIONS, ...EXTRAS];
  expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
  const text = answersText({ sensor: "none", keepSensor: "important" });
  expect(text).not.toContain(QUESTIONS.find((q) => q.id === "keepSensor")!.title);
  for (const q of EXTRAS) expect(text).not.toContain(q.title);
});

test("the text a person sends to the clinic holds every question and the chosen answers", () => {
  const text = answersText({ tubing: "tubeless", questions: "שאלה לדוגמה" });
  for (const q of QUESTIONS) expect(text).toContain(q.title);
  expect(text).toContain("עדיף בלי צינורית");
  expect(text).toContain("שאלה לדוגמה");
  expect(text).not.toContain("tubeless");
});
