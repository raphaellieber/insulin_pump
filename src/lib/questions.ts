/** The patient questionnaire. Wording is a draft for the clinical team to correct. */
export type Option = { value: string; label: string; hint?: string };
export type Question = {
  id: string;
  title: string;
  help?: string;
  /** Replaces help in the open questionnaire, where nothing is sent to the clinic. */
  openHelp?: string;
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
    help: "ממלאים בשביל ילד או ילדה? השאלות הן על מי שישתמש במשאבה, וכדאי לענות יחד ככל האפשר.",
    options: [
      { value: "self", label: "מי שישתמש במשאבה" },
      { value: "parent", label: "הורה" },
      { value: "together", label: "ביחד" },
    ],
  },
  {
    id: "tubing",
    title: "עם צינורית או בלי?",
    help: "חלק מהמשאבות מתחברות לגוף בצינורית דקה. אחרות מודבקות ישירות על העור, בלי צינורית.",
    options: [
      { value: "tubeless", label: "עדיף בלי צינורית" },
      { value: "detachable", label: "עדיפה משאבה שאפשר לנתק ולהניח בצד", hint: "למשל במקלחת, בספורט מגע או ברגעים אינטימיים" },
      { value: "any", label: "לא משנה" },
      { value: "unsure", label: "עוד לא החלטתי", hint: "נדבר על זה בפגישה" },
    ],
  },
  {
    id: "size",
    title: "כמה חשוב לכם שהמשאבה תהיה קטנה ולא בולטת?",
    options: [
      { value: "very", label: "חשוב מאוד" },
      { value: "somewhat", label: "די חשוב" },
      { value: "not", label: "לא כל כך חשוב" },
    ],
  },
  {
    id: "control",
    title: "איך הכי נוח לכם להפעיל את המשאבה?",
    help: "למשל, כדי לתת אינסולין לפני ארוחה.",
    options: [
      { value: "phone", label: "מהטלפון" },
      { value: "pump", label: "מהמשאבה עצמה, במסך או בכפתורים" },
      { value: "any", label: "לא משנה" },
    ],
  },
  {
    id: "phone",
    title: "איזה טלפון יש לכם?",
    options: [
      { value: "iphone", label: "אייפון" },
      { value: "android", label: "אנדרואיד", hint: "למשל סמסונג או שיאומי" },
      { value: "none", label: "אין לי טלפון חכם" },
    ],
  },
  {
    id: "water",
    title: "כל כמה זמן אתם נכנסים לבריכה או לים?",
    options: [
      { value: "often", label: "לפחות פעם בשבוע" },
      { value: "sometimes", label: "מדי פעם" },
      { value: "rarely", label: "כמעט אף פעם" },
    ],
  },
  {
    id: "sensor",
    title: "באיזה חיישן סוכר (סנסור) אתם משתמשים היום?",
    options: [
      { value: "dexcom", label: "דקסקום" },
      { value: "libre", label: "ליברה" },
      { value: "medtronic", label: "חיישן של מינימד / מדטרוניק" },
      { value: "none", label: "אין לי חיישן" },
    ],
  },
  {
    id: "keepSensor",
    title: "כמה חשוב לכם להישאר עם אותו סוג חיישן?",
    help: "כל משאבה עובדת רק עם חיישנים מסוימים, ולפעמים צריך לעבור לחיישן אחר.",
    options: [
      { value: "important", label: "חשוב לי להישאר איתו" },
      { value: "open", label: "אין לי בעיה להחליף" },
      { value: "na", label: "אין לי חיישן היום" },
    ],
  },
  {
    id: "power",
    title: "מה עדיף לכם, להטעין או להחליף סוללה?",
    options: [
      { value: "charge", label: "להטעין, כמו טלפון" },
      { value: "battery", label: "להחליף סוללה רגילה" },
      { value: "any", label: "לא משנה" },
    ],
  },
  {
    id: "handling",
    title: "האם משהו מאלה קשה לכם ביום־יום?",
    help: "אפשר לסמן יותר מתשובה אחת.",
    multiple: true,
    options: [
      { value: "vision", label: "לקרוא אותיות קטנות על מסך" },
      { value: "hands", label: "להתעסק עם חלקים קטנים" },
      { value: "none", label: "שום דבר מאלה" },
    ],
  },
  {
    id: "skin",
    title: "האם העור שלכם רגיש למדבקות או לפלסטרים?",
    options: [
      { value: "yes", label: "כן, יש גירוי או פריחה" },
      { value: "little", label: "קצת" },
      { value: "no", label: "לא" },
    ],
  },
  {
    id: "concerns",
    title: "מה הכי מטריד אתכם בקשר למשאבה?",
    help: "אפשר לסמן יותר מתשובה אחת. נדבר על זה בפגישה.",
    multiple: true,
    options: [
      { value: "attached", label: "להיות מחוברים למכשיר כל הזמן" },
      { value: "alarms", label: "צפצופים והתראות, בעיקר בלילה" },
      { value: "failure", label: "מה יקרה אם תהיה תקלה" },
      { value: "learning", label: "ללמוד איך להשתמש בה" },
      { value: "visible", label: "שיראו את המשאבה" },
      { value: "none", label: "שום דבר מיוחד" },
    ],
  },
  {
    id: "questions",
    title: "מה תרצו לשאול בפגישה?",
    help: "לא חובה לענות. צוות המרפאה יקרא את זה לקראת הפגישה ולא מיד, לכן אל תכתבו כאן דברים דחופים.",
    openHelp: "לא חובה לענות. השאלות יופיעו בסוף יחד עם התשובות, ותוכלו להביא אותן לפגישה. הצוות לא רואה מה שכתבתם כאן, לכן אל תכתבו דברים דחופים.",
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
  if (value == null || value.length === 0) return "אין תשובה";
  if (q.text) return String(value);
  const values = Array.isArray(value) ? value : [value];
  return values.map((v) => q.options.find((o) => o.value === v)?.label ?? v).join(", ");
}

/** Plain text that a person can send to the clinic themselves. */
export const answersText = (answers: Answers) =>
  ["התשובות שלי לשאלון לקראת בחירת משאבה", ...QUESTIONS.map((q) => `${q.title}\n${answerLabel(q, answers[q.id])}`)].join("\n\n");
