import type { PumpId } from "./pump-types";
import type { Task } from "./practice";

export type Screen =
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
export type Instrument = {
  id: PumpId;
  screen: Screen;
  cursor: number;
  mode: Mode;
  signal: Signal;
  phone: boolean;
  digits: string;
  span: number;
  unlock: number;
  notice: string;
};
export const meter = (id: PumpId): Instrument => ({
  id,
  screen: "home",
  cursor: 0,
  mode: "regular",
  signal: "online",
  phone: true,
  digits: "",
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
export const modeTitle = (s: Instrument) =>
  s.mode === "regular" ? "שגרה" : s.mode === "sleep" ? "שינה" : s.id === "minimed-780g" ? "יעד זמני" : "פעילות";
export function go(s: Instrument, screen: Screen): Instrument {
  return {
    ...s,
    screen,
    cursor: screen === "menu" && s.id === "minimed-780g" ? 4 : 0,
    unlock: 0,
    notice: "",
    digits: screen === "home" || screen === "lock" ? "" : s.digits,
  };
}
export function setSignal(s: Instrument, signal: Signal) {
  return { ...go(s, "home"), signal };
}
export function setMode(s: Instrument, mode: Mode) {
  if (mode === "sleep" && (s.id === "minimed-780g" || s.id === "omnipod-5")) return s;
  return { ...go(s, "home"), mode };
}
// Never interpret an entry as a dose. Only the two digits in the exercise can be entered.
export function digit(s: Instrument, value: string): Instrument {
  if (s.screen !== "carbs") return s;
  if (value === "delete") return { ...s, digits: s.digits.slice(0, -1), notice: "" };
  if (value !== sample[s.digits.length]) return { ...s, notice: "בתרגול מזינים רק את המספר שמופיע בדוגמה." };
  return { ...s, digits: s.digits + value, notice: "" };
}
export function back(s: Instrument) {
  const mini = s.id === "minimed-780g",
    slim = s.id === "tandem-tslim";
  switch (s.screen) {
    case "carbs":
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
      return [s.mode === "exercise" ? "Cancel Temp Target" : "Start · 1:00 hr"];
    default:
      return [];
  }
}
// The 780G has a non-touch display. All navigation here goes through the physical keys.
export function miniPress(s: Instrument, key: Key): Instrument {
  const { screen, cursor } = s;
  if (key === "back") return back(s);
  if (key === "graph") return screen === "graph" ? { ...s, span: nextSpan(s.span, true) } : go(s, "graph");
  if (screen === "home") return key === "select" ? go(s, "menu") : s;
  if (screen === "menu") {
    if (key === "select") {
      const item = miniGrid[cursor]!;
      if (item === "graph" || item === "guard" || item === "insulin" || item === "status") return go(s, item);
      return { ...go(s, "more"), cursor };
    }
    const x = cursor % 3,
      y = Math.floor(cursor / 3);
    const dx = key === "left" ? -1 : key === "right" ? 1 : 0;
    const dy = key === "up" ? -1 : key === "down" ? 1 : 0;
    return { ...s, cursor: ((y + dy + 3) % 3) * 3 + ((x + dx + 3) % 3), notice: "" };
  }
  if (screen === "carbs") {
    if (key === "up" || key === "down") {
      const n = Math.min(36, Math.max(0, Number(s.digits) + (key === "up" ? 1 : -1)));
      return { ...s, digits: n ? String(n) : "", notice: "" };
    }
    if (key === "select" && s.digits === sample) return { ...go(s, "bolus"), cursor: 1 };
    return { ...s, notice: "השתמשו בחצים עד שיופיע ערך הדוגמה." };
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
      return setMode(s, s.mode === "exercise" ? "regular" : "exercise");
    case "bolus":
      return cursor === 0
        ? { ...go(s, "carbs"), digits: s.digits || "33" }
        : s.digits === sample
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
export function nextSpan(span: number, mini = false) {
  const times = mini ? [3, 6, 12, 24] : [1, 3, 6, 12, 24];
  return times[(times.indexOf(span) + 1) % times.length]!;
}

export function route(s: Instrument, task?: Task): string {
  if (!task) return "";
  const mini = s.id === "minimed-780g",
    pod = s.id === "omnipod-5",
    mobi = s.id === "tandem-mobi";
  const home = mini ? "select" : mobi ? "activity" : "menu";
  const { screen, cursor } = s;
  if (!s.phone && mobi) return "phone";
  if (screen === "lock") return String(s.unlock + 1);
  if ((pod && (screen === "pod" || screen === "basal")) || (!mini && screen === "done")) return "home";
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
  if (screen === "exercise" && task === "sport") return mini ? "select" : "start";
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
      return s.signal === "recovered";
    case "sport":
      return s.mode === "exercise";
    case "sleep":
      return s.id === "omnipod-5" ? s.screen === "basal" : s.id === "minimed-780g" ? s.screen === "guard" : s.mode === "sleep";
    default:
      return false;
  }
}
