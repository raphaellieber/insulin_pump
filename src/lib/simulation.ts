import type { CaseId } from "./practice-cases";
import { defaults, type Choice } from "./pump-preferences";
import type { Instrument, Mode, Signal } from "./instrument";

import {
  bolus,
  createPatient,
  displayGlucose,
  eat,
  progressPatient,
  referencePatient,
  walk,
  type Patient,
  type Pulse,
  type Traits,
} from "./physiology";

// Scripted curves for guided lessons and explicit graph drills only.
export const scenarios = {
  routine: { label: "שגרה", curve: [124, 126, 127, 131, 133, 129, 126, 121, 116, 113, 117, 120] },
  meal: {
    label: "אחרי ארוחה",
    curve: [126, 133, 144, 156, 170, 188, 198, 205, 202, 199, 191, 180, 168, 159, 150, 141, 132, 130],
  },
  walk: { label: "הליכה", curve: [123, 115, 108, 98, 89, 84, 79, 76, 75, 79, 85, 92, 99, 107, 110, 115] },
  high: {
    label: "עלייה ממושכת",
    curve: [124, 132, 145, 161, 174, 188, 206, 225, 238, 249, 253, 248, 236, 218, 204, 194, 179, 168, 155, 143, 132, 126],
  },
  night: { label: "לילה", curve: [106, 104, 102, 99, 97, 98, 102, 103, 103, 104, 104, 104] },
  low: { label: "ירידה חדה", curve: [93, 82, 71, 65, 61, 63, 67, 71, 74, 82, 92, 103, 111, 118] },
} as const;
export type Scenario = keyof typeof scenarios;
export const speeds = [1, 50, 200] as const;
export const tickMs = (speed: number) => 300_000 / speed;
// Fictional events for the running day. They do not operate the pump or log a bolus.
export const dayPlan: [number, Scenario, string][] = [
  [6 * 60, "routine", "בוקר"],
  [7 * 60 + 30, "meal", "ארוחת בוקר"],
  [12 * 60 + 45, "meal", "ארוחת צהריים"],
  [16 * 60, "walk", "הליכה"],
  [19 * 60, "meal", "ארוחת ערב"],
  [22 * 60, "night", "לילה"],
];
export type LogItem = { minute: number; text: string; alert: boolean; pending?: boolean };
export type Simulation = ReturnType<typeof initialSimulation>;
export function initialSimulation(live: boolean, minute = 12 * 60 + 30) {
  const readings: (number | null)[] = Array.from({ length: 289 }, (_, i) => {
    const t = i - 288;
    return Math.round(124 + Math.sin(t / 8) * 15 + Math.sin(t / 22) * 19 + Math.sin(t / 3) * 3);
  });
  return {
    live,
    patient: null as Patient | null,
    traits: referencePatient,
    mealPulse: 0 as 0 | Pulse,
    challenge: null as CaseId | null,
    startedAt: minute,
    checkedHistory: false,
    checkedGraph: false,
    minute,
    readings,
    offset: 0,
    speed: 50,
    dayRunning: false,
    ramp: null as { from: number; to: number; start: number; end: number } | null,
    simulated: readings.at(-1)!,
    scenario: "routine" as Scenario,
    step: 0,
    lost: 0,
    manual: false,
    suspended: false,
    pausedMinutes: 0,
    sound: false,
    vibration: false,
    quickEnabled: false,
    quickTaps: null as number | null,
    replacedAt: minute - 24 * 60,
    prefs: { ...defaults },
    editor: null as Choice | null,
    profiles: ["Demo 1", "Demo 2"],
    selectedProfile: 0,
    profileStarts: [480, 600],
    segment: 0,
    selectedEvent: null as LogItem | null,
    bgSample: 118,
    food: 0,
    customFoods: [
      { name: "תפוח", grams: 15 },
      { name: "כריך", grams: 36 },
    ],
    portions: 1,
    sensorStopped: false,
    snoozedUntil: 0,
    bgRemindAt: 0,
    podReminderSent: false,
    profile: 0,
    battery: 80,
    supply: 68,
    duration: 60,
    timerEnabled: false,
    pauseDuration: 30,
    remindAt: 0,
    scheduleEnabled: false,
    scheduleStart: 22 * 60,
    scheduleEnd: 7 * 60,
    scheduledSleep: false,
    siteReminder: 0,
    siteInterval: 0,
    lastSet: minute - 24 * 60,
    mealTimes: [] as number[],
    until: 0,
    lastMeal: null as number | null,
    log: [{ minute, text: "תחילת ההדגמה", alert: false }] as LogItem[],
    unread: 0,
  };
}
export function timeLabel(minute: number) {
  const n = ((minute % 1440) + 1440) % 1440;
  return String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
}
// Durations can reach 24:00. A wall-clock label wraps at midnight.
export function durationLabel(minutes: number) {
  return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
}
export function rangeStats(s: Instrument, hours: number, exerciseOnly = false) {
  const size = Math.min(hours * 12, exerciseOnly ? Math.max(0, (s.minute - s.startedAt) / 5) : Infinity);
  const values = (size ? s.readings.slice(-size) : []).filter((v): v is number => v !== null);
  const percent = (n: number) => (values.length ? Math.round((n / values.length) * 100) + "%" : "—");
  return {
    count: values.length,
    above: percent(values.filter((v) => v > 180).length),
    below: percent(values.filter((v) => v < 70).length),
    within: percent(values.filter((v) => v >= 70 && v <= 180).length),
  };
}
export function value(s: Instrument) {
  return s.signal === "missing" ? null : (s.readings.at(-1) ?? null);
}
export function trend(s: Instrument) {
  const now = value(s),
    before = s.readings.at(-2);
  if (now === null || before == null) return "";
  const d = now - before;
  return d >= 9 ? "↑" : d >= 4 ? "↗" : d <= -9 ? "↓" : d <= -4 ? "↘" : "→";
}
export function status(s: Instrument) {
  if (s.suspended) return "מושהה";
  if (s.manual) return "ידני";
  if (s.id === "minimed-780g" && s.lost > 5) return "בדיקת SmartGuard";
  if (s.lost >= 20) return s.id === "omnipod-5" ? "אוטומטי מוגבל" : "לפי הפרופיל";
  if (s.signal === "missing") return "ממתינים לחיישן";
  return s.mode === "sleep" ? "שינה" : s.mode === "exercise" ? (s.id === "minimed-780g" ? "יעד זמני" : "פעילות") : "אוטומטי";
}
export function record(s: Instrument, text: string, alert = false): Instrument {
  const log = [{ minute: s.minute, text, alert, pending: alert }, ...s.log].slice(0, 60);
  return { ...s, log, unread: log.filter((e) => e.pending).length };
}
export function acknowledge(s: Instrument, item?: LogItem): Instrument {
  const log = s.log.map((e) => (e.pending && (!item || item === e) ? { ...e, pending: false } : e));
  return {
    ...s,
    log,
    unread: log.filter((e) => e.pending).length,
    cursor: s.screen === "panel" && s.panel === "alerts" ? 0 : s.cursor,
  };
}
export function withPatient(s: Instrument, traits: Traits = referencePatient): Instrument {
  const glucose = s.readings.at(-1) ?? s.simulated;
  return {
    ...s,
    traits,
    simulated: glucose,
    patient: { ...createPatient(traits, glucose), comparison: [s.signal === "missing" ? null : glucose] },
    learning: false,
    mealPulse: 0,
    ramp: null,
  };
}

export function hasFlow(s: Instrument) {
  // The generic model reacts to explicit suspension. Supply indicators and Pod reminders
  // are display exercises and cannot establish the timing of a real interruption.
  return !s.suspended;
}

export function simulateBolus(s: Instrument, units: Pulse): Instrument {
  if (!s.patient || !hasFlow(s) || s.learning) return s;
  const patient = bolus(s.patient, units, s.minute);
  if (patient === s.patient) return s;
  return record({ ...s, patient }, "בולוס מדומה · " + units + " U");
}

function scripted(s: Instrument): Instrument {
  return s.patient ? record({ ...s, patient: null, mealPulse: 0 }, "מעבר לתרגיל גרף · המודל הפיזיולוגי הסתיים") : s;
}
function food(s: Instrument, grams: number): Instrument {
  if (!s.patient) return s;
  return { ...s, patient: eat(s.patient, grams), mealTimes: [...s.mealTimes.slice(-59), s.minute] };
}
function dayEvent(s: Instrument, scenario: Scenario): Instrument {
  if (!s.patient) return s;
  if (scenario === "walk") return { ...s, patient: walk(s.patient) };
  if (scenario === "meal") return food(s, 36);
  return s;
}

export function startScene(s: Instrument, scenario: Scenario): Instrument {
  if (scenario === "night") {
    const local = (s.minute + s.prefs.offset) % 1440;
    if (local >= 360 && local < 1320) s = advance(s, (1320 - local) / 5);
  }
  if (scenario === "low" || scenario === "high") s = scripted(s);
  s = dayEvent(s, scenario);
  return record(
    { ...s, scenario, ramp: null, step: 0 },
    scenarios[scenario].label + (s.patient && scenario === "meal" ? " · 36 גרם" : ""),
  );
}
export function rampTo(s: Instrument, to: number, minutes: number): Instrument {
  if (!Number.isInteger(to) || to < 40 || to > 400 || ![15, 30, 60, 120].includes(minutes)) return s;
  return record(
    { ...scripted(s), scenario: "routine", step: 0, ramp: { from: s.simulated, to, start: s.minute, end: s.minute + minutes } },
    "מסלול בדוי · " + to + " mg/dL בעוד " + minutes + " דקות",
  );
}
export function connection(s: Instrument, signal: Signal): Instrument {
  if (s.sensorStopped && signal !== "missing") return { ...s, notice: "יש להפעיל מחדש את החיישן דרך תפריט החיישן בהדגמה." };
  if (s.signal === signal) return s;
  const missing = signal === "missing";
  const last = s.readings.at(-1) ?? s.simulated;
  // Keep the last received point. Only a missed sample creates a gap.
  const readings = missing ? s.readings : [...s.readings.slice(0, -1), last];
  const patient =
    !missing && s.patient && s.patient.comparison.at(-1) === null
      ? { ...s.patient, comparison: [...s.patient.comparison.slice(0, -1), displayGlucose(s.patient.withoutBolus.sensor)] }
      : s.patient;
  return record(
    { ...s, patient, signal, lost: 0, readings },
    missing ? "אין נתוני חיישן" : "החיישן מחובר",
    missing && s.id.startsWith("tandem"),
  );
}
export function activity(s: Instrument, mode: Mode): Instrument {
  if (s.suspended || s.manual) return { ...s, notice: "מצבי הפעילות זמינים בהדגמה בזמן פעולה אוטומטית." };
  const timed = s.id === "tandem-tslim" ? s.timerEnabled : s.id !== "tandem-mobi";
  const until = mode === "exercise" && timed ? s.minute + s.duration : 0;
  const next = { ...s, mode, until, scheduledSleep: false, notice: "" };
  const changed = record(
    next,
    mode === "regular"
      ? "חזרה לשגרה"
      : mode === "sleep"
        ? "מצב שינה"
        : (s.id === "minimed-780g" ? "יעד זמני" : "פעילות") + (timed ? " · " + durationLabel(s.duration) : ""),
  );
  return s.mode === "exercise" && mode === "regular" ? reconcileSleep(changed) : changed;
}
export function inSleepWindow(s: Instrument) {
  const now = (s.minute + s.prefs.offset) % 1440;
  return s.scheduleStart < s.scheduleEnd
    ? now >= s.scheduleStart && now < s.scheduleEnd
    : now >= s.scheduleStart || now < s.scheduleEnd;
}
export function reconcileSleep(s: Instrument): Instrument {
  if (!s.id.startsWith("tandem")) return s;
  const active = s.scheduleEnabled && inSleepWindow(s) && !s.manual && !s.suspended;
  if (active && s.mode === "regular") return record({ ...s, mode: "sleep", scheduledSleep: true }, "תחילת שינה מתוזמנת");
  if (!active && s.scheduledSleep) return record({ ...s, mode: "regular", scheduledSleep: false }, "סיום שינה מתוזמנת");
  return s;
}
export function advance(state: Instrument, ticks = 1): Instrument {
  let s = state;
  for (let i = 0; i < ticks; i++) {
    const before = value(s);
    const minute = s.minute + 5;
    const local = (minute + s.prefs.offset) % 1440;
    const missing = s.signal === "missing";
    // Finish the interval before applying a scheduled meal or walk at its endpoint.
    const evolved = s.patient ? progressPatient(s.patient, hasFlow(s), missing) : null;
    if (evolved) s = { ...s, patient: evolved };
    const event = s.dayRunning && dayPlan.find(([at]) => at === local);
    if (event && !s.ramp) {
      s = record(
        { ...s, minute, scenario: event[1], step: 0 },
        "יום לדוגמה · " + event[2] + (s.patient && event[1] === "meal" ? " · 36 גרם" : ""),
      );
      s = dayEvent(s, event[1]);
    }
    let scenario = s.scenario,
      step = s.step + 1;
    if (step === scenarios[scenario].curve.length) {
      if (scenario !== "night" || (local >= 360 && local < 1320)) scenario = "routine";
      step = 0;
    }
    // Keep an independent hidden sample during gaps. Missing readings are never backfilled.
    const ramp = s.ramp;
    const baseline = scenarios[scenario].curve[step]!;
    const ambient = Math.round(6 * Math.sin(minute / 47) + 3 * Math.sin(minute / 19));
    // Ease into a different scene from the current point, including after a custom trace.
    const calm = scenario === "routine" || scenario === "night";
    const limit = calm ? 6 : scenario === "low" ? 20 : 16;
    const delta = baseline + (calm ? ambient : 0) - s.simulated;
    const patient = s.patient;
    const simulated = patient
      ? displayGlucose(patient.body.sensor)
      : ramp
        ? Math.round(ramp.from + ((ramp.to - ramp.from) * (minute - ramp.start)) / (ramp.end - ramp.start))
        : s.simulated + Math.max(-limit, Math.min(limit, delta));
    const next = missing ? null : simulated;
    const lost = missing ? s.lost + 5 : 0;
    const battery = Math.max(1, s.battery - Number(minute % 60 === 0));
    const supply = Math.max(1, s.supply - Number(!s.suspended && minute % 45 === 0));
    const pausedMinutes = s.suspended ? s.pausedMinutes + 5 : 0;
    s = {
      ...s,
      minute,
      step,
      scenario,
      lost,
      pausedMinutes,
      battery,
      supply,
      simulated,
      patient,
      ramp: ramp && minute < ramp.end ? ramp : null,
      readings: [...s.readings.slice(1), next],
    };
    if (s.prefs.highAlert && next !== null && next > 180 && (before ?? 0) <= 180) s = record(s, "ערך גבוה בדוגמה", true);
    if (s.prefs.lowAlert && next !== null && next < 70 && (before ?? 100) >= 70) s = record(s, "ערך נמוך בדוגמה", true);
    // Scripted review cue at the first five-minute tick beyond five minutes.
    // This is not an alarm delay or a prediction of the pump's exit timer.
    const mini = s.id === "minimed-780g";
    // Insulet PT-003176-AW pp. 353–354, 368. Limited is a state, not the missing-values advisory.
    if (s.id === "omnipod-5") {
      if (lost === 20 && !s.manual && !s.suspended) s = record(s, "20 דקות ללא קריאות ב־Pod · אוטומטי מוגבל");
      // The first five-minute sample beyond one hour, then hourly if readings stay absent.
      if (lost > 60 && (lost - 65) % 60 === 0 && !s.manual && !s.suspended)
        s = record(s, "ערכי רמת הסוכר ממדידות החיישן חסרים · מעל שעה", true);
    } else if (mini) {
      // Hebrew Simplera Sync system guide pp. 166, 177–178. The gap and review cue are log entries.
      if (lost === 10 && !s.manual && !s.suspended) s = record(s, "תרגול · בדיקת SmartGuard");
      if (lost === 30 && !s.sensorStopped) s = record(s, "אות חיישן אבד · 30 דקות ללא תקשורת", true);
    } else if (s.prefs.lostAlert && lost === 20) s = record(s, "תרגול · " + lost + " דקות ללא נתונים · " + status(s), true);
    if (battery === 10 && minute % 60 === 0) s = record(s, "סוללה חלשה בדוגמה", true);
    if (s.prefs.lowSupply && supply === 8 && minute % 45 === 0 && !s.suspended) s = record(s, "יתרה נמוכה בדוגמה", true);
    if ((lost === 240 || pausedMinutes === 240) && mini && !s.manual)
      s = record({ ...s, manual: true, until: 0, mode: "regular" }, "מעבר לידני בדוגמה", true);
    if (s.remindAt && minute >= s.remindAt) s = record({ ...s, remindAt: 0 }, "תזכורת · ההשהיה עדיין פעילה", true);
    if (s.siteReminder && minute >= s.siteReminder) s = record({ ...s, siteReminder: 0 }, "תזכורת להחלפת סט בדוגמה", true);
    if (s.bgRemindAt && minute >= s.bgRemindAt) s = record({ ...s, bgRemindAt: 0 }, "תזכורת לבדיקה אחרי ארוחה בדוגמה", true);
    if (
      s.prefs.mealReminder &&
      (minute + s.prefs.offset) % 1440 === s.prefs.mealReminder &&
      (!s.lastMeal || minute - s.lastMeal > 60)
    )
      s = record(s, "תזכורת ארוחה בדוגמה", true);
    if (s.id === "omnipod-5" && !s.podReminderSent && minute - s.replacedAt >= (72 - s.prefs.podExpiry) * 60)
      s = record({ ...s, podReminderSent: true }, "תזכורת להחלפת Pod בדוגמה", true);
    if (s.snoozedUntil && minute >= s.snoozedUntil) s = { ...s, snoozedUntil: 0 };
    const expired = !!s.until && minute >= s.until;
    if (expired) s = record({ ...s, mode: "regular", until: 0 }, "הטיימר הסתיים", true);
    if (expired || (minute + s.prefs.offset) % 1440 === s.scheduleStart || (minute + s.prefs.offset) % 1440 === s.scheduleEnd)
      s = reconcileSleep(s);
  }
  return s;
}
export function logMeal(s: Instrument) {
  if (s.suspended) return { ...s, notice: "ההדגמה מושהית. חזרו לתפריט כדי לחדש אותה." };
  const meal = record(
    {
      ...s,
      patient: s.patient ? eat(s.patient, Number(s.digits)) : null,
      mealPulse: 0,
      scenario: "meal",
      ramp: null,
      step: 0,
      lastMeal: s.minute,
      bgRemindAt: s.prefs.bgReminder ? s.minute + s.prefs.bgReminder : 0,
      mealTimes: [...s.mealTimes.slice(-59), s.minute],
    },
    "ארוחה לדוגמה · " + s.digits + " גרם",
  );
  return s.mealPulse ? simulateBolus(meal, s.mealPulse) : meal;
}
