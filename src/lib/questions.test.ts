import { expect, test } from "vitest";
import { answersText, QUESTIONS } from "./questions";

test("the text a person sends to the clinic holds every question and the chosen answers", () => {
  const text = answersText({ tubing: "tubeless", questions: "שאלה לדוגמה" });
  for (const q of QUESTIONS) expect(text).toContain(q.title);
  expect(text).toContain("עדיף בלי צינורית");
  expect(text).toContain("שאלה לדוגמה");
  expect(text).not.toContain("tubeless");
});
