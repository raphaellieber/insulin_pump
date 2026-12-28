import { expect, test, vi } from "vitest";
import { lessons, sections, referencesByGroup } from "./staff-curriculum";
import { staffGuide } from "./staff-knowledge";

vi.mock("server-only", () => ({}));
const guide = staffGuide();

test("staff navigation covers each learning section and technical topic", () => {
  const ids = lessons.map((u) => u.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.every((id) => /^[a-z-]+$/.test(id) && !id.startsWith("case-"))).toBe(true);
  expect(new Set(lessons.map((u) => u.group))).toEqual(new Set(Object.keys(sections).filter((g) => g !== "cases")));
  for (const key of Object.keys(guide.topics)) expect(lessons.some((u) => u.detail === key)).toBe(true);
  for (const [, url] of Object.values(referencesByGroup)) expect(new URL(url!).protocol).toBe("https:");
});

test.each(guide.models)("every lesson has content for $short", (m) => {
  for (const u of lessons) {
    expect(u.title && u.question && u.steps.length && u.steps.every(Boolean) && u.check, u.id).toBeTruthy();
    const entries = [
      ...(u.device ? [u.device[m.id]] : []),
      ...(u.daily ? [m.daily[u.daily].short] : []),
      ...(u.detail ? [m.data[u.detail]] : []),
      ...(u.facts ?? []).map((k) => m.facts[k].text),
    ];
    expect(entries.length && entries.every(Boolean), u.id).toBeTruthy();
  }
  for (const [, url, keys] of m.refs) {
    expect(new URL(url).protocol).toBe("https:");
    for (const key of keys ?? [])
      expect(
        lessons.some((u) => [u.id, u.detail, u.group].includes(key)),
        key,
      ).toBe(true);
  }
});

test("every practice case has a review prompt, distinct choices and an explanation", () => {
  expect(guide.cases.length).toBeGreaterThan(0);
  for (const [title, topic, question, explanation, options, correct] of guide.cases) {
    expect(title && guide.reviewPrompts[topic] && question && explanation && options[correct]).toBeTruthy();
    expect(new Set(options).size).toBe(2);
  }
});
