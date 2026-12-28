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
    expect(start.digits, topic).toBe("");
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

test.each(guide.models)("clinical cases preserve timestamps and distinguish a signal from automation on $short", ({ id }) => {
  const last = (topic: string) => walkthrough(id, topic).steps.at(-1)!.after;
  const gap = last("case-2");
  expect(gap.minute).toBe(16 * 60 + 35);
  expect(gap.signal).toBe("recovered");
  expect(gap.readings.slice(-7, -1)).toEqual(Array(6).fill(null));
  expect(gap.readings.at(-8)).not.toBeNull();
  const warning = last("case-9").selectedEvent!;
  if (id === "omnipod-5") {
    expect(warning.text).toContain("חסרים");
    expect(warning.minute - last("case-9").startedAt).toBe(65);
  } else if (id === "minimed-780g") {
    expect(warning.text).toContain("אות חיישן אבד");
    expect(warning.minute - last("case-9").startedAt).toBe(30);
  } else expect(warning.text).toBe("אין נתוני חיישן");
  const recovery = last("recovery");
  expect(recovery.manual).toBe(id === "minimed-780g");
  expect(atStep({ ...recovery, manual: !recovery.manual }, recovery)).toBe(false);
  expect(atStep({ ...recovery, suspended: true }, recovery)).toBe(false);
  for (const topic of ["low", "case-1", "case-6", "case-2"]) {
    const s = last(topic);
    expect(s.log.every((event) => event.minute <= s.minute)).toBe(true);
  }
  const event = last("case-8");
  expect(event.selectedEvent?.text).toContain("תיקון");
  expect(atStep({ ...event, selectedEvent: { ...event.selectedEvent!, minute: 0 } }, event)).toBe(false);
});

test.each(guide.models)("safety simulations agree with the clinical stems on $short", ({ id }) => {
  const scenario = (topic: string) => walkthrough(id, "safety-" + topic).start;
  expect(scenario("sick").readings.at(-1)).toBe(165);
  expect(scenario("low").readings.at(-1)).toBeLessThan(70);
  expect(scenario("restart")).toMatchObject({ manual: true, suspended: true });
  const leaking = scenario("delivery");
  expect(leaking.readings.at(-1)).toBeGreaterThan(180);
  expect(leaking.suspended).toBe(false);
  expect(leaking.log.some((event) => event.text.includes("חסימה"))).toBe(false);
  expect(scenario("duplicate").mealTimes).toHaveLength(1);
  expect(scenario("mismatch").readings.slice(-3)).toEqual([119, 119, 119]);
});
test("local warnings, editions and transition instructions stay attached to the right model", () => {
  const mini = guide.models.find(m => m.id === "minimed-780g")!;
  const pod = guide.models.find(m => m.id === "omnipod-5")!;
  expect(mini.refs.some(([, url]) => url.includes("M060261C008DOC1"))).toBe(true);
  expect(mini.refs.some(([, url, keys]) => url.includes("M056003C002DOC1") && keys?.includes("pregnancy"))).toBe(true);
  expect(mini.data.learn).toContain("מחצות");
  expect(mini.data.recovery).toContain("קריאת דם חדשה");
  expect(pod.data.learn).toContain("לפחות 48");
  expect(pod.data.activity).toContain("יעד מחשבון הבולוס");
  expect(pod.data.recovery).toContain("חמש דקות לפחות");
  expect(lessons.find(u => u.id === "mismatch")?.device?.[pod.id]).toContain("אין להשתמש ב־Omnipod 5 עם Dexcom");
});
