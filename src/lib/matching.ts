import { systems } from "./systems";
import { ageOn, pregnancyConflict, reconcilePregnancy, type ClinicalFacts } from "./clinical";
import type { Answers } from "./questions";
import { PUMPS, SENSOR_PAIRING } from "./pumps";
import type { Pump } from "./pump-types";

/**
 * Shortlist rules. Each rule is written so a clinician can read `describe`, agree or correct it,
 * and see it quoted back as the reason a pump fits or does not.
 *
 * block   the pump is not an option as things stand
 * check   staff must settle something before choosing it
 * plus / minus   qualitative trade-offs, kept separate from eligibility and clinical checks.
 */
export const RULES_VERSION = "טיוטה 7";

type Kind = "block" | "check" | "plus" | "minus";
export type Finding = { rule: string; kind: Kind; text: string; weight: number };
export type RuleSource = "maccabi" | "maker" | "draft";

type Context = { clinical: ClinicalFacts; answers: Answers; age: number };
type Outcome = { kind: Kind; text: string } | null | false | undefined;
export type Rule = {
  id: string;
  source: RuleSource;
  describe: string;
} & (
  | { group: "preference"; evaluate: (c: { answers: Answers }, p: Pump) => Outcome }
  | { group: "clinical" | "eligibility"; evaluate: (c: Context, p: Pump) => Outcome }
);

export function preferences(answers: Answers, pump: Pump): Finding[] {
  return RULES.flatMap((rule): Finding[] => {
    if (rule.group !== "preference") return [];
    const outcome = rule.evaluate({ answers }, pump);
    return outcome ? [{ rule: rule.id, kind: outcome.kind === "block" ? "check" : outcome.kind,
      text: outcome.text, weight: 0 }] : [];
  });
}

const SENSOR_NAMES = { dexcom: "דקסקום", libre: "ליברה", medtronic: "החיישן של מינימד" } as const;
const has = (v: string | string[] | undefined, x: string) => Array.isArray(v) && v.includes(x);
const oneDecimal = (n: number) => (Math.round(n * 10) / 10).toString();

export const RULES: Rule[] = [
  {
    id: "type2-no-hybrid",
    group: "eligibility",
    source: "maccabi",
    describe:
      "סוכרת סוג 2: לפי דף הזכאות של מכבי, הזכאות היא למשאבה בלבד ולא למערכת היברידית. כל ארבע המשאבות באתר הן היברידיות.",
    evaluate: ({ clinical }) =>
      clinical.diabetesType === "type2" && { kind: "block", text: "בסוכרת סוג 2 אין במכבי זכאות למערכת היברידית" },
  },
  {
    id: "other-type",
    group: "eligibility",
    source: "draft",
    describe: "סוג סוכרת אחר: דף הזכאות לא מתייחס אליו, ולכן צריך לברר כל מקרה לגופו.",
    evaluate: ({ clinical }) =>
      clinical.diabetesType === "other" && { kind: "check", text: "דף הזכאות לא מתייחס לסוג הסוכרת הזה, צריך לברר" },
  },
  {
    id: "criterion",
    group: "eligibility",
    source: "maccabi",
    describe: "סוכרת סוג 1: צריך לעמוד לפחות באחד מתנאי הזכאות שמכבי מפרסמת.",
    evaluate: ({ clinical }) =>
      clinical.diabetesType === "type1" &&
      !clinical.criteria.some((c) => c !== "resistance" && !(c === "pregnancy" && pregnancyConflict(clinical))) && { kind: "check", text: "לא סומן אף תנאי זכאות למשאבה" },
  },
  {
    id: "adult-rapid",
    group: "eligibility",
    source: "maccabi",
    describe: "מגיל 18, למערכת היברידית: שימוש באינסולין קצר טווח במשך 6 חודשים לפחות.",
    evaluate: ({ clinical, age }) =>
      clinical.diabetesType === "type1" &&
      age >= 18 &&
      !clinical.rapidInsulin6m && { kind: "check", text: "לא סומן שימוש באינסולין קצר טווח במשך 6 חודשים לפחות" },
  },
  {
    id: "adult-cgm",
    group: "eligibility",
    source: "maccabi",
    describe: "מגיל 18 נדרשות זכאות קבועה לניטור סוכר רציף והמלצה ממומחה בסוכרת או ממרפאת סוכרת. אישור זמני להיריון אינו מספיק.",
    evaluate: ({ clinical, age }) => {
      if (clinical.diabetesType !== "type1" || age < 18) return null;
      const missing = [
        !clinical.cgmEntitlement && "זכאות קבועה לניטור סוכר רציף",
        !clinical.diabetesRecommendation && "המלצה ממומחה בסוכרת או ממרפאת סוכרת",
      ].filter(Boolean);
      return missing.length ? { kind: "check", text: "יש לוודא " + missing.join(" וגם ") } : null;
    },
  },
  {
    id: "min-age",
    group: "clinical",
    source: "maccabi",
    describe: "גיל מינימלי: לפי דף הזכאות, שנתיים בכל המערכות ההיברידיות.",
    evaluate: ({ age }, p) => age < p.minAge && { kind: "block", text: `מיועדת לגיל ${p.minAge} ומעלה` },
  },
  {
    id: "reservoir",
    group: "clinical",
    source: "draft",
    describe:
      "מינון יומי מול נפח המיכל: אם המיכל מתרוקן בפחות מיומיים, המשאבה מסומנת לבירור. אם הוא מתרוקן לפני מועד ההחלפה הרגיל, זה נרשם כחיסרון.",
    evaluate: ({ clinical }, p) => {
      if (!clinical.dailyUnits) return null;
      const days = p.reservoirUnits / clinical.dailyUnits;
      if (days < 2)
        return {
          kind: "check",
          text: `במינון של ${clinical.dailyUnits} יחידות ביום, המיכל יספיק ל־${oneDecimal(days)} ימים בלבד`,
        };
      if (days < p.wearDays)
        return { kind: "minus", text: `המיכל יספיק ל־${oneDecimal(days)} ימים, ויתרוקן לפני מועד ההחלפה הרגיל` };
      return null;
    },
  },
  {
    id: "dose-range",
    group: "clinical",
    source: "maker",
    describe: "מינון יומי או משקל שמחוץ לטווח של המצב האוטומטי, לפי מדריכי היצרנים.",
    evaluate: ({ clinical }, p) => {
      const { dailyUnits: units, weightKg: kg } = clinical;
      if (units && units < p.dose.min)
        return { kind: "check", text: `המצב האוטומטי מיועד למינון של ${p.dose.min} יחידות ביום לפחות` };
      if (units && p.dose.max && units > p.dose.max)
        return {
          kind: "check",
          text: p.id === "tandem-mobi" || p.id === "tandem-tslim"
            ? "המינון שנרשם גבוה מהערך המרבי שאפשר להזין בשדה האינסולין היומי ב־Control-IQ+ (200 יחידות). יש לברר זאת עם הצוות."
            : `המצב האוטומטי מוגבל למינון של ${p.dose.max} יחידות ביום`,
        };
      if (kg && p.minWeightKg && kg < p.minWeightKg)
        return { kind: "check", text: `המצב האוטומטי מיועד למשקל של ${p.minWeightKg} ק״ג לפחות` };
      return null;
    },
  },
  {
    id: "pregnancy",
    group: "clinical",
    source: "maker",
    describe:
      "היריון, לפי חומרי היצרן לישראל: לפני בחירה נדרש אימות של ההתוויה, החיישן והגרסה גם אם היצרן מציין שימוש בהיריון. מערכת שלא נבדקה בהיריון מסומנת לבירור. שילוב של משאבה וחיישן שאחד מהם נושא אזהרת יצרן מפני שימוש בהיריון נפסל אם יש היריון, ומסומן לבירור אם מתוכנן היריון.",
    evaluate: ({ clinical }, p) => {
      if (pregnancyConflict(clinical)) return { kind: "check", text: reconcilePregnancy };
      if (clinical.pregnancy === "no") return null;
      if (p.pregnancyLabel === "sensor-warning")
        return {
          kind: clinical.pregnancy === "pregnant" ? "block" : "check",
          text: "בעלון של החיישן Simplera Sync יש אזהרה מפני שימוש בהיריון, אף שהמשאבה קיבלה אישור CE לשימוש בהיריון. יש לאמת את גרסת החיישן עם צוות סוכרת והיריון בלי להפסיק את כיסוי האינסולין.",
        };
      if (p.pregnancyLabel === "covered")
        return { kind: "check", text: `יש לוודא שהמערכת והגרסה המקומית מתאימות להיריון. ${p.pregnancyNote ?? ""}`.trim() };
      if (p.pregnancyLabel === "not-evaluated")
        return { kind: "check", text: "לפי היצרן, לא נבדקה בהיריון. נדרשת החלטה של רופא מומחה" };
      return clinical.pregnancy === "pregnant"
        ? { kind: "block", text: "לפי הוראות היצרן, אין להשתמש במצב האוטומטי בהיריון" }
        : { kind: "check", text: "מתוכנן היריון, ולפי הוראות היצרן אין להשתמש במצב האוטומטי בהיריון" };
    },
  },
  {
    id: "tubing",
    group: "preference",
    source: "draft",
    describe: "צינורית: משאבה בלי צינורית מתאימה למי שמעדיפים בלי, ומשאבה שאפשר לנתק מתאימה למי שרוצים להוריד אותה מדי פעם.",
    evaluate: ({ answers }, p) => {
      if (answers.tubing === "tubeless")
        return p.tubeless
          ? { kind: "plus", text: "בלי צינורית, לפי ההעדפה בשאלון" }
          : { kind: "minus", text: "עם צינורית, וההעדפה בשאלון היא בלי" };
      if (answers.tubing === "detachable")
        return p.detachable
          ? { kind: "plus", text: "אפשר לנתק ולהניח בצד" }
          : { kind: "minus", text: "אי אפשר להוריד ולהחזיר, רק להחליף בחדשה" };
      return null;
    },
  },
  {
    id: "size",
    group: "preference",
    source: "draft",
    describe: "גודל: אם חשוב שהמשאבה תהיה קטנה, יתרון למשאבות הקטנות (עד 50 סמ״ק).",
    evaluate: ({ answers }, p) => {
      if (answers.size === "not" || !answers.size) return null;
      const small = (p.mm.w * p.mm.h * p.mm.d) / 1000 <= 50;
      return small
        ? { kind: "plus", text: "בין המשאבות הקטנות" }
        : answers.size === "very" && { kind: "minus", text: "לא בין המשאבות הקטנות" };
    },
  },
  {
    id: "needs-phone",
    group: "preference",
    source: "maker",
    describe: "משאבה שאי אפשר להפעיל בלי אייפון נפסלת אם אין אייפון.",
    evaluate: ({ answers }, p) =>
      p.needsPhone === "iphone" &&
      (answers.phone === "android" || answers.phone === "none") && {
        kind: "block",
        text: "מפעילים אותה רק מאייפון, ולפי השאלון אין אייפון",
      },
  },
  {
    id: "control",
    group: "preference",
    source: "maker",
    describe: "הפעלה: האם אפשר לתת אינסולין מהטלפון (לפי סוג הטלפון) או להפעיל מהמשאבה עצמה, לפי ההעדפה בשאלון.",
    evaluate: ({ answers }, p) => {
      if (has(answers.control, "any") || !answers.control) return null;
      const viaPhone =
        has(answers.control, "phone") &&
        (answers.phone === "iphone" || answers.phone === "android") &&
        p.bolusFrom[answers.phone];
      const viaPump = has(answers.control, "pump") && p.bolusFrom.pump;
      const viaController = has(answers.control, "controller") && p.bolusFrom.controller;
      if (viaPhone || viaPump || viaController)
        return {
          kind: "plus",
          text: viaPump
            ? "אפשר לתת אינסולין דרך המשאבה עצמה"
            : viaPhone
              ? "אפשר לתת אינסולין מהטלפון, בכפוף להתאמה לדגם"
              : "אפשר לתת אינסולין בשלט נפרד",
        };
      return p.needsPhone && answers.phone !== "iphone"
        ? null
        : { kind: "minus", text: "דרך ההפעלה המועדפת עליכם לא זמינה כאן" };
    },
  },
  {
    id: "water",
    group: "preference",
    source: "maker",
    describe: "שחייה: למי שנכנסים לבריכה או לים לעיתים קרובות, יתרון למשאבה שנשארת על הגוף במים וחיסרון לדגמים שיש הנחיה או המלצה לנתק.",
    evaluate: ({ answers }, p) => {
      if (answers.water !== "often") return null;
      if (p.swim === "yes") return { kind: "plus", text: "נשארת על הגוף גם בשחייה" };
      return { kind: "minus", text: p.id === "minimed-780g" ? "מומלץ לנתק לפני שחייה" : "צריך לנתק לפני שחייה" };
    },
  },
  {
    id: "sensor",
    group: "preference",
    source: "maccabi",
    describe: "חיישן: יתרון למשאבה שעובדת עם החיישן הנוכחי. אם חשוב להישאר איתו, הצורך לעבור לחיישן אחר נרשם כחיסרון.",
    evaluate: ({ answers }, p) => {
      const specific = { g7: "Dexcom G7", sync: "Simplera Sync", librePlus: "Libre 2 Plus" } as Record<string, string>;
      const current = answers.sensor;
      if (current === "other" || current === "libreOther")
        return answers.keepSensor === "important"
          ? { kind: "check", text: "צריך לוודא שהדגם המדויק של החיישן שלכם מתאים" }
          : null;
      if (typeof current === "string" && Object.hasOwn(specific, current)) {
        const same = SENSOR_PAIRING[p.id].includes(specific[current]!);
        if (same)
          return {
            kind: "plus",
            text: "אפשר להמשיך עם החיישן שלכם (" + specific[current] + ")",
          };
        return answers.keepSensor === "important" ? { kind: "minus", text: "תצטרכו לעבור לחיישן אחר" } : null;
      }
      if (current !== "dexcom" && current !== "libre" && current !== "medtronic") return null;
      const important = answers.keepSensor === "important";
      if (p.sensors.includes(current))
        return { kind: "plus", text: `עובדת עם ${SENSOR_NAMES[current]} (צריך לוודא שהדגם מתאים)` };
      return important ? { kind: "minus", text: `מצריכה מעבר מ${SENSOR_NAMES[current]} לחיישן אחר` } : null;
    },
  },
  {
    id: "review-input",
    group: "clinical",
    source: "draft",
    describe: "לפני השיחה מוודאים שיש מינון יומי ומשקל כשנדרש, ושהמינון בתיק תואם לטווח בשאלון.",
    evaluate: ({ clinical: c, answers: a }, p) => {
      if (c.dailyUnits === null || (p.minWeightKg != null && c.weightKg === null))
        return { kind: "check", text: "חסרים בתיק נתונים לבדיקת ההתאמה למצב האוטומטי" };
      if ((a.dailyBand === "low" && c.dailyUnits > 65) || (a.dailyBand === "high" && c.dailyUnits <= 65))
        return { kind: "check", text: "המינון בשאלון שונה מהמינון שבתיק. צריך לברר זאת עם הצוות" };
      return null;
    },
  },
  {
    id: "planning",
    group: "clinical",
    source: "draft",
    describe: "פער בין תכנון היריון בשאלון ובתיק מועבר לבירור, בלי לשנות את התיק.",
    evaluate: ({ answers: a, clinical: c }) =>
      ((a.planning === "yes" && c.pregnancy === "no") || (a.planning === "no" && c.pregnancy === "planning")) && {
        kind: "check",
        text: "כדאי לעדכן יחד עם הצוות את המידע על תכנון היריון",
      },
  },
  {
    id: "language",
    group: "preference",
    source: "draft",
    describe: "כשעברית חיונית, היעדר ממשק בעברית במשאבות Tandem נרשם כחיסרון. בשאר המשאבות מבררים את שפת הממשק.",
    evaluate: ({ answers: a }, p) =>
      a.language === "essential" &&
      (p.id === "tandem-tslim" || p.id === "tandem-mobi"
        ? { kind: "minus", text: "אין ממשק בעברית" }
        : { kind: "check", text: "צריך לוודא שאפשר להפעיל את המערכת בעברית" }),
  },
  {
    id: "extended",
    group: "preference",
    source: "draft",
    describe: "אם בולוס ממושך חשוב במיוחד, מציינים אם אפשר להשתמש בו במצב האוטומטי.",
    evaluate: ({ answers: a }, p) =>
      a.extended === "essential" &&
      (systems[p.id].extended
        ? { kind: "plus", text: "אפשר לתת בולוס ממושך גם במצב האוטומטי" }
        : { kind: "minus", text: "בולוס ממושך לא זמין במצב אוטומטי" }),
  },
  {
    id: "intervention",
    group: "preference",
    source: "draft",
    describe: "למי שמעדיפים פחות התערבות, תיקון אוטומטי נפרד נרשם כיתרון. למי שרוצים להתערב בעצמם, נרשם יתרון למשאבות Tandem, שמאפשרות התערבות ידנית רחבה גם במצב האוטומטי.",
    evaluate: ({ answers: a }, p) =>
      a.intervention === "auto"
        ? systems[p.id].separateCorrection && { kind: "plus", text: "המערכת יכולה לתת גם תיקון אוטומטי" }
        : a.intervention === "manual" &&
          p.id.startsWith("tandem-") && { kind: "plus", text: "יש אפשרות להתערבות ידנית רחבה גם במצב האוטומטי" },
  },
  {
    id: "power",
    group: "preference",
    source: "maker",
    describe: "סוללה וטעינה: התאמה בין ההעדפה בשאלון (להטעין או להחליף סוללה) לבין המשאבה.",
    evaluate: ({ answers }, p) => {
      if (answers.power === "charge" && p.power === "charge") return { kind: "plus", text: "נטענת" };
      if (answers.power === "battery" && p.power === "battery") return { kind: "plus", text: "עובדת על סוללה רגילה" };
      if (answers.power === "battery" && p.power === "charge") return { kind: "minus", text: "צריך להטעין אותה" };
      return null;
    },
  },
];

export type Match = { pump: Pump; level: "fits" | "check" | "blocked"; findings: Finding[]; score: number };

export function matchPumps(clinical: ClinicalFacts, birthDate: string, answers: Answers, today = new Date()): Match[] {
  const context: Context = { clinical, answers, age: ageOn(birthDate, today) };
  return PUMPS.map((pump): Match => {
    const findings = RULES.flatMap((rule): Finding[] => {
      const o = rule.evaluate(context, pump);
      return o ? [{ rule: rule.id, kind: o.kind, text: o.text, weight: 0 }] : [];
    });
    const kinds = new Set(findings.map((f) => f.kind));
    return {
      pump,
      findings,
      level: kinds.has("block") ? "blocked" : kinds.has("check") ? "check" : "fits",
      score: 0, // Retain the legacy report shape without aggregating preferences.
    };
  });
}

/** Points worth raising in the meeting that do not favour any particular pump. */
export function talkingPoints(answers: Answers): string[] {
  const points: string[] = [];
  if (answers.cycle === "large" || answers.cycle === "some") points.push("לדבר על שינויים בצורכי האינסולין בזמן הווסת.");
  if (answers.intervention === "manual") points.push("להדגים במה אפשר להתערב בכל מצב.");
  if (answers.language === "essential") points.push("לנסות יחד את הממשק בשפה המתאימה.");
  if (answers.extended === "unknown") points.push("להסביר מהו בולוס ממושך.");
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
