import type { Instrument, Mode, Signal } from "./instrument";

// Fictional playback only. These curves never depend on a dose, body metric,
// carb amount or therapy setting. The menus and chart share one five-minute clock.
export const scenarios = {
  routine: { label: "שגרה", curve: [124, 126, 127, 131, 133, 129, 126, 121, 116, 113, 117, 120] },
  meal: {
    label: "אחרי ארוחה",
    curve: [126, 133, 144, 156, 170, 188, 198, 205, 202, 199, 191, 180, 168, 159, 150, 141, 132, 130],
  },
  walk: { label: "הליכה", curve: [123, 115, 108, 98, 89, 84, 79, 76, 75, 79, 85, 92, 99, 107, 110, 115] },
  night: { label: "לילה", curve: [106, 104, 102, 99, 97, 98, 102, 103, 103, 104, 104, 104] },
  low: { label: "ירידה חדה", curve: [93, 82, 71, 65, 61, 63, 67, 71, 74, 82, 92, 103, 111, 118] },
} as const;
export type Scenario = keyof typeof scenarios;
export type LogItem = { minute: number; text: string; alert: boolean };
export type Simulation = ReturnType<typeof initialSimulation>;
export function initialSimulation(live: boolean) {
  const minute = 12 * 60 + 30;
  const readings: (number | null)[] = Array.from({ length: 289 }, (_, i) => {
    const t = i - 288;
    return Math.round(124 + Math.sin(t / 8) * 15 + Math.sin(t / 22) * 19 + Math.sin(t / 3) * 3);
  });
  return {
    live,
    minute,
    readings,
    offset: 0,
    speed: 1,
    scenario: "routine" as Scenario,
    step: 0,
    lost: 0,
    manual: false,
    suspended: false,
    sound: false,
    vibration: false,
    quickEnabled: false,
    quickTaps: null as number | null,
    replacedAt: minute - 24 * 60,
    profile: 0,
    brightness: 100,
    battery: 80,
    supply: 68,
    duration: 60,
    until: 0,
    lastMeal: null as number | null,
    log: [{ minute, text: "תחילת ההדגמה", alert: false }] as LogItem[],
    unread: 0,
  };
}
export function timeLabel(minute: number) {
  const n = (minute + 1440) % 1440;
  return String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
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
  if (s.lost >= 20) return s.id === "omnipod-5" ? "אוטומטי מוגבל" : s.id === "minimed-780g" ? "בדיקת SmartGuard" : "לפי הפרופיל";
  if (s.signal === "missing") return "ממתינים לחיישן";
  return s.mode === "sleep" ? "שינה" : s.mode === "exercise" ? (s.id === "minimed-780g" ? "יעד זמני" : "פעילות") : "אוטומטי";
}
export function record(s: Instrument, text: string, alert = false): Instrument {
  return { ...s, log: [{ minute: s.minute, text, alert }, ...s.log].slice(0, 60), unread: Math.min(9, s.unread + Number(alert)) };
}
export function startScene(s: Instrument, scenario: Scenario): Instrument {
  if (scenario === "night") {
    const local = s.minute % 1440;
    if (local >= 360 && local < 1320) s = advance(s, (1320 - local) / 5);
  }
  return record({ ...s, scenario, step: 0 }, scenarios[scenario].label);
}
export function connection(s: Instrument, signal: Signal): Instrument {
  if (s.signal === signal) return s;
  const missing = signal === "missing";
  const last = s.readings.at(-1) ?? scenarios[s.scenario].curve[s.step]!;
  const readings = [...s.readings.slice(0, -1), missing ? null : last];
  return record({ ...s, signal, lost: 0, readings, offset: 0 }, missing ? "אין נתוני חיישן" : "החיישן מחובר", missing);
}
export function activity(s: Instrument, mode: Mode): Instrument {
  if (s.suspended || s.manual) return { ...s, notice: "מצבי הפעילות זמינים בהדגמה בזמן פעולה אוטומטית." };
  const until = mode === "exercise" ? s.minute + s.duration : 0;
  const next = { ...s, mode, until };
  return record(
    next,
    mode === "regular"
      ? "חזרה לשגרה"
      : mode === "sleep"
        ? "מצב שינה"
        : (s.id === "minimed-780g" ? "יעד זמני" : "פעילות") + " · " + s.duration + " דק׳",
  );
}
export function advance(state: Instrument, ticks = 1): Instrument {
  let s = state;
  for (let i = 0; i < ticks; i++) {
    const before = value(s);
    const minute = s.minute + 5;
    let scenario = s.scenario,
      step = s.step + 1;
    if (step === scenarios[scenario].curve.length) {
      if (scenario !== "night") scenario = "routine";
      step = 0;
    }
    const missing = s.signal === "missing";
    const next = missing ? null : scenarios[scenario].curve[step]!;
    const lost = missing ? s.lost + 5 : 0;
    const battery = Math.max(1, s.battery - Number(minute % 60 === 0));
    const supply = Math.max(1, s.supply - Number(!s.suspended && minute % 45 === 0));
    s = { ...s, minute, step, scenario, lost, battery, supply, readings: [...s.readings.slice(1), next] };
    if (next !== null && next > 180 && (before ?? 0) <= 180) s = record(s, "ערך גבוה בדוגמה", true);
    if (next !== null && next < 70 && (before ?? 100) >= 70) s = record(s, "ערך נמוך בדוגמה", true);
    if (lost === 20) s = record(s, "20 דקות ללא נתונים · " + status(s), true);
    if (battery === 10 && minute % 60 === 0) s = record(s, "סוללה חלשה בדוגמה", true);
    if (supply === 8 && minute % 45 === 0 && !s.suspended) s = record(s, "יתרה נמוכה בדוגמה", true);
    if (lost === 240 && s.id === "minimed-780g" && !s.manual)
      s = record({ ...s, manual: true, until: 0, mode: "regular" }, "מעבר לידני בדוגמה", true);
    if (s.until && minute >= s.until) s = record({ ...s, mode: "regular", until: 0 }, "הטיימר הסתיים", true);
  }
  return s;
}
export function logMeal(s: Instrument) {
  if (s.suspended) return { ...s, notice: "ההדגמה מושהית. חזרו לתפריט כדי לחדש אותה." };
  return record({ ...s, scenario: "meal", step: 0, lastMeal: s.minute }, "ארוחה לדוגמה · " + s.digits + " גרם");
}
