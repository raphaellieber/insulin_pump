import { ageOn, type ClinicalFacts } from "./clinical";
import type { Answers } from "./questions";
import { PUMPS } from "./pumps";
import type { Pump } from "./pump-types";

/**
 * Shortlist rules. Each rule is written so a clinician can read `describe`, agree or correct it,
 * and see it quoted back as the reason a pump fits or does not.
 *
 * block   the pump is not an option as things stand
 * check   staff must settle something before choosing it
 * plus / minus   a preference that matches or clashes; `weight` only orders the list, it is never shown
 */
export const RULES_VERSION = "טיוטה 1";

type Kind = "block" | "check" | "plus" | "minus";
export type Finding = { rule: string; kind: Kind; text: string; weight: number };
export type RuleSource = "maccabi" | "maker" | "draft";

type Context = { clinical: ClinicalFacts; answers: Answers; age: number };
type Outcome = { kind: Kind; text: string; weight?: number } | null | false | undefined;
export type Rule = {
  id: string;
  group: "eligibility" | "clinical" | "preference";
  source: RuleSource;
  describe: string;
  evaluate: (c: Context, p: Pump) => Outcome;
};

const SENSOR_NAMES = { dexcom: "דקסקום", libre: "ליברה", medtronic: "החיישן של מינימד" } as const;
const has = (v: string | string[] | undefined, x: string) => Array.isArray(v) && v.includes(x);
const oneDecimal = (n: number) => (Math.round(n * 10) / 10).toString();

export const RULES: Rule[] = [
  {
    id: "type2-no-hybrid", group: "eligibility", source: "maccabi",
    describe: "סוכרת סוג 2: לפי דף הזכאות של מכבי הזכאות היא למשאבה בלבד, לא למערכת היברידית. כל ארבע המשאבות כאן היברידיות.",
    evaluate: ({ clinical }) => clinical.diabetesType === "type2" &&
      { kind: "block", text: "בסוכרת סוג 2 הזכאות במכבי אינה כוללת מערכת היברידית" },
  },
  {
    id: "other-type", group: "eligibility", source: "draft",
    describe: "סוג סוכרת אחר: דף הזכאות אינו מתייחס אליו, ולכן צריך בירור אישי.",
    evaluate: ({ clinical }) => clinical.diabetesType === "other" &&
      { kind: "check", text: "הזכאות לסוג הסוכרת הזה אינה מפורטת, צריך לברר" },
  },
  {
    id: "criterion", group: "eligibility", source: "maccabi",
    describe: "סוכרת סוג 1: נדרש לפחות אחד מהקריטריונים שמכבי מפרסמת.",
    evaluate: ({ clinical }) => clinical.diabetesType === "type1" &&
      !clinical.criteria.some((c) => c !== "resistance") &&
      { kind: "check", text: "לא סומן קריטריון זכאות למשאבה" },
  },
  {
    id: "adult-rapid", group: "eligibility", source: "maccabi",
    describe: "מגיל 18, למערכת היברידית: שימוש באינסולין קצר טווח לפחות 6 חודשים.",
    evaluate: ({ clinical, age }) => clinical.diabetesType === "type1" && age >= 18 && !clinical.rapidInsulin6m &&
      { kind: "check", text: "חסרים 6 חודשים של אינסולין קצר טווח" },
  },
  {
    id: "adult-cgm", group: "eligibility", source: "maccabi",
    describe: "מגיל 18, למערכת היברידית: שימוש קבוע בחיישן סוכר. אישור זמני לתקופת היריון אינו נחשב.",
    evaluate: ({ clinical, age }) => clinical.diabetesType === "type1" && age >= 18 && !clinical.regularCgm &&
      { kind: "check", text: "חסר שימוש קבוע בחיישן סוכר" },
  },
  {
    id: "min-age", group: "clinical", source: "maccabi",
    describe: "גיל מינימלי לפי דף הזכאות: שנתיים לכל המערכות ההיברידיות.",
    evaluate: ({ age }, p) => age < p.minAge && { kind: "block", text: `מיועדת לגיל ${p.minAge} ומעלה` },
  },
  {
    id: "reservoir", group: "clinical", source: "draft",
    describe: "מנה יומית מול גודל המאגר: אם המאגר נגמר בפחות מיומיים, המשאבה מסומנת לבדיקה. אם הוא נגמר לפני מועד ההחלפה הרגיל, זה נרשם כחיסרון.",
    evaluate: ({ clinical }, p) => {
      if (!clinical.dailyUnits) return null;
      const days = p.reservoirUnits / clinical.dailyUnits;
      if (days < 2) return { kind: "check", text: `במנה של ${clinical.dailyUnits} יחידות ביום המאגר יספיק ל־${oneDecimal(days)} ימים בלבד` };
      if (days < p.wearDays) return { kind: "minus", weight: 3, text: `המאגר יספיק ל־${oneDecimal(days)} ימים, פחות ממועד ההחלפה הרגיל` };
      return null;
    },
  },
  {
    id: "dose-range", group: "clinical", source: "maker",
    describe: "מנה יומית ומשקל מחוץ לטווח שהמצב האוטומטי מקבל, לפי מדריכי היצרנים.",
    evaluate: ({ clinical }, p) => {
      const { dailyUnits: units, weightKg: kg } = clinical;
      if (units && units < p.dose.min) return { kind: "check", text: `המצב האוטומטי מיועד ל־${p.dose.min} יחידות ביום לפחות` };
      if (units && p.dose.max && units > p.dose.max) return { kind: "check", text: `המצב האוטומטי מוגבל ל־${p.dose.max} יחידות ביום` };
      if (kg && p.minWeightKg && kg < p.minWeightKg) return { kind: "check", text: `המצב האוטומטי מיועד למשקל ${p.minWeightKg} ק״ג לפחות` };
      return null;
    },
  },
  {
    id: "pregnancy", group: "clinical", source: "maker",
    describe: "היריון, לפי חומרי היצרן לישראל: יתרון למערכת שמיועדת גם להיריון. מערכת שלא נבדקה בהיריון מסומנת לבדיקה. מערכת שהיצרן מזהיר מפני שימוש בה בהיריון נפסלת בהיריון קיים, ומסומנת לבדיקה כשמתכננים היריון.",
    evaluate: ({ clinical }, p) => {
      if (clinical.pregnancy === "no") return null;
      if (p.pregnancyLabel === "covered") return { kind: "plus", weight: 5, text: `חומרי היצרן לישראל כוללים שימוש בהיריון. ${p.pregnancyNote ?? ""}`.trim() };
      if (p.pregnancyLabel === "not-evaluated") return { kind: "check", text: "לפי היצרן לא נבדקה בהיריון, נדרשת החלטת רופא מומחה" };
      return clinical.pregnancy === "pregnant"
        ? { kind: "block", text: "היצרן מורה לא להשתמש במצב האוטומטי בהיריון" }
        : { kind: "check", text: "היצרן מורה לא להשתמש במצב האוטומטי בהיריון, ומתוכנן היריון" };
    },
  },
  {
    id: "tubing", group: "preference", source: "draft",
    describe: "העדפה לצינורית: משאבה ללא צינורית מתאימה למי שמעדיף בלי, ומשאבה שניתן לנתק מתאימה למי שרוצה להוריד אותה לפעמים.",
    evaluate: ({ answers }, p) => {
      if (answers.tubing === "tubeless") return p.tubeless
        ? { kind: "plus", weight: 4, text: "בלי צינורית, כפי שביקשו" }
        : { kind: "minus", weight: 3, text: "יש צינורית, והעדיפו בלי" };
      if (answers.tubing === "detachable") return p.detachable
        ? { kind: "plus", weight: 3, text: "אפשר לנתק ולהניח בצד" }
        : { kind: "minus", weight: 3, text: "אי אפשר להוריד ולהחזיר, רק להחליף" };
      return null;
    },
  },
  {
    id: "size", group: "preference", source: "draft",
    describe: "גודל: כשחשוב שהמשאבה תהיה קטנה, יתרון למשאבות הקטנות (עד 50 סמ״ק).",
    evaluate: ({ answers }, p) => {
      if (answers.size === "not" || !answers.size) return null;
      const small = (p.mm.w * p.mm.h * p.mm.d) / 1000 <= 50;
      const weight = answers.size === "very" ? 3 : 1;
      return small ? { kind: "plus", weight, text: "מהמשאבות הקטנות" }
        : answers.size === "very" && { kind: "minus", weight: 2, text: "לא מהמשאבות הקטנות" };
    },
  },
  {
    id: "needs-phone", group: "preference", source: "maker",
    describe: "משאבה שאי אפשר להפעיל בלי אייפון נפסלת למי שאין אייפון.",
    evaluate: ({ answers }, p) => p.needsPhone === "iphone" && (answers.phone === "android" || answers.phone === "none") &&
      { kind: "block", text: "מפעילים אותה רק מאייפון, ואין אייפון" },
  },
  {
    id: "control", group: "preference", source: "maker",
    describe: "הפעלה: מתן אינסולין מהטלפון, לפי סוג הטלפון, או הפעלה מהמשאבה עצמה.",
    evaluate: ({ answers }, p) => {
      if (answers.control === "phone" && (answers.phone === "iphone" || answers.phone === "android")) {
        if (p.bolusFrom[answers.phone]) return { kind: "plus", weight: 3, text: "אפשר לתת אינסולין מהטלפון" };
        // Already ruled out by the rule above; no need to say it twice.
        return p.needsPhone ? null : { kind: "minus", weight: 3, text: "לא נותנים אינסולין מהטלפון" };
      }
      if (answers.control === "pump") return p.bolusFrom.pump
        ? { kind: "plus", weight: 3, text: "מפעילים מהמשאבה עצמה" }
        : { kind: "minus", weight: 3, text: p.bolusFrom.controller ? "מפעילים משלט נפרד, לא מהמשאבה" : "אין מסך על המשאבה" };
      return null;
    },
  },
  {
    id: "water", group: "preference", source: "maker",
    describe: "שחייה: יתרון למשאבה שנשארת על הגוף במים, וחיסרון למשאבה שצריך לנתק, למי ששוחים לעיתים קרובות.",
    evaluate: ({ answers }, p) => {
      if (answers.water !== "often") return null;
      if (p.swim === "yes") return { kind: "plus", weight: 3, text: "נשארת על הגוף גם בשחייה" };
      return { kind: "minus", weight: 2, text: "צריך לנתק לפני שחייה" };
    },
  },
  {
    id: "sensor", group: "preference", source: "maccabi",
    describe: "חיישן: יתרון כשאפשר להישאר עם החיישן הנוכחי. כשחשוב להישאר איתו, המעבר נרשם כחיסרון.",
    evaluate: ({ answers }, p) => {
      const current = answers.sensor;
      if (current !== "dexcom" && current !== "libre" && current !== "medtronic") return null;
      const important = answers.keepSensor === "important";
      if (p.sensors.includes(current)) return { kind: "plus", weight: important ? 4 : 1, text: `עובדת עם ${SENSOR_NAMES[current]} (יש לוודא דגם מתאים)` };
      return important ? { kind: "minus", weight: 4, text: `מצריכה מעבר מ${SENSOR_NAMES[current]} לחיישן אחר` } : null;
    },
  },
  {
    id: "power", group: "preference", source: "maker",
    describe: "חשמל: התאמה בין ההעדפה להטעין או להחליף סוללה לבין המשאבה.",
    evaluate: ({ answers }, p) => {
      if (answers.power === "charge" && p.power === "charge") return { kind: "plus", weight: 1, text: "נטענת" };
      if (answers.power === "battery" && p.power === "battery") return { kind: "plus", weight: 1, text: "עובדת על סוללה רגילה" };
      if (answers.power === "battery" && p.power === "charge") return { kind: "minus", weight: 1, text: "דורשת הטענה" };
      return null;
    },
  },
];

export type Match = { pump: Pump; level: "fits" | "check" | "blocked"; findings: Finding[]; score: number };

export function matchPumps(clinical: ClinicalFacts, birthDate: string, answers: Answers, today = new Date()): Match[] {
  const context: Context = { clinical, answers, age: ageOn(birthDate, today) };
  const order = { fits: 0, check: 1, blocked: 2 } as const;
  return PUMPS.map((pump): Match => {
    const findings = RULES.flatMap((rule): Finding[] => {
      const o = rule.evaluate(context, pump);
      return o ? [{ rule: rule.id, kind: o.kind, text: o.text, weight: o.weight ?? 0 }] : [];
    });
    const kinds = new Set(findings.map((f) => f.kind));
    return {
      pump, findings,
      level: kinds.has("block") ? "blocked" : kinds.has("check") ? "check" : "fits",
      score: findings.reduce((s, f) => s + (f.kind === "plus" ? f.weight : f.kind === "minus" ? -f.weight : 0), 0),
    };
  }).sort((a, b) => order[a.level] - order[b.level] || b.score - a.score);
}

/** Points worth raising in the meeting that do not favour any particular pump. */
export function talkingPoints(answers: Answers): string[] {
  const points: string[] = [];
  if (answers.skin === "yes") points.push("רגישות למדבקות: לבדוק חומרי הדבקה והגנה על העור לפני הבחירה");
  if (answers.tubing === "unsure") points.push("לא בטוחים לגבי צינורית: כדאי להראות את המשאבות ולתת להחזיק אותן");
  if (has(answers.handling, "vision")) points.push("קושי בקריאת מסך קטן: לנסות יחד את המסכים");
  if (has(answers.handling, "hands")) points.push("קושי בחלקים קטנים: להדגים מילוי והחלפה");
  if (has(answers.concerns, "alarms")) points.push("חשש מהתראות: להסביר אילו התראות אפשר לכוון");
  if (has(answers.concerns, "failure")) points.push("חשש מתקלה: לעבור על תוכנית גיבוי עם עט אינסולין");
  if (has(answers.concerns, "attached")) points.push("חשש מחיבור קבוע לגוף: לדבר על שגרת היום, שינה ואינטימיות");
  if (has(answers.concerns, "learning")) points.push("חשש מהלמידה: להסביר מי מדריך וכמה ליווי יש");
  if (has(answers.concerns, "visible")) points.push("חשש שיראו: להראות איפה אפשר לשאת את המשאבה");
  return points;
}
