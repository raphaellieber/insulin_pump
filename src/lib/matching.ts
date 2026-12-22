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
    describe: "סוכרת סוג 2: לפי דף הזכאות של מכבי, הזכאות היא למשאבה בלבד ולא למערכת היברידית. כל ארבע המשאבות באתר הן היברידיות.",
    evaluate: ({ clinical }) => clinical.diabetesType === "type2" &&
      { kind: "block", text: "בסוכרת סוג 2 אין במכבי זכאות למערכת היברידית" },
  },
  {
    id: "other-type", group: "eligibility", source: "draft",
    describe: "סוג סוכרת אחר: דף הזכאות לא מתייחס אליו, ולכן צריך לברר כל מקרה לגופו.",
    evaluate: ({ clinical }) => clinical.diabetesType === "other" &&
      { kind: "check", text: "דף הזכאות לא מתייחס לסוג הסוכרת הזה, צריך לברר" },
  },
  {
    id: "criterion", group: "eligibility", source: "maccabi",
    describe: "סוכרת סוג 1: צריך לעמוד לפחות באחד מתנאי הזכאות שמכבי מפרסמת.",
    evaluate: ({ clinical }) => clinical.diabetesType === "type1" &&
      !clinical.criteria.some((c) => c !== "resistance") &&
      { kind: "check", text: "לא סומן אף תנאי זכאות למשאבה" },
  },
  {
    id: "adult-rapid", group: "eligibility", source: "maccabi",
    describe: "מגיל 18, למערכת היברידית: שימוש באינסולין קצר טווח במשך 6 חודשים לפחות.",
    evaluate: ({ clinical, age }) => clinical.diabetesType === "type1" && age >= 18 && !clinical.rapidInsulin6m &&
      { kind: "check", text: "לא סומן שימוש באינסולין קצר טווח במשך 6 חודשים לפחות" },
  },
  {
    id: "adult-cgm", group: "eligibility", source: "maccabi",
    describe: "מגיל 18, למערכת היברידית: שימוש קבוע בחיישן סוכר. אישור זמני לתקופת ההיריון לא נחשב.",
    evaluate: ({ clinical, age }) => clinical.diabetesType === "type1" && age >= 18 && !clinical.regularCgm &&
      { kind: "check", text: "לא סומן שימוש קבוע בחיישן סוכר" },
  },
  {
    id: "min-age", group: "clinical", source: "maccabi",
    describe: "גיל מינימלי: לפי דף הזכאות, שנתיים בכל המערכות ההיברידיות.",
    evaluate: ({ age }, p) => age < p.minAge && { kind: "block", text: `מיועדת לגיל ${p.minAge} ומעלה` },
  },
  {
    id: "reservoir", group: "clinical", source: "draft",
    describe: "מינון יומי מול נפח המיכל: אם המיכל מתרוקן בפחות מיומיים, המשאבה מסומנת לבירור. אם הוא מתרוקן לפני מועד ההחלפה הרגיל, זה נרשם כחיסרון.",
    evaluate: ({ clinical }, p) => {
      if (!clinical.dailyUnits) return null;
      const days = p.reservoirUnits / clinical.dailyUnits;
      if (days < 2) return { kind: "check", text: `במינון של ${clinical.dailyUnits} יחידות ביום, המיכל יספיק ל־${oneDecimal(days)} ימים בלבד` };
      if (days < p.wearDays) return { kind: "minus", weight: 3, text: `המיכל יספיק ל־${oneDecimal(days)} ימים, ויתרוקן לפני מועד ההחלפה הרגיל` };
      return null;
    },
  },
  {
    id: "dose-range", group: "clinical", source: "maker",
    describe: "מינון יומי או משקל שמחוץ לטווח של המצב האוטומטי, לפי מדריכי היצרנים.",
    evaluate: ({ clinical }, p) => {
      const { dailyUnits: units, weightKg: kg } = clinical;
      if (units && units < p.dose.min) return { kind: "check", text: `המצב האוטומטי מיועד למינון של ${p.dose.min} יחידות ביום לפחות` };
      if (units && p.dose.max && units > p.dose.max) return { kind: "check", text: `המצב האוטומטי מוגבל למינון של ${p.dose.max} יחידות ביום` };
      if (kg && p.minWeightKg && kg < p.minWeightKg) return { kind: "check", text: `המצב האוטומטי מיועד למשקל של ${p.minWeightKg} ק״ג לפחות` };
      return null;
    },
  },
  {
    id: "pregnancy", group: "clinical", source: "maker",
    describe: "היריון, לפי חומרי היצרן לישראל: יתרון למערכת שמיועדת גם לשימוש בהיריון. מערכת שלא נבדקה בהיריון מסומנת לבירור. מערכת שהיצרן מזהיר מפני השימוש בה בהיריון נפסלת אם יש היריון, ומסומנת לבירור אם מתוכנן היריון.",
    evaluate: ({ clinical }, p) => {
      if (clinical.pregnancy === "no") return null;
      if (p.pregnancyLabel === "covered") return { kind: "plus", weight: 5, text: `חומרי היצרן לישראל כוללים שימוש בהיריון. ${p.pregnancyNote ?? ""}`.trim() };
      if (p.pregnancyLabel === "not-evaluated") return { kind: "check", text: "לפי היצרן, לא נבדקה בהיריון. נדרשת החלטה של רופא מומחה" };
      return clinical.pregnancy === "pregnant"
        ? { kind: "block", text: "לפי הוראות היצרן, אין להשתמש במצב האוטומטי בהיריון" }
        : { kind: "check", text: "מתוכנן היריון, ולפי הוראות היצרן אין להשתמש במצב האוטומטי בהיריון" };
    },
  },
  {
    id: "tubing", group: "preference", source: "draft",
    describe: "צינורית: משאבה בלי צינורית מתאימה למי שמעדיפים בלי, ומשאבה שאפשר לנתק מתאימה למי שרוצים להוריד אותה מדי פעם.",
    evaluate: ({ answers }, p) => {
      if (answers.tubing === "tubeless") return p.tubeless
        ? { kind: "plus", weight: 4, text: "בלי צינורית, לפי ההעדפה בשאלון" }
        : { kind: "minus", weight: 3, text: "עם צינורית, וההעדפה בשאלון היא בלי" };
      if (answers.tubing === "detachable") return p.detachable
        ? { kind: "plus", weight: 3, text: "אפשר לנתק ולהניח בצד" }
        : { kind: "minus", weight: 3, text: "אי אפשר להוריד ולהחזיר, רק להחליף בחדשה" };
      return null;
    },
  },
  {
    id: "size", group: "preference", source: "draft",
    describe: "גודל: אם חשוב שהמשאבה תהיה קטנה, יתרון למשאבות הקטנות (עד 50 סמ״ק).",
    evaluate: ({ answers }, p) => {
      if (answers.size === "not" || !answers.size) return null;
      const small = (p.mm.w * p.mm.h * p.mm.d) / 1000 <= 50;
      const weight = answers.size === "very" ? 3 : 1;
      return small ? { kind: "plus", weight, text: "בין המשאבות הקטנות" }
        : answers.size === "very" && { kind: "minus", weight: 2, text: "לא בין המשאבות הקטנות" };
    },
  },
  {
    id: "needs-phone", group: "preference", source: "maker",
    describe: "משאבה שאי אפשר להפעיל בלי אייפון נפסלת אם אין אייפון.",
    evaluate: ({ answers }, p) => p.needsPhone === "iphone" && (answers.phone === "android" || answers.phone === "none") &&
      { kind: "block", text: "מפעילים אותה רק מאייפון, ולפי השאלון אין אייפון" },
  },
  {
    id: "control", group: "preference", source: "maker",
    describe: "הפעלה: האם אפשר לתת אינסולין מהטלפון (לפי סוג הטלפון) או להפעיל מהמשאבה עצמה, לפי ההעדפה בשאלון.",
    evaluate: ({ answers }, p) => {
      if (answers.control === "phone" && (answers.phone === "iphone" || answers.phone === "android")) {
        if (p.bolusFrom[answers.phone]) return { kind: "plus", weight: 3, text: "אפשר לתת אינסולין מהטלפון" };
        // Already ruled out by the rule above; no need to say it twice.
        return p.needsPhone ? null : { kind: "minus", weight: 3, text: "אי אפשר לתת אינסולין מהטלפון" };
      }
      if (answers.control === "pump") return p.bolusFrom.pump
        ? { kind: "plus", weight: 3, text: "מפעילים אותה מהמשאבה עצמה" }
        : { kind: "minus", weight: 3, text: p.bolusFrom.controller ? "מפעילים אותה בשלט נפרד, לא מהמשאבה עצמה" : "אין מסך על המשאבה" };
      return null;
    },
  },
  {
    id: "water", group: "preference", source: "maker",
    describe: "שחייה: למי שנכנסים לבריכה או לים לעיתים קרובות, יתרון למשאבה שנשארת על הגוף במים וחיסרון למשאבה שצריך לנתק.",
    evaluate: ({ answers }, p) => {
      if (answers.water !== "often") return null;
      if (p.swim === "yes") return { kind: "plus", weight: 3, text: "נשארת על הגוף גם בשחייה" };
      return { kind: "minus", weight: 2, text: "צריך לנתק לפני שחייה" };
    },
  },
  {
    id: "sensor", group: "preference", source: "maccabi",
    describe: "חיישן: יתרון למשאבה שעובדת עם החיישן הנוכחי. אם חשוב להישאר איתו, הצורך לעבור לחיישן אחר נרשם כחיסרון.",
    evaluate: ({ answers }, p) => {
      const current = answers.sensor;
      if (current !== "dexcom" && current !== "libre" && current !== "medtronic") return null;
      const important = answers.keepSensor === "important";
      if (p.sensors.includes(current)) return { kind: "plus", weight: important ? 4 : 1, text: `עובדת עם ${SENSOR_NAMES[current]} (צריך לוודא שהדגם מתאים)` };
      return important ? { kind: "minus", weight: 4, text: `מצריכה מעבר מ${SENSOR_NAMES[current]} לחיישן אחר` } : null;
    },
  },
  {
    id: "power", group: "preference", source: "maker",
    describe: "סוללה וטעינה: התאמה בין ההעדפה בשאלון (להטעין או להחליף סוללה) לבין המשאבה.",
    evaluate: ({ answers }, p) => {
      if (answers.power === "charge" && p.power === "charge") return { kind: "plus", weight: 1, text: "נטענת" };
      if (answers.power === "battery" && p.power === "battery") return { kind: "plus", weight: 1, text: "עובדת על סוללה רגילה" };
      if (answers.power === "battery" && p.power === "charge") return { kind: "minus", weight: 1, text: "צריך להטעין אותה" };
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
  if (answers.skin === "yes") points.push("רגישות למדבקות: לבדוק חומרי הדבקה ודרכים להגן על העור לפני הבחירה");
  if (answers.tubing === "unsure") points.push("התלבטות לגבי הצינורית: להראות את המשאבות ולתת להחזיק אותן ביד");
  if (has(answers.handling, "vision")) points.push("קושי בקריאת אותיות קטנות: לנסות יחד את המסכים");
  if (has(answers.handling, "hands")) points.push("קושי עם חלקים קטנים: להדגים מילוי והחלפה");
  if (has(answers.concerns, "alarms")) points.push("חשש מהתראות: להסביר אילו התראות אפשר לשנות");
  if (has(answers.concerns, "failure")) points.push("חשש מתקלות: לעבור על תוכנית הגיבוי עם עט אינסולין");
  if (has(answers.concerns, "attached")) points.push("חשש להיות מחוברים כל הזמן: לדבר על שגרת היום, על שינה ועל אינטימיות");
  if (has(answers.concerns, "learning")) points.push("חשש מלימוד השימוש במשאבה: להסביר מי מדריך וכמה ליווי יש");
  if (has(answers.concerns, "visible")) points.push("חשש שיראו את המשאבה: להראות איפה אפשר לשאת אותה");
  return points;
}
