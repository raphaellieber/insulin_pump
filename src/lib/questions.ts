/** The patient questionnaire. Wording is a draft for the clinical team to correct. */
export type Option = { value: string; label: string; hint?: string };
export type Question = {
  id: string;
  title: string;
  help?: string;
  options: Option[];
  multiple?: boolean;
  /** Free text, shown instead of options. */
  text?: boolean;
};

export type Answers = Record<string, string | string[]>;

export const QUESTIONS: Question[] = [
  {
    id: "filledBy",
    title: "מי ממלא את השאלון?",
    help: "אם ממלאים עבור ילד או ילדה, כדאי לענות יחד ככל האפשר.",
    options: [
      { value: "self", label: "מי שישתמש במשאבה" },
      { value: "parent", label: "הורה" },
      { value: "together", label: "ממלאים יחד" },
    ],
  },
  {
    id: "tubing",
    title: "צינורית או בלי צינורית?",
    help: "חלק מהמשאבות מחוברות לגוף בצינורית דקה. אחרות נדבקות ישירות לעור ואין להן צינורית.",
    options: [
      { value: "tubeless", label: "עדיף בלי צינורית" },
      { value: "detachable", label: "עדיף משאבה שאפשר לנתק ולהניח בצד", hint: "למשל במקלחת, בספורט מגע או ברגעים אינטימיים" },
      { value: "any", label: "לא משנה" },
      { value: "unsure", label: "עוד לא ברור", hint: "נדבר על זה בפגישה" },
    ],
  },
  {
    id: "size",
    title: "כמה חשוב שהמשאבה תהיה קטנה ולא בולטת?",
    options: [
      { value: "very", label: "חשוב מאוד" },
      { value: "somewhat", label: "די חשוב" },
      { value: "not", label: "לא כל כך חשוב" },
    ],
  },
  {
    id: "control",
    title: "איך הכי נוח להפעיל את המשאבה?",
    help: "למשל כדי לתת אינסולין לפני ארוחה.",
    options: [
      { value: "phone", label: "מהטלפון" },
      { value: "pump", label: "מהמשאבה עצמה, על מסך או בכפתורים" },
      { value: "any", label: "לא משנה" },
    ],
  },
  {
    id: "phone",
    title: "איזה טלפון יש?",
    options: [
      { value: "iphone", label: "אייפון" },
      { value: "android", label: "אנדרואיד", hint: "למשל סמסונג או שיאומי" },
      { value: "none", label: "אין טלפון חכם" },
    ],
  },
  {
    id: "water",
    title: "כמה פעמים נכנסים לבריכה או לים?",
    options: [
      { value: "often", label: "כל שבוע או יותר" },
      { value: "sometimes", label: "מדי פעם" },
      { value: "rarely", label: "כמעט אף פעם" },
    ],
  },
  {
    id: "sensor",
    title: "באיזה חיישן סוכר משתמשים היום?",
    options: [
      { value: "dexcom", label: "דקסקום" },
      { value: "libre", label: "ליברה" },
      { value: "medtronic", label: "חיישן של מינימד / מדטרוניק" },
      { value: "none", label: "אין חיישן" },
    ],
  },
  {
    id: "keepSensor",
    title: "כמה חשוב להישאר עם אותו סוג חיישן?",
    help: "כל משאבה עובדת עם חיישנים מסוימים, ולפעמים צריך להחליף.",
    options: [
      { value: "important", label: "חשוב להישאר" },
      { value: "open", label: "אפשר להחליף" },
      { value: "na", label: "אין חיישן היום" },
    ],
  },
  {
    id: "power",
    title: "מה עדיף, להטעין או להחליף סוללה?",
    options: [
      { value: "charge", label: "להטעין, כמו טלפון" },
      { value: "battery", label: "להחליף סוללה רגילה" },
      { value: "any", label: "לא משנה" },
    ],
  },
  {
    id: "handling",
    title: "האם משהו מאלה מקשה ביום־יום?",
    help: "אפשר לסמן יותר מתשובה אחת.",
    multiple: true,
    options: [
      { value: "vision", label: "לקרוא טקסט קטן על מסך" },
      { value: "hands", label: "להשתמש בחלקים קטנים" },
      { value: "none", label: "שום דבר מאלה" },
    ],
  },
  {
    id: "skin",
    title: "האם העור רגיש למדבקות או לפלסטרים?",
    options: [
      { value: "yes", label: "כן, יש גירוי או פריחה" },
      { value: "little", label: "קצת" },
      { value: "no", label: "לא" },
    ],
  },
  {
    id: "concerns",
    title: "מה הכי מטריד לגבי משאבה?",
    help: "אפשר לסמן יותר מתשובה אחת. נעבור על זה יחד בפגישה.",
    multiple: true,
    options: [
      { value: "attached", label: "להיות מחוברים למכשיר כל הזמן" },
      { value: "alarms", label: "התראות ורעש, בעיקר בלילה" },
      { value: "failure", label: "מה קורה אם יש תקלה" },
      { value: "learning", label: "ללמוד להשתמש בזה" },
      { value: "visible", label: "שאנשים יראו" },
      { value: "none", label: "שום דבר מיוחד" },
    ],
  },
  {
    id: "questions",
    title: "מה תרצו לשאול בפגישה?",
    help: "לא חובה. צוות המרפאה יקרא את זה לקראת הפגישה ולא מיד, ולכן אין לכתוב כאן דברים דחופים.",
    text: true,
    options: [],
  },
];

const MAX_TEXT = 1000;

/** Keeps only known questions and known options, so stored answers are always readable. */
export function cleanAnswer(id: string, value: unknown): string | string[] | null {
  const q = QUESTIONS.find((item) => item.id === id);
  if (!q) return null;
  if (q.text) return typeof value === "string" ? value.slice(0, MAX_TEXT) : null;
  const known = (v: unknown): v is string => typeof v === "string" && q.options.some((o) => o.value === v);
  if (q.multiple) {
    if (!Array.isArray(value)) return null;
    const picked = [...new Set(value.filter(known))];
    return picked.length ? picked : null;
  }
  return known(value) ? value : null;
}

export const missingAnswers = (answers: Answers) => QUESTIONS.filter((q) => !q.text && !answers[q.id]);

export function answerLabel(q: Question, value: string | string[] | undefined): string {
  if (value == null || value.length === 0) return "לא נענתה";
  if (q.text) return String(value);
  const values = Array.isArray(value) ? value : [value];
  return values.map((v) => q.options.find((o) => o.value === v)?.label ?? v).join(", ");
}
