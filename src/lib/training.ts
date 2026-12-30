import { achieved, guidedGrams, type Instrument } from "./instrument";
import type { Task } from "./practice";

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
