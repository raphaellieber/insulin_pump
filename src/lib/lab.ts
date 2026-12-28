import { achieved, meter, route, type Instrument } from "./instrument";
import { advance, connection, record } from "./simulation";
import { practice, type Task, type Step } from "./practice";
import { PUMPS } from "./pumps";
import type { Pump } from "./pump-types";

export const events = {
  meal: ["ארוחה במסעדה", "מצאו את מחשבון הארוחה והזינו 36 גרם בדוגמה. בדקו את הסיכום ואשרו את הרישום המדומה."],
  sport: ["יוצאים להליכה", "מצאו את מצב הפעילות והפעילו אותו בהדגמה. מה משתנה במסך?"],
  sleep: ["מתכוננים לשינה", "בטנדם נסו להפעיל מצב שינה. באומניפוד בדקו את לשונית האינסולין ובמיני־מד את תפריט SmartGuard."],
  auto: ["הפסקה בנתוני החיישן", "פתחו את הגרף. בדקו מה חסר ואיך נראה הגרף כשהנתונים חוזרים."],
  wear: ["מתלבשים בבוקר", "איפה נושאים את המשאבה? נסו להגיע לפקדים שצריך במשך היום."],
  phone: ["הטלפון לא זמין", "מה אפשר לעשות בלי הטלפון? בדקו מה נשאר זמין בכל דגם."],
  change: ["החלפת ציוד", "בדקו מה צריך להחליף ומה כדאי להכין מראש."],
  water: ["הולכים לבריכה", "זהו אילו חלקים נשארים מחוץ למים. עמידות במים לבדה אינה הוראת שחייה."],
  power: ["הסוללה חלשה", "חפשו את חיווי הסוללה וחשבו מה לקחת ליום ארוך."],
  alert: ["התראה באמצע היום", "מצאו את חיווי ההתראה ובדקו מה קרה ביומן ההדגמה."],
  travel: ["יוצאים לנסיעה", "מה צריך לארוז כדי לשמור על המשאבה פועלת ולהחליף ציוד בדרך?"],
} as const;
export type EventKey = keyof typeof events;
export type Mode = "watch" | "try" | "explore";
export const clockTasks = ["meal", "sport", "sleep", "auto"];
export function lesson(p: Pump, key: EventKey): { steps: Step[]; summary: string } {
  if (key === "phone")
    return {
      summary: p.facts.control.text,
      steps: [
        {
          cue: "האם צריך טלפון להפעלה הרגילה בדוגמה?",
          action: p.needsPhone ? "כן, בודקים איך מחזירים את החיבור" : "אפשר להיעזר בממשק הנפרד",
          other: p.needsPhone ? "יש במשאבה מסך מלא" : "כל הפקדים בטלפון בלבד",
          hint: p.facts.control.text,
        },
      ],
    };
  if (key === "alert")
    return {
      summary: "אישור התראה בהדגמה אינו מעיד שהבעיה נפתרה.",
      steps: [
        {
          cue: "מה הייתה הסיבה להתראה ביומן ההדגמה?",
          action: "יתרה נמוכה",
          other: "הפסקת קשר עם החיישן",
          hint: "פתחו את יומן ההדגמה וקראו את ההודעה האחרונה.",
        },
      ],
    };
  if (key === "travel") {
    const s = practice(p).scenarios;
    return {
      steps: [s.power.steps[0]!, s.change.steps[0]!],
      summary: `לנסיעה ארזו ${s.power.steps[0]!.action} ו${p.tubeless ? "ציוד להחלפת ה־Pod" : "סט עירוי ומכל רזרביים"}. קחו גם אינסולין, עטים ומחטים לגיבוי, ציוד לבדיקת סוכר וקטונים ואת תוכנית הגיבוי האישית שלכם.`,
    };
  }
  return practice(p).scenarios[key];
}

export function newRound(key: EventKey, mode: Mode, minute: number) {
  return PUMPS.map((p) => {
    let s: Instrument = { ...meter(p.id, true, minute), learning: mode !== "explore" };
    if (key === "auto") s = advance(connection({ ...s, minute: minute - 30 }, "missing"), 6);
    if (key === "phone" && p.needsPhone) s = { ...s, phone: false };
    if (key === "power") s = record({ ...s, battery: 9 }, "סוללה חלשה בדוגמה", true);
    if (key === "alert" || key === "change") s = record({ ...s, supply: 6 }, "יתרה נמוכה בדוגמה", true);
    return { s, done: false, hints: 0, show: false, step: 0, error: false };
  });
}
export type Lane = ReturnType<typeof newRound>[number];
export function cue(l: Lane, key: EventKey) {
  if (l.done || !clockTasks.includes(key)) return "";
  return route(l.s, key as Task);
}
export function interact(l: Lane, s: Instrument, key: EventKey): Lane {
  return { ...l, s, show: false, done: l.done || (clockTasks.includes(key) && achieved(s, key as Task)) };
}
export function answer(l: Lane, p: Pump, key: EventKey, correct: boolean): Lane {
  if (l.done) return l;
  if (!correct) return { ...l, error: true };
  const step = l.step + 1;
  return { ...l, step, error: false, show: false, done: step === lesson(p, key).steps.length };
}
