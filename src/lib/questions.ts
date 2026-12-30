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
export const QUESTIONNAIRE_VERSION = 2;

export const LEGACY: Question[] = [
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
    text: true,
    options: [],
  },
];

const old = (id: string) => LEGACY.find((q) => q.id === id)!;
const options = (pairs: Record<string, string>) => Object.entries(pairs).map(([value, label]) => ({ value, label }));
const skip = { skip: "דילוג על השאלה" };
export const QUESTIONS: Question[] = [
  {
    id: "dailyBand",
    title: "בכמה יחידות אינסולין אתם משתמשים ביום בממוצע?",
    help: "כוללים גם את האינסולין שניתן ברקע (בזאלי) וגם את המנות לארוחות ולתיקונים. אם לא יודעים, אין צורך לנחש.",
    options: options({ low: "עד 65 יחידות, כולל 65", high: "יותר מ־65 יחידות", unknown: "לא ידוע לי" }),
  },
  {
    id: "language",
    title: "כמה חשוב לכם להפעיל את המשאבה בעברית?",
    help: "חשבו על התפריטים במשאבה, בטלפון או בשלט.",
    options: options({ essential: "חשוב לי מאוד, בלי עברית יהיה לי קשה", flexible: "אוכל להסתדר עם אנגלית בסיסית" }),
  },
  {
    id: "extended",
    title: "כמה חשוב לכם לקבל את מנת האינסולין לארוחה בהדרגה?",
    help: "לפעולה הזאת קוראים בולוס ממושך. דוגמה לשימוש היא ארוחה עשירה בשומן ובחלבון.",
    options: options({ essential: "חשוב לי מאוד", flexible: "אוכל להסתדר גם בלעדיו", unknown: "עוד לא ברור לי" }),
  },
  {
    ...old("control"),
    multiple: true,
    help: "למשל, כדי לתת אינסולין לארוחה. אפשר לבחור כמה תשובות.",
    options: options({
      phone: "באפליקציה בטלפון",
      controller: "בשלט קטן ונפרד",
      pump: "במשאבה עצמה",
      any: "כל האפשרויות מתאימות לי",
    }),
  },
  old("phone"),
  old("tubing"),
  old("size"),
  {
    id: "planning",
    title: "האם היריון הוא חלק מהתוכניות לשנים הקרובות?",
    help: "שאלה לבחירה. אפשר לדלג אם היא לא מתאימה לכם.",
    options: options({ yes: "כן", no: "לא", unknown: "עוד לא ברור לי", ...skip }),
  },
  {
    id: "cycle",
    title: "האם כמות האינסולין הנדרשת משתנה בזמן הווסת?",
    help: "שאלה לבחירה. אפשר לדלג מכל סיבה.",
    options: options({ large: "יש שינוי משמעותי", some: "יש שינוי קל", no: "אין שינוי", ...skip }),
  },
  {
    id: "intervention",
    title: "כמה תרצו להיות מעורבים בניהול הטיפול?",
    options: options({
      auto: "חשוב לי שהמערכת תעשה כמה שיותר בעצמה בין הארוחות",
      manual: "חשובה לי האפשרות להתערב ולבצע התאמות בעצמי",
      any: "עוד לא החלטתי",
    }),
  },
  {
    id: "water",
    title: "כמה חשוב לכם להישאר מחוברים למשאבה בבריכה או בים?",
    options: options({
      often: "חשוב מאוד, אני שוחה לעיתים קרובות",
      sometimes: "זה יתרון בשבילי, אבל לא הכרחי",
      rarely: "זה לא חשוב לי",
    }),
  },
  {
    ...old("sensor"),
    options: options({
      g7: "Dexcom G7",
      librePlus: "Libre 2 Plus",
      libreOther: "ליברה מדגם אחר או מדגם לא ידוע",
      sync: "Simplera Sync",
      other: "חיישן אחר או דגם לא ידוע",
      none: "אין לי חיישן",
    }),
  },
  {
    ...old("keepSensor"),
    options: options({ important: "חשוב לי להישאר עם החיישן שלי", open: "אין לי בעיה לעבור לחיישן דומה" }),
  },
];
export const EXTRAS = ["filledBy", "handling", "skin", "concerns", "questions"].map(old);
// Questions for the visit are no longer asked. Earlier answers stay readable in the patient's file.
export const ASKED_EXTRAS = EXTRAS.filter((q) => q.id !== "questions");
// Anonymous examples must never collect notes or imply a clinician will read them.
export const DEMO_EXTRAS = ASKED_EXTRAS.filter((q) => !q.text && q.id !== "filledBy").map((q) =>
  q.id === "concerns" ? { ...q, help: "אפשר לבחור כמה תשובות." } : q,
);
export function visibleQuestions(a: Answers) {
  return QUESTIONS.filter((q) => q.id !== "keepSensor" || a.sensor !== "none");
}
export function summaryQuestions(a: Answers, version: number) {
  return version === 1 ? LEGACY : [...visibleQuestions(a), ...EXTRAS.filter((q) => a[q.id]?.length)];
}
export function withAnswer(a: Answers, id: string, value: string | string[]) {
  const next = { ...a, [id]: value };
  if (id === "sensor" && (value === "none" || value !== a.sensor)) delete next.keepSensor;
  return next;
}

const MAX_TEXT = 1000;
const questionById = new Map([...QUESTIONS, ...EXTRAS].map((q) => [q.id, q]));

/** Keeps only known questions and known options, so stored answers are always readable. */
export function cleanAnswer(id: string, value: unknown): string | string[] | null {
  const q = questionById.get(id);
  if (!q) return null;
  if (q.text) return typeof value === "string" ? value.slice(0, MAX_TEXT) : null;
  const known = (v: unknown): v is string => typeof v === "string" && q.options.some((o) => o.value === v);
  if (q.multiple) {
    if (!Array.isArray(value)) return null;
    const picked = [...new Set(value.filter(known))];
    if (picked.length > 1 && (picked.includes("any") || picked.includes("none"))) return null;
    return picked.length ? picked : null;
  }
  return known(value) ? value : null;
}

export const missingAnswers = (answers: Answers) =>
  visibleQuestions(answers).filter((q) => cleanAnswer(q.id, answers[q.id]) == null);

export function answerLabel(q: Question, value: string | string[] | undefined): string {
  if (value == null || value.length === 0) return "אין תשובה";
  if (q.text) return String(value);
  const values = Array.isArray(value) ? value : [value];
  return values.map((v) => q.options.find((o) => o.value === v)?.label ?? v).join(", ");
}

/** Plain text that a person can send to the clinic themselves. */
export const answersText = (answers: Answers) =>
  [
    "התשובות שלי לשאלון לקראת בחירת משאבה",
    ...summaryQuestions(answers, QUESTIONNAIRE_VERSION).map((q) => `${q.title}\n${answerLabel(q, answers[q.id])}`),
  ].join("\n\n");
