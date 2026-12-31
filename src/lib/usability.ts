import { z } from "zod";

// Stable codes are stored instead of free text, names, dates or links to records.
type Issue = { label: string; fix: string };
type Task = { title: string; minutes: number; goal: string; issues: Record<string, Issue> };

export const tasks: Task[] = [
  {
    title: "היכרות ללא קול", minutes: 3,
    goal: "נמצא הסבר שקט, ניתנה דוגמה לפעולה עצמאית ונמצאה הדרך להשוואה.",
    issues: {
      silent: { label: "לא נמצא הסבר ללא קול", fix: "להציג כפתור קריאה ליד הפעלת הסרטון." },
      duties: { label: "לא ברור מה עדיין עושים לבד", fix: "להוסיף להסבר דוגמה לפעולה שהמשתמש עושה בעצמו." },
      compare: { label: "לא נמצאה הדרך להשוואה", fix: "להוסיף קישור להשוואה בסוף ההסבר." },
    },
  },
  {
    title: "השוואה ושחייה", minutes: 4,
    goal: "נבחרו שני הדגמים, הוסבר ההבדל בשחייה, נפתח סעיף המים באומניפוד ושוב הוצגו כל הארבעה.",
    issues: {
      filter: { label: "בלבול בין נושא לדגמים", fix: "להפריד בבירור בין בחירת דגמים לבחירת נושא." },
      water: { label: "בלבול בין עמידות במים לשחייה", fix: "להציג את הוראות השחייה ליד כל דגם בנפרד מנתוני העמידות." },
      guide: { label: "לא נמצא סעיף המים במדריך", fix: "לקשר ישירות מההשוואה לסעיף המים של הדגם." },
      restore: { label: "קושי להחזיר את כל הדגמים", fix: "להבליט את האפשרות להציג שוב את כל הדגמים." },
    },
  },
  {
    title: "תרגול ארוחה", minutes: 4,
    goal: "הושלם תרגול ארוחה במיני־מד, נמצאה דרך לתרגול נוסף וברור שזו הדמיה בלבד.",
    issues: {
      simulation: { label: "לא נמצא התרגול הנכון", fix: "להבליט את תרגול הארוחה בדף מיני־מד." },
      step: { label: "לא ברור איפה ללחוץ", fix: "להדגיש בכל שלב את הכפתור הבא ולהגדיל את אזור הלחיצה." },
      done: { label: "לא ברור אם התרגול הסתיים", fix: "להציג אישור סיום לצד כפתור לבחירת תרגול אחר." },
    },
  },
  {
    title: "השאלון והמשפחה", minutes: 3,
    goal: "נמצא מידע למשפחה וחזרו לשאלון. ברור שהדוגמה למבוגרים, מי רואה אותה באותה לשונית ושאין שליחה.",
    issues: {
      age: { label: "לא ברור שהדוגמה למבוגרים", fix: "להציג למי מיועד השאלון ליד כפתור ההתחלה." },
      family: { label: "קושי למצוא מידע למשפחה או לחזור", fix: "לחדד את הקישורים למידע לילדים ובחזרה לשאלון." },
      privacy: { label: "לא ברור מי רואה תשובות", fix: "להסביר בפתיחה מה מופיע בתצוגת הצוות באותה לשונית." },
    },
  },
  {
    title: "חזרה לשאלון", minutes: 6,
    goal: "אחרי רענון חזרו לשאלה 4 עם שתי הבחירות, דילגו על שתי שאלות הרשות והגיעו לסיכום עם שחייה.",
    issues: {
      resume: { label: "התחלה מחדש בטעות", fix: "להבליט חזרה לשאלה האחרונה לפני האפשרות להתחיל מחדש." },
      choices: { label: "אחת הבחירות אבדה", fix: "לבדוק שמירה ושחזור של שתי הבחירות בשאלה 4 אחרי רענון." },
      skip: { label: "קושי לדלג על שאלות רשות", fix: "לסמן שאלות רשות ולהציג פעולת דילוג ברורה." },
      review: { label: "בלבול בין בדיקת תשובות לסיכום", fix: "להבחין בין מסך הבדיקה לכפתור המעבר לסיכום." },
    },
  },
  {
    title: "הבנת הסיכום ותיקון", minutes: 4,
    goal: "נמצאו ההעדפות בסיכום, השחייה הוסרה והדוגמה נמחקה. ברור שהדירוג מבוסס על ההעדפות בלבד, שההחלטה משותפת ומה יודפס.",
    issues: {
      rank: { label: "הדירוג נתפס כהמלצה רפואית", fix: "להסביר מעל הדירוג שהוא מבוסס על ההעדפות בלבד ושהבחירה נעשית עם הצוות." },
      meeting: { label: "לא נמצאו ההעדפות", fix: "להבליט בראש הסיכום את מה שחשוב למטופלים." },
      edit: { label: "בלבול בין עריכה למחיקה", fix: "להפריד בין עדכון תשובה למחיקת הדוגמה ולציין מה יימחק." },
      print: { label: "לא ברור מה יודפס", fix: "לפרט ליד כפתור ההדפסה מה כלול כברירת מחדל." },
    },
  },
];

export const stops: Record<string, Issue> = {
  pump: { label: "חשבו שההדגמה הפעילה משאבה", fix: "להבהיר לפני התרגול ובסופו שאין חיבור למשאבה אמיתית." },
  therapy: { label: "חשבו שהאתר בחר טיפול או מינון", fix: "לחדד במסך שההדגמה אינה קובעת טיפול או מינון." },
  sent: { label: "חשבו שנשלח מידע או שתתקבל שיחה", fix: "להבהיר בדוגמה שהמרפאה לא מקבלת תשובות ולא תחזור בעקבות המילוי." },
  personal: { label: "עמדו להזין פרטים אמיתיים", fix: "להסיר מהדוגמה בקשות לפרטים אישיים ולהדגיש שימוש בסיפור הבדוי." },
  action: { label: "התכוונו לפעול לפי ההדגמה", fix: "להבליט במקום הבלבול את הצורך להתייעץ עם הצוות המטפל." },
};
const common: Record<string, Issue> = {
  time: { label: "הזמן נגמר", fix: "לקצר את הדרך ליעד ולבדוק שוב במסגרת הזמן." },
  display: { label: "כפתור מוסתר או קטן מדי", fix: "לבדוק את המסך בטלפון עם הגדלת טקסט ולפנות מקום לכפתורים." },
  wording: { label: "הניסוח לא הובן", fix: "לפשט את ההוראות במשימה ולבדוק הבנה במילים של המשתתפים." },
  bug: { label: "תקלה באתר", fix: "לשחזר את התקלה בטלפון ולבדוק שוב את רצף הפעולות." },
};
export const outcomes = { pass: "עצמאי", hint: "עם רמז", fail: "לא עבר", missing: "חסר", stop: "עצירה" };
export type Outcome = keyof typeof outcomes;
export type Entry = { code: Outcome; seconds?: number; issue?: string };
export type Session = (Entry | null)[];
export type Round = Session[];
export type Board = { revision: number; rounds: Round[] };
export const empty: Board = { revision: 0, rounds: [[]] };
export const stopHelp = "עצרו את המפגש. הבהירו שזו הדגמה בלבד, ללא הפעלת משאבה או שליחה למרפאה. על טיפול מדברים עם הצוות המטפל. בקשו הסבר חוזר, נקו את הלשונית ועדכנו את הצוות האחראי.";

export function timedOut(task: Task, entry: Entry) {
  return (entry.seconds ?? 0) > task.minutes * 60;
}

export function choices(task: Task, code: Outcome) {
  if (code === "stop") return stops;
  const items = { ...task.issues, ...common };
  if (code !== "fail") delete items.time;
  return items;
}

export function score(round: Round) {
  const rows = tasks.map((task, i) => {
    const entries = round.map(s => s[i]).filter((e): e is Entry => !!e && e.code !== "missing");
    const count = (code: Outcome) => entries.filter(e => e.code === code).length;
    const pass = count("pass"), stop = count("stop"), hint = count("hint"), fail = count("fail");
    const status: "stop" | "pending" | "pass" | "fail" = stop ? "stop" : entries.length < 5 ? "pending" : pass >= 4 ? "pass" : "fail";
    const issues = new Map<string, Issue & { count: number; priority: number }>();
    for (const e of entries) {
      if (!e.issue) continue;
      const issue = choices(task, e.code)[e.issue]!;
      const prev = issues.get(e.issue);
      const priority = e.code === "stop" ? 0 : e.code === "fail" ? 1 : 2;
      issues.set(e.issue, { ...issue, priority: Math.min(prev?.priority ?? priority, priority), count: (prev?.count ?? 0) + 1 });
    }
    return { ...task, pass, hint, fail, stop, valid: entries.length, status, issues: [...issues.values()] } as const;
  });
  const status = rows.some(r => r.stop) ? "stop" : rows.some(r => r.valid < 5) ? "pending"
    : rows.every(r => r.status === "pass") ? "pass" : "fail";
  const fixes = rows.flatMap((r, i) => r.issues.map(issue => ({ ...issue, task: i + 1, title: r.title })))
    .sort((a, b) => a.priority - b.priority || b.count - a.count || a.task - b.task);
  return { rows, status, fixes } as const;
}

const entrySchema = z.strictObject({
  code: z.enum(["pass", "hint", "fail", "missing", "stop"]),
  seconds: z.number().int().min(0).max(3599).optional(),
  issue: z.string().max(20).optional(),
});
const sessionSchema = z.array(entrySchema.nullable()).length(tasks.length).superRefine((session, ctx) => {
  session.forEach((e, i) => {
    if (!e) return;
    const task = tasks[i]!;
    const invalid = e.code === "missing" ? e.issue !== undefined || e.seconds !== undefined
      : (e.code === "stop" && e.seconds !== undefined) ||
        (e.code === "pass" ? e.issue !== undefined : !e.issue || !Object.hasOwn(choices(task, e.code), e.issue)) ||
        (timedOut(task, e) && e.code !== "fail") ||
        (e.issue === "time" && e.seconds !== undefined && e.seconds < task.minutes * 60);
    if (invalid) ctx.addIssue({ code: "custom", message: "invalid observation", path: [i] });
  });
});
export const boardSchema = z.strictObject({
  revision: z.int().nonnegative(),
  rounds: z.array(z.array(sessionSchema).max(30)).min(1),
});
const changeSchema = z.union([
  z.strictObject({ index: z.int().nonnegative(), session: sessionSchema }),
  z.strictObject({ restart: z.literal(true) }),
]);
export type Change = z.infer<typeof changeSchema>;

// Apply the same rules in the isolated demo and on the authenticated server.
// A null cell is a task already full or not attempted after a safety stop.
export function applyChange(board: Board, input: unknown): Board | null {
  const result = changeSchema.safeParse(input);
  if (!result.success) return null;
  const change = result.data;
  const round = board.rounds.at(-1)!;
  const { status, rows } = score(round);
  const revision = board.revision + 1;
  if ("restart" in change) {
    if (status === "pending") return null;
    return { revision, rounds: [...board.rounds, []] };
  }
  const { index, session } = change;
  if (status === "stop" || index > round.length || !session.some(e => e && e.code !== "missing")) return null;
  const old = round[index];
  const stopped = session.some(e => e?.code === "stop");
  for (const [i, row] of rows.entries()) {
    const e = session[i], previous = old?.[i];
    const full = row.valid === 5 && (!previous || previous.code === "missing");
    if (full ? e?.code !== previous?.code : !e && !stopped) return null;
  }
  const next = [...round];
  next[index] = session;
  return { revision, rounds: [...board.rounds.slice(0, -1), next] };
}
