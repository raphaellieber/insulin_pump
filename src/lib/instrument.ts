import type { PumpId } from "./pump-types";
import type { Task } from "./practice";

import { durationLabel, activity, advance, connection, initialSimulation, logMeal, value, type Simulation } from "./simulation";
import type { DemoScreen } from "./demos";
import { closePanel, menuFor, openPanel, type Panel } from "./device-menu";

export type Screen =
  | "asleep"
  | "panel"
  | "home"
  | "menu"
  | "insulin"
  | "bolus"
  | "carbs"
  | "review"
  | "done"
  | "activity"
  | "exercise"
  | "sleep"
  | "graph"
  | "status"
  | "pod"
  | "basal"
  | "lock"
  | "notifications"
  | "guard"
  | "more";
export type Mode = "regular" | "exercise" | "sleep";
export type Signal = "online" | "missing" | "recovered";
export type Instrument = Simulation & {
  learning: boolean;
  mealTarget?: string;
  stack: { screen: Screen; cursor: number; panel: Panel }[];
  panel: Panel;
  /** Set only in the step-by-step demonstrations. */
  demo?: DemoScreen;
  id: PumpId;
  screen: Screen;
  cursor: number;
  mode: Mode;
  signal: Signal;
  phone: boolean;
  digits: string;
  savedDigits: string;
  glucose: number | null;
  span: number;
  unlock: number;
  notice: string;
};
export const meter = (id: PumpId, live = false, minute?: number): Instrument => ({
  ...initialSimulation(live, minute),
  learning: false,
  duration: id === "tandem-tslim" ? 30 : 60,
  stack: [],
  panel: "options",
  id,
  screen: "home",
  cursor: 0,
  mode: "regular",
  signal: "online",
  phone: true,
  digits: "",
  savedDigits: "",
  glucose: null,
  span: 3,
  unlock: 0,
  notice: "",
});
export const miniGrid = ["graph", "guard", "sound", "set", "insulin", "bg", "status", "paired", "settings"] as const;
export const gridLabels = [
  "History & Graph",
  "SmartGuard",
  "Sound & Vibration",
  "Reservoir & Set",
  "Insulin",
  "Blood Glucose",
  "Status",
  "Paired Devices",
  "Settings",
];
export const keys = ["up", "left", "select", "right", "down", "back", "graph"] as const;
export type Key = (typeof keys)[number];
export const keyName: Record<Key, string> = {
  up: "למעלה",
  down: "למטה",
  left: "שמאלה",
  right: "ימינה",
  select: "בחירה",
  back: "חזרה",
  graph: "גרף",
};
export const sample = "36";
export const guidedGrams = (s: Instrument) => s.mealTarget ?? sample;
export const modeTitle = (s: Instrument) =>
  s.mode === "regular" ? "שגרה" : s.mode === "sleep" ? "שינה" : s.id === "minimed-780g" ? "יעד זמני" : "פעילות";
export function go(s: Instrument, screen: Screen): Instrument {
  if (s.live && screen === "done") {
    if (s.suspended) return { ...s, notice: "הפעולה מושהית בהדגמה." };
    s = logMeal(s);
  }
  const off = screen === "asleep" || screen === "lock";
  const clear = screen === "home" || off;
  return {
    ...s,
    mealPulse: 0,
    offset: 0,
    span: s.id === "tandem-tslim" && off ? 3 : s.span,
    editor: null,
    savedDigits: screen === "carbs" ? s.digits : "",
    glucose: clear || screen === "done" ? null : s.glucose,
    stack: clear ? [] : s.stack,
    screen,
    cursor: screen === "menu" && s.id === "minimed-780g" ? 4 : 0,
    unlock: 0,
    notice: "",
    digits: clear ? "" : s.digits,
  };
}
// The guided clock is paused. Skip ahead only in the graph exercise so a
// disconnect/reconnect pair leaves visible missing samples, even on a fast tap.
export const graphSkipMinutes = 30;
export function setSignal(s: Instrument, signal: Signal) {
  if (!s.live) return { ...go(s, s.screen === "graph" ? "graph" : "home"), signal };
  if (s.signal === signal) return s;
  if (s.learning && s.screen === "graph" && signal === "missing")
    return advance(connection({ ...s, offset: 0 }, signal), graphSkipMinutes / 5);
  const exit =
    ["bolus", "carbs", "review", "done"].includes(s.screen) ||
    (s.screen === "panel" && (s.panel === "glucose" || s.panel === "calculation"));
  return connection(exit ? go(s, "home") : s, signal);
}
export function inspectedReading(s: Instrument) {
  return s.offset === 0 ? value(s) : (s.readings.at(-1 - s.offset) ?? null);
}
export function podExpiry(s: Instrument) {
  const expiry = s.replacedAt + 72 * 60;
  const minutes = expiry - s.minute;
  const days = Math.floor((expiry + s.prefs.offset) / 1440) - Math.floor((s.minute + s.prefs.offset) / 1440);
  const banner =
    minutes <= 0 ? "expired" : minutes <= 360 ? "change" : minutes <= Math.max(12, s.prefs.podExpiry) * 60 ? "soon" : null;
  return { expiry, minutes, days, banner };
}
export function setMode(s: Instrument, mode: Mode) {
  if (mode === "sleep" && (s.id === "minimed-780g" || s.id === "omnipod-5")) return s;
  return s.live ? activity(go(s, "home"), mode) : { ...go(s, "home"), mode };
}
export const validCarbs = (s: Instrument) => (s.live && !s.learning ? /^[1-9][0-9]{0,2}$/.test(s.digits) : s.digits === guidedGrams(s));
// Only fictional food entries. Guided practice uses a fixed example.
export function digit(s: Instrument, value: string): Instrument {
  if (s.screen !== "carbs") return s;
  if (value === "delete") return { ...s, digits: s.digits.slice(0, -1), notice: "" };
  if (s.live && !s.learning) {
    const digits = s.digits + value;
    return /^[1-9][0-9]{0,2}$/.test(digits)
      ? { ...s, digits, notice: "" }
      : { ...s, notice: "הזינו מספר שלם חיובי עד שלוש ספרות." };
  }
  if (value !== guidedGrams(s)[s.digits.length]) return { ...s, notice: "בתרגול מזינים רק את המספר שמופיע בדוגמה." };
  return { ...s, digits: s.digits + value, notice: "" };
}
export function back(s: Instrument) {
  if (s.screen === "panel") return closePanel(s);
  if (s.live && s.screen === "home") return s;
  if (s.live && (s.screen === "lock" || s.screen === "asleep")) return s;
  if (s.live && s.screen === "exercise" && s.id === "omnipod-5" && !s.stack.length) return go(s, "basal");
  if (s.live && s.screen === "bolus" && s.id === "minimed-780g" && !s.stack.length) return go(s, "home");
  if (s.live && s.stack.length && ["graph", "bolus", "activity", "exercise", "sleep"].includes(s.screen)) {
    if (s.id === "minimed-780g" && s.screen === "graph" && s.panel === "graphs")
      return { ...go(s, "panel"), cursor: s.cursor };
    if ((s.screen === "exercise" || s.screen === "sleep") && s.id === "tandem-tslim") return go(s, "activity");
    return { ...go(s, "panel"), digits: "" };
  }
  const mini = s.id === "minimed-780g",
    slim = s.id === "tandem-tslim";
  switch (s.screen) {
    case "carbs":
      return go(s.live ? { ...s, digits: s.savedDigits } : s, "bolus");
    case "review":
      return go(s, "bolus");
    case "bolus":
      return go({ ...s, digits: "" }, mini ? "insulin" : "home");
    case "activity":
      return go(s, slim ? "menu" : "home");
    case "exercise":
      return go(s, mini ? "guard" : s.id === "omnipod-5" ? "menu" : "activity");
    case "sleep":
      return go(s, "activity");
    case "insulin":
    case "guard":
    case "more":
      return go(s, "menu");
    case "basal":
      return go(s, s.id === "minimed-780g" ? "insulin" : "home");
    default:
      return go(s, "home");
  }
}
export function miniItems(s: Instrument): string[] {
  switch (s.screen) {
    case "insulin":
      return ["Bolus", "Basal"];
    case "guard":
      return ["Temp Target", "SmartGuard Settings"];
    case "bolus":
      return [`Carbs             ${s.digits || "0"} g`, "Review · Demo"];
    case "exercise":
      return s.mode === "exercise"
        ? ["Cancel Temp Target"]
        : s.live
          ? ["Start · " + durationLabel(s.duration), "Duration"]
          : ["Start · 1:00 hr"];
    default:
      return [];
  }
}
// The 780G has a non-touch display. All navigation here goes through the physical keys.
export function miniHold(s: Instrument, key: "graph" | "back"): Instrument {
  const home = go(s, "home");
  return key === "back" ? home : { ...home, screen: "asleep", notice: "המסך כבוי. לחצו על כפתור כלשהו כדי להעיר אותו." };
}
export function miniPress(s: Instrument, key: Key): Instrument {
  const { screen, cursor } = s;
  if (screen === "asleep") return go(s, "home");
  if (key === "back") return back(s);
  if (s.live && key === "graph") return screen === "graph" ? back(s) : go({ ...go(s, "home"), span: 3 }, "graph");
  if (key === "graph")
    return screen === "graph" ? { ...s, offset: 0, span: nextSpan(s.span, true) } : go({ ...s, stack: [], digits: "" }, "graph");
  if (s.live && screen === "panel") {
    if (s.panel === "summary") {
      if (key === "left" || key === "select") return back(s);
      if (key === "down" || key === "up") return { ...s, cursor: key === "down" ? 1 : 0 };
      return s;
    }
    const { rows } = menuFor(s);
    if (s.panel === "duration" && key !== "select") {
      const delta = key === "up" || key === "right" ? 1 : -1;
      return { ...s, cursor: (cursor + delta + 48) % 48 };
    }
    if (key === "select") return rows[cursor]?.run?.() ?? { ...s, notice: rows[cursor]?.label ?? "" };
    const dir = key === "up" || key === "left" ? -1 : 1;
    return { ...s, notice: "", cursor: (cursor + dir + rows.length) % rows.length };
  }
  if (s.live && screen === "graph") {
    if (key === "up" || key === "down") {
      const spans = [3, 6, 12, 24];
      const span = spans[spans.indexOf(s.span) + (key === "up" ? 1 : -1)];
      return span ? { ...s, offset: 0, span } : s;
    }
    if (key === "select") return back(s);
    if (key === "left" || key === "right")
      return { ...s, offset: Math.max(0, Math.min(s.span * 12, s.offset + (key === "left" ? 1 : -1))) };
  }
  if (s.live && screen === "home") {
    if (key === "up") return openPanel(s, "status");
    if (key === "right") return openPanel(s, "summary");
    if (key === "down") return s.suspended ? openPanel(s, "suspend") : go(s, "bolus");
  }
  if (screen === "home") return key === "select" ? go(s, "menu") : s;
  if (screen === "menu") {
    if (key === "select") {
      if (s.live) {
        const panels: Panel[] = ["graphs", "guard", "sound", "load", "insulin", "bg", "status", "paired", "settings"];
        return openPanel(s, panels[cursor]!);
      }
      const item = miniGrid[cursor]!;
      if (item === "graph" || item === "guard" || item === "insulin" || item === "status") return go(s, item);
      return { ...go(s, "more"), cursor };
    }
    const x = cursor % 3,
      y = Math.floor(cursor / 3);
    const dx = key === "left" ? -1 : key === "right" ? 1 : 0;
    const dy = key === "up" ? -1 : key === "down" ? 1 : 0;
    if (x + dx < 0 || x + dx > 2 || y + dy < 0 || y + dy > 2) return s;
    return { ...s, cursor: cursor + dy * 3 + dx, notice: "" };
  }
  if (screen === "carbs") {
    if (key === "up" || key === "down") {
      const n = Math.min(s.live && !s.learning ? 999 : Number(guidedGrams(s)), Math.max(0, Number(s.digits) + (key === "up" ? 1 : -1)));
      return { ...s, digits: n ? String(n) : "", notice: "" };
    }
    if (key === "select" && validCarbs(s)) return { ...go(s, "bolus"), cursor: 1 };
    return { ...s, notice: s.live ? "השתמשו בחצים למעלה ולמטה ובחרו מספר חיובי." : "השתמשו בחצים עד שיופיע ערך הדוגמה." };
  }
  const items = miniItems(s);
  if ((key === "up" || key === "down") && items.length)
    return { ...s, cursor: (cursor + (key === "up" ? -1 : 1) + items.length) % items.length, notice: "" };
  if (key !== "select") return s;
  switch (screen) {
    case "insulin":
      return go(s, cursor ? "basal" : "bolus");
    case "guard":
      return go(s, cursor ? "status" : "exercise");
    case "exercise":
      if (s.live && cursor === 1) return openPanel(s, "duration");
      return setMode(s, s.mode === "exercise" ? "regular" : "exercise");
    case "bolus":
      return cursor === 0
        ? { ...go(s, "carbs"), digits: s.digits || String(Math.max(0, Number(guidedGrams(s)) - 3)) }
        : validCarbs(s)
          ? go(s, "review")
          : { ...s, notice: "בחרו תחילה בשורת הפחמימות." };
    case "review":
      return go(s, "done");
    case "done":
    case "graph":
    case "basal":
    case "status":
      return go(s, "home");
    default:
      return back(s);
  }
}
export function nextSpan(span: number, noHour = false) {
  const times = noHour ? [3, 6, 12, 24] : [1, 3, 6, 12, 24];
  return times[(times.indexOf(span) + 1) % times.length]!;
}

export function route(s: Instrument, task?: Task): string {
  const sample = guidedGrams(s);
  if (!task) return "";
  const mini = s.id === "minimed-780g",
    pod = s.id === "omnipod-5",
    mobi = s.id === "tandem-mobi";
  const home = mini ? "select" : mobi ? "activity" : "menu";
  const { screen, cursor } = s;
  if (!s.phone && mobi) return "phone";
  if (screen === "lock") return String(s.unlock + 1);
  if ((pod && (screen === "pod" || screen === "basal")) || (!mini && screen === "done")) return "home";
  if (screen === "asleep") return s.id === "tandem-tslim" ? "lock" : "select";
  if (screen === "panel") {
    if (mini && ((s.panel === "insulin" && task === "meal") || (s.panel === "guard" && task === "sport")))
      return cursor === 0 ? "select" : "up";
    if (s.panel === "options" && (task === "sport" || task === "sleep") && s.cursor === 0)
      return pod ? (task === "sport" ? "exercise" : "back") : "activity";
    if (s.panel === "actions" && (task === "sport" || task === "sleep")) return task === "sport" ? "exercise" : "sleep";
    if (s.panel === "activityConfirm" && task === "sport") return "confirm";
    return "back";
  }
  if (task === "auto") {
    if (screen === "graph") return s.signal === "missing" ? "reconnect" : "disconnect";
    return mini ? "graph" : screen === "home" ? "graph" : "back";
  }
  if (task === "meal") {
    if (s.signal === "missing") return "reconnect";
    if (screen === "home") return mini ? "select" : "bolus";
    if (screen === "menu" && mini) return toward(cursor, 4);
    if (screen === "insulin") return cursor === 0 ? "select" : "up";
    if (screen === "bolus") {
      if (!mini) return s.digits === sample ? "review" : "carbs";
      return cursor === (s.digits === sample ? 1 : 0) ? "select" : cursor ? "up" : "down";
    }
    if (screen === "carbs") return mini ? (s.digits === sample ? "select" : "up") : sample[s.digits.length] || "accept";
    if (screen === "review") return mini ? "select" : "confirm";
    return "back";
  }
  if (task === "sleep" && (pod || mini)) {
    if (screen === "home") return pod ? "basal" : "select";
    if (screen === "menu" && mini) return toward(cursor, 1);
    return "back";
  }
  if (screen === "home") return home;
  if (screen === "menu") return mini ? toward(cursor, 1) : pod ? "exercise" : "activity";
  if (screen === "guard") return cursor ? "up" : "select";
  if (screen === "activity") return task === "sport" ? "exercise" : "sleep";
  if (screen === "exercise" && task === "sport") return mini ? (cursor ? "up" : "select") : "start";
  if (screen === "sleep" && task === "sleep") return "start";
  return "back";
}
function toward(from: number, to: number) {
  if (from % 3 !== to % 3) return from % 3 < to % 3 ? "right" : "left";
  return from === to ? "select" : from < to ? "down" : "up";
}
export function achieved(s: Instrument, task?: Task) {
  switch (task) {
    case "meal":
      return s.screen === "done";
    case "auto":
      return s.signal === "recovered" && (!s.learning || s.readings.includes(null));
    case "sport":
      return s.mode === "exercise";
    case "sleep":
      return s.id === "omnipod-5"
        ? s.screen === "basal"
        : s.id === "minimed-780g"
          ? s.screen === "guard" || (s.screen === "panel" && s.panel === "guard")
          : s.mode === "sleep";
    default:
      return false;
  }
}
