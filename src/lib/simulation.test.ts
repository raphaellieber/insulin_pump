import { beginCase, reviewCase } from "./practice-cases";
import { it, expect } from "vitest";
import { back, digit, go, meter, miniPress, setMode, setSignal, type Instrument } from "./instrument";
import { advance, durationLabel, rangeStats, timeLabel, value, startScene, status } from "./simulation";
import { menuFor, openPanel, type Panel } from "./device-menu";
import { PUMPS } from "./pumps";

function pick(s: Instrument, key: string) {
  const row = menuFor(s).rows.find((r) => r.key === key);
  expect(row?.run, key).toBeDefined();
  return row!.run!();
}

it.each(PUMPS)("$id keeps free practice independent from guided practice and uses the same meal trace for any example", (p) => {
  const meal = (n: string) => {
    const s = go(meter(p.id, true), "carbs");
    const filled = n.split("").reduce(digit, s);
    expect(filled.digits).toBe(n);
    return advance(go(go(filled, "review"), "done"), 7);
  };
  const a = meal("18"),
    b = meal("120");
  expect(a.readings).toEqual(b.readings);
  expect(value(a)).toBeGreaterThan(180);
  expect(a.log[1]?.text).toContain("18");
  expect(a.unread).toBe(1);
  expect(digit(go(meter(p.id), "carbs"), "1").digits).toBe("");
});

it.each(PUMPS)("$id records interruptions, sensor gaps and recovery", (p) => {
  const s = advance(setSignal(meter(p.id, true), "missing"), 4);
  expect(s.lost).toBe(20);
  expect(value(s)).toBeNull();
  expect(status(s)).toBe(p.tubeless ? "אוטומטי מוגבל" : p.id === "minimed-780g" ? "בדיקת SmartGuard" : "לפי הפרופיל");
  const recovered = setSignal(s, "recovered");
  expect(recovered.readings.at(-2)).toBeNull();
  expect(value(recovered)).not.toBeNull();
  expect(recovered.lost).toBe(0);
  expect(advance(s, 44).manual).toBe(p.id === "minimed-780g");
});

it.each(PUMPS)("$id stops the activity timer and supports reversible device actions", (p) => {
  const s = meter(p.id, true);
  const timed = setMode(s, "exercise");
  expect(advance(timed, 11).mode).toBe("exercise");
  if (p.id.startsWith("tandem")) expect(advance(timed, 12)).toMatchObject({ mode: "exercise", until: 0, unread: 0 });
  else expect(advance(timed, 12)).toMatchObject({ mode: "regular", until: 0, unread: 1 });
  const loaded = pick(pick(openPanel(s, "load"), "replace"), "new");
  expect(loaded.supply).toBe(100);
  expect(loaded.screen).toBe("home");
  const stopped = pick(openPanel(timed, "suspend"), "toggle");
  expect(advance(stopped, 24)).toMatchObject({ supply: s.supply, until: 0, mode: "regular", suspended: true });
  expect(pick(openPanel(stopped, "suspend"), "toggle").suspended).toBe(false);
  expect(back(openPanel(s, "suspend")).suspended).toBe(false);
  const low = advance(startScene(s, "low"), 4);
  expect(value(low)).toBeLessThan(70);
  expect(pick(openPanel(low, "alerts"), "read").unread).toBe(0);
});

it("opens all nine 780G menus and keeps the physical return path", () => {
  const s = meter("minimed-780g", true);
  const grid = miniPress(s, "select");
  for (let i = 0; i < 9; i++) {
    const panel = miniPress({ ...grid, cursor: i }, "select");
    expect(panel.screen).toBe("panel");
    expect(menuFor(panel).rows.length).toBeGreaterThan(0);
    expect(back(panel)).toMatchObject({ screen: "menu", cursor: i });
  }
  expect(miniPress(s, "up").panel).toBe("status");
  expect(miniPress(s, "right").panel).toBe("summary");
  expect(miniPress(s, "down").screen).toBe("bolus");
  expect(miniPress(miniPress(miniPress(s, "graph"), "up"), "left")).toMatchObject({ span: 6, offset: 1 });
});

it("keeps manual and automatic Omnipod controls separate", () => {
  const s = openPanel(meter("omnipod-5", true), "options");
  expect(menuFor(s).rows.some((r) => r.key === "suspend")).toBe(false);
  const manual = openPanel(pick(pick(s, "automation"), "toggle"), "options");
  expect(menuFor(manual).rows.some((r) => r.key === "exercise")).toBe(false);
  expect(pick(pick(manual, "suspend"), "toggle").suspended).toBe(true);
});

it("playback rolls past midnight with bounded charts and histories", () => {
  const s = advance(meter("tandem-mobi", true), 576);
  expect(s.readings).toHaveLength(289);
  expect(timeLabel(s.minute)).toBe("12:30");
  expect(timeLabel(s.minute - 1440)).toBe("12:30");
  expect(timeLabel(startScene(s, "night").minute)).toBe("22:00");
});

it.each(PUMPS)("$id walks every free-practice menu and returns to the caller", (p) => {
  const roots: Panel[] = p.tubeless
    ? ["options", "load", "alerts", "log", "history"]
    : p.needsPhone
      ? ["actions", "alerts", "settings", "status", "summary"]
      : p.id === "tandem-tslim"
        ? ["options", "status"]
        : ["graphs", "guard", "sound", "load", "insulin", "bg", "status", "paired", "settings"];
  const base = meter(p.id, true);
  for (const state of [base, { ...base, manual: true }, { ...base, suspended: true }, advance(setSignal(base, "missing"), 4)]) {
    const visited = new Set<Panel>();
    function walk(s: Instrument) {
      if (visited.has(s.panel)) return;
      visited.add(s.panel);
      const { title, rows } = menuFor(s);
      expect(title).toBeTruthy();
      expect(new Set(rows.map((r) => r.key)).size).toBe(rows.length);
      if (s.panel !== "schedule") expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect(row.label.trim()).toBeTruthy();
        if (!row.run) continue;
        const next = row.run();
        expect(next, s.panel + " / " + row.key).not.toEqual(s);
        expect(next.id).toBe(p.id);
        if (next.screen === "panel" && next.stack.length > s.stack.length) {
          expect(back(next)).toMatchObject({ screen: s.screen, panel: s.panel, cursor: s.cursor, stack: s.stack });
          walk(next);
        }
      }
    }
    for (const root of roots) walk(openPanel(state, root));
    for (const name of [
      "alerts",
      p.id.startsWith("tandem") ? "pumpSounds" : "sound",
      "choice",
      "status",
      "history",
      "pastAlerts",
      "load",
      "replace",
      "summary",
      "sensor",
    ])
      expect(visited.has(name as Panel), name).toBe(true);
  }
});
it.each(PUMPS)("$id preserves navigation during sensor gaps and abandons unfinished meal entries", (p) => {
  const s = meter(p.id, true);
  for (const state of [openPanel(s, "sensor"), { ...go(s, "graph"), span: 6, offset: 5 }, go(s, "lock")]) {
    const next = setSignal(advance(setSignal(state, "missing"), 3), "recovered");
    expect(next).toMatchObject({ screen: state.screen, stack: state.stack, span: state.span, offset: state.offset });
    expect(next.readings.at(-2)).toBeNull();
  }
  expect(setSignal({ ...go(s, "review"), digits: "51" }, "missing")).toMatchObject({ screen: "home", digits: "", mealTimes: [] });
});
it("keeps activity durations separate from clock times, including the 24 hour boundary", () => {
  expect(durationLabel(1440)).toBe("24:00");
  for (const id of ["omnipod-5", "minimed-780g"] as const) {
    const s = meter(id, true);
    const options = openPanel(go(s, "exercise"), "duration");
    const step = id === "omnipod-5" ? 60 : 30;
    expect(menuFor(options).rows.map((r) => r.key)).toEqual(
      Array.from({ length: 1440 / step }, (_, i) => "duration-" + (i + 1) * step),
    );
    const chosen = pick(options, "duration-1440");
    expect(setMode(chosen, "exercise").until).toBe(s.minute + 1440);
    expect(back(options).duration).toBe(s.duration);
  }
});
it("Omnipod confirmation, pause reminders and explicit resume are reversible", () => {
  const s = meter("omnipod-5", true);
  const confirm = openPanel(go(s, "exercise"), "activityConfirm");
  expect(pick(confirm, "cancel")).toMatchObject({ mode: "regular", screen: "exercise" });
  const started = pick(confirm, "confirm");
  expect(back(go(started, "exercise"))).toMatchObject({ screen: "basal", mode: "exercise" });
  const pause = pick(openPanel({ ...s, manual: true }, "suspend"), "pauseDuration");
  const paused = pick(pause, "toggle");
  expect(paused.remindAt).toBe(s.minute + 60);
  expect(advance(paused, 12)).toMatchObject({ suspended: true, unread: 1, remindAt: 0 });
  expect(pick(openPanel(paused, "suspend"), "toggle")).toMatchObject({ suspended: false, remindAt: 0 });
});
it("Tandem timers hand over to overnight sleep without restarting a manually stopped schedule", () => {
  const s = { ...meter("tandem-tslim", true), minute: 21 * 60 + 45, scheduleEnabled: true, timerEnabled: true };
  const run = advance(setMode(s, "exercise"), 3);
  expect(run.mode).toBe("exercise");
  expect(setMode(run, "regular").mode).toBe("sleep");
  expect(advance(run, 3)).toMatchObject({ mode: "sleep", scheduledSleep: true, until: 0 });
  expect(advance(run, 108)).toMatchObject({ mode: "regular", scheduledSleep: false });
  expect(advance(setMode(advance(run, 3), "regular"), 1).mode).toBe("regular");
  const actions = openPanel({ ...meter("tandem-mobi", true), scheduleEnabled: true }, "actions");
  const exercise = pick(actions, "exercise");
  expect(exercise).toMatchObject({ mode: "exercise", until: 0 });
  expect(pick(exercise, "sleep")).toMatchObject({ mode: "sleep", until: 0 });
});
it("dismisses individual Mobi notifications and retains the original alert log", () => {
  const alerts = openPanel(advance(setSignal(meter("tandem-mobi", true), "missing"), 4), "alerts");
  const next = pick(alerts, "item-0");
  expect(next.unread).toBe(1);
  expect(menuFor(next).rows.find((r) => r.key === "item-0")?.label).toContain("אין נתוני חיישן");
  expect(menuFor(pick(pick(next, "read"), "pastAlerts")).rows).toHaveLength(2);
});
it("counts only available samples and includes both threshold readings", () => {
  const base = meter("minimed-780g", true);
  expect(rangeStats({ ...base, readings: [69, 70, 180, 181, null] }, 24)).toEqual({
    count: 4,
    above: "25%",
    within: "50%",
    below: "25%",
  });
  expect(rangeStats(base, 24).count).toBe(288);
  expect(rangeStats(advance(setSignal(base, "missing"), 36), 3)).toMatchObject({ count: 0, within: "—" });
});
it("starts a fresh site reminder on set change without refilling the reservoir", () => {
  const s = meter("tandem-mobi", true);
  const load = pick(openPanel(openPanel(s, "load"), "reminder"), "site-24");
  const before = advance(load, 4);
  const changed = pick(pick(before, "set"), "change");
  expect(changed).toMatchObject({ lastSet: changed.minute, supply: before.supply, siteReminder: changed.minute + 1440 });
  expect(advance(changed, 288).log[0]?.text).toContain("החלפת סט");
});

it.each(PUMPS)("restores a cancelled carb edit on $id without adding a meal", (p) => {
  const base = go(meter(p.id, true), "bolus");
  const entry = { ...base, digits: "44" };
  const edit = go(entry, "carbs");
  expect(back({ ...edit, digits: "4" })).toMatchObject({ screen: "bolus", digits: "44", mealTimes: [] });
  if (p.id !== "minimed-780g") {
    const sample = pick(openPanel(entry, "glucose"), "sample-118");
    expect(sample).toMatchObject({ glucose: 118, digits: "44", screen: "bolus" });
    expect(back(sample)).toMatchObject({ screen: "home", glucose: null, digits: "" });
    expect(setSignal(openPanel(sample, "glucose"), "missing")).toMatchObject({ screen: "home", digits: "", glucose: null });
  }
});

it.each(PUMPS)("$id reviews actions in separate practice cases without assuming a treatment response", (p) => {
  const base = { ...meter(p.id, true), speed: 0 };
  const meal = beginCase(base, "meal");
  expect(meal.mealTimes).toHaveLength(1);
  expect(reviewCase(go({ ...meal, digits: "36" }, "done"))).toContain("שתי ארוחות");
  const gap = beginCase(meal, "signal");
  expect(gap.mealTimes).toHaveLength(0);
  expect(reviewCase(gap)).toContain("חסרים");
  expect(reviewCase(setSignal(gap, "recovered"))).toContain("חזרו");
  const pause = advance(beginCase(base, "pause"), 3);
  expect(pause.suspended).toBe(true);
  expect(pause.unread).toBeGreaterThan(0);
  expect(reviewCase(beginCase(pause, "supply"))).toContain("נמוך");
  const low = beginCase(pause, "low");
  expect(value(low)).toBeLessThan(70);
  expect(low.unread).toBeGreaterThan(0);
  expect(beginCase(low, null)).toEqual(base);
});
it("retains the prior display setting on Back and applies it only on Save", () => {
  const initial = openPanel(meter("tandem-tslim", true), "screen");
  const changed = pick(pick(initial, "timeout"), "choose-30");
  expect(back(changed).prefs.timeout).toBe(0);
  expect(pick(changed, "save")).toMatchObject({ panel: "screen", prefs: { timeout: 30 }, editor: null });
});

it.each(PUMPS)("$id retains the last point and separates a gap from suspension and manual control", ({ id }) => {
  const start = meter(id, true);
  const gap = setSignal(start, "missing");
  expect(gap.readings.at(-1)).toBe(value(start));
  if (id === "minimed-780g") {
    expect(advance(gap, 5).unread).toBe(0);
    expect(advance(gap, 6).log[0]?.text).toContain("אות חיישן אבד");
    expect(advance(setSignal(advance(gap, 5), "recovered"), 1).unread).toBe(0);
  }
  expect(value(gap)).toBeNull();
  expect(status(advance(gap, 1))).toBe("ממתינים לחיישן");
  expect(status(advance(gap, 2))).toBe(id === "minimed-780g" ? "בדיקת SmartGuard" : "ממתינים לחיישן");
  expect(status(advance({ ...gap, manual: true }, 4))).toBe("ידני");
  expect(status(advance({ ...gap, suspended: true }, 4))).toBe("מושהה");
});

it("MiniMed tracks the suspension separately and requires a checklist after exit", () => {
  const paused = pick(openPanel(meter("minimed-780g", true), "suspend"), "toggle");
  const before = advance(paused, 47);
  expect(before.manual).toBe(false);
  expect(pick(openPanel(before, "suspend"), "toggle").pausedMinutes).toBe(0);
  const exit = advance(before);
  expect(exit).toMatchObject({ manual: true, suspended: true });
  const resumed = pick(openPanel(exit, "suspend"), "toggle");
  expect(status(resumed)).toBe("ידני");
  const checklist = pick(openPanel(resumed, "automation"), "toggle");
  expect(checklist).toMatchObject({ manual: true, panel: "checklist" });
  expect(pick(pick(checklist, "automation"), "toggle").manual).toBe(false);
  const stopped = pick(openPanel(meter("minimed-780g", true), "connectSensor"), "confirm");
  expect(stopped).toMatchObject({ manual: true, sensorStopped: true });
});

it("distinguishes Omnipod Limited mode from its missing-values advisory and manual pause", () => {
  const gap = setSignal(meter("omnipod-5", true), "missing");
  const limited = advance(gap, 4);
  expect(status(limited)).toBe("אוטומטי מוגבל");
  expect(limited.unread).toBe(0);
  expect(advance(gap, 12).unread).toBe(0);
  const advisory = advance(gap, 13);
  expect(advisory.unread).toBe(1);
  expect(advance(advisory, 12).unread).toBe(2);
  expect(advisory.log[0]?.text).toContain("חסרים");
  expect(status(setSignal(advisory, "recovered"))).toBe("אוטומטי");
  expect(advance(setSignal(limited, "recovered"), 12).unread).toBe(0);
  const paused = advance({ ...gap, manual: true, suspended: true }, 13);
  expect(paused.unread).toBe(0);
  expect(status(setSignal(paused, "recovered"))).toBe("מושהה");
});
