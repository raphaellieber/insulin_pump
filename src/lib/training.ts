import { achieved, guidedGrams, type Instrument } from "./instrument";
import { tasks, type Task } from "./practice";

export const curriculum = Object.keys(tasks) as Task[];

export function nextLesson(done: Task[], task: Task) {
  const pos = curriculum.indexOf(task);
  return [...curriculum.slice(pos + 1), ...curriculum.slice(0, pos)].find((t) => !done.includes(t));
}

// Patient progress describes the skill being practiced, not a count of key presses.
export function trainingStage(s: Instrument, task: Task) {
  const mini = s.id === "minimed-780g";
  const { screen, panel } = s;
  if (task === "meal") {
    const index =
      screen === "review" || (s.digits === guidedGrams(s) && screen === "bolus") ? 2 : screen === "carbs" || screen === "bolus" ? 1 : 0;
    return { index, labels: ["מציאת המחשבון", "הזנת פחמימות", "בדיקת הסיכום"] };
  }
  if (task === "auto")
    return {
      index: s.signal === "missing" ? 2 : screen === "graph" ? 1 : 0,
      labels: ["קריאת הגרף", "זיהוי הפסקה", "חזרת הקריאות"],
    };
  if (task === "sleep" && (mini || s.id === "omnipod-5"))
    return {
      index: screen === "menu" || achieved(s, task) ? 1 : 0,
      labels: ["זיהוי המצב", mini ? "בדיקת SmartGuard" : "בדיקת לשונית האינסולין"],
    };
  return {
    index:
      ["exercise", "sleep", "activity"].includes(screen) ||
      (screen === "panel" && ["guard", "actions", "activityConfirm"].includes(panel))
        ? 1
        : 0,
    labels: ["מציאת התפריט", task === "sport" ? "בדיקת מצב הפעילות" : "בדיקת מצב השינה"],
  };
}

export const reflection: Record<Task, [string, string]> = {
  meal: ["מה בדקנו לפני הסיום?", "שהכמות בסיכום תואמת לדוגמה. ביומן נשמר רישום ארוחה בלבד."],
  auto: ["למה עדיין רואים פער בגרף?", "הקריאה החדשה מתארת את הרגע הנוכחי. היא לא משלימה את הזמן שבו לא התקבלו נתונים."],
  sport: ["איך נזהה שהמצב השתנה?", "חפשו את שם המצב החדש ואת הזמן שנותר אם הופעל טיימר. אפשר לחזור ולבדוק גם ביומן."],
  sleep: ["מה נבדוק במסך לפני השינה?", "את שם המצב הפעיל ואת זמינות החיישן. המסך והאפשרות לבחור מצב שינה שונים בין הדגמים."],
  water: ["מה צריך לזהות בדגם הזה?", "איפה נמצאים המשאבה, החיישן והשלט, ומה מגבלות המים של כל אחד מהם."],
  power: ["איזה חלק צריך חשמל?", "חשבו גם על המכשיר שממנו שולטים במשאבה וגם על החלק שנישא על הגוף."],
  wear: ["מה חשוב לנסות ביום רגיל?", "איך מגיעים לכפתורים, איפה נושאים את השלט ואיך מרגישים בתנועה."],
  change: ["מה נבדוק אחרי ההדגמה?", "אילו חלקים מתחלפים בדגם הזה ואיפה רואים את מצב המלאי."],
};
