import { expect, test, vi } from "vitest";
import { lessons, sections, referencesByGroup, topicSources, relatedTopics } from "./staff-curriculum";
import { exercises } from "./staff-assessment";
import { atStep, walkthrough } from "./staff-walkthrough";
import { staffGuide } from "./staff-knowledge";

vi.mock("server-only", () => ({}));
const guide = staffGuide();

test("staff navigation covers each learning section and technical topic", () => {
  const ids = lessons.map((u) => u.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.every((id) => /^[a-z-]+$/.test(id) && !id.startsWith("case-"))).toBe(true);
  for (const [id, topics] of Object.entries(relatedTopics)) {
    expect(ids).toContain(id);
    for (const target of topics) expect(ids, id).toContain(target);
  }
  const all = [...lessons, ...exercises(guide)];
  expect(new Set(all.map((u) => u.group))).toEqual(new Set(Object.keys(sections)));
  expect(new Set(all.map((u) => u.id)).size).toBe(all.length);
  for (const unit of all) {
    const refs = topicSources(unit);
    expect(refs.length, unit.id).toBeGreaterThan(0);
    for (const [name, url] of refs) {
      expect(name).toBeTruthy();
      expect(new URL(url).protocol).toBe("https:");
    }
  }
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

test.each(guide.models)("each lesson and case has an actionable on-device exercise for $short", (model) => {
  const ids = [...lessons, ...exercises(guide)].map((u) => u.id);
  for (const topic of ids) {
    const { goal, check, start, steps } = walkthrough(model.id, topic);
    expect(goal && check && steps.length, topic).toBeTruthy();
    let previous = start;
    for (const { control, label, after } of steps) {
      expect(control && label, topic).toBeTruthy();
      expect(atStep(previous, after), topic + " " + control).toBe(false);
      expect(after.screen, topic).not.toBe("done");
      previous = after;
    }
    if (topic === "meal") expect(previous).toMatchObject({ screen: "review", digits: "36", lastMeal: null });
    if (topic === "activity") expect(previous.mode).toBe("exercise");
    if (topic === "recovery") expect(previous).toMatchObject({ screen: "panel", panel: "status", signal: "recovered" });
    if (topic === "intro") expect(previous).toMatchObject({ screen: "graph", span: 6 });
    if (topic === "change") expect(previous.supply).toBe(100);
  }
});
