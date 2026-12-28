import { meter, setSignal, type Instrument } from "./instrument";
import { advance, logMeal, record, startScene, withPatient } from "./simulation";

export const cases = {
  meal: ["ארוחה בהפסקה", "חזרתם לשולחן אחרי שיחת טלפון. לא ברור אם הארוחה כבר נרשמה. מה תעשו?"],
  signal: ["פער בגרף", "המספר האחרון נראה רגיל, אבל עבר זמן מאז העדכון האחרון. מה מצב החיישן עכשיו?"],
  pause: ["אחרי המקלחת", "חזרתם לשגרה והשעון מתקדם. האם גם המשאבה חזרה לפעול?"],
  low: ["בזמן הליכה", "במהלך הליכה מופיעה התראה. בדקו מה קרה לערכים לאורך הזמן."],
  supply: ["יציאה מהבית", "אתם יוצאים ליום ארוך. מה מצב המלאי במכשיר?"],
} as const;
export type CaseId = keyof typeof cases;
export function beginCase(previous: Instrument, id: CaseId | null) {
  let s = withPatient({ ...meter(previous.id, true), speed: previous.speed }, previous.traits);
  switch (id) {
    case "meal":
      s = advance(logMeal({ ...s, digits: "36" }), 2);
      s.digits = "";
      break;
    case "signal":
      s = advance(setSignal(s, "missing"), 5);
      break;
    case "pause":
      s = record({ ...s, suspended: true, manual: s.id === "omnipod-5", remindAt: s.minute + 15 }, "השהיה בדוגמה");
      break;
    case "low":
      s = advance(startScene(s, "low"), 3);
      break;
    case "supply":
      s = record({ ...s, supply: 8 }, "יתרה נמוכה בדוגמה", true);
      break;
  }
  return { ...s, challenge: id, startedAt: s.minute };
}

export function reviewCase(s: Instrument) {
  switch (s.challenge) {
    case "meal":
      if (s.mealTimes.length > 1)
        return "נרשמו שתי ארוחות עבור אותה ארוחה. ביומן כבר היה רישום קודם. רישום ארוחה לבדו אינו מעיד על בולוס.";
      return s.checkedHistory
        ? "בדקתם את ההיסטוריה. הארוחה נרשמה פעם אחת בלבד."
        : "הארוחה כבר הופיעה ביומן. בהדגמה לא פתחתם את ההיסטוריה במכשיר כדי לוודא זאת.";
    case "signal":
      return s.signal === "missing"
        ? "הנתונים עדיין חסרים. אישור ההתראה אינו מחדש את הקשר והערך האחרון שייך לעבר."
        : "נתוני החיישן חזרו. הפער בגרף נשאר כי אין קריאות מאותה תקופה.";
    case "pause":
      return s.suspended
        ? "ההשהיה עדיין פעילה למרות שהשעון והגרף התקדמו. התזכורת לבדה אינה מסיימת אותה."
        : s.manual
          ? "ההשהיה הסתיימה. המשאבה נמצאת במצב ידני בדוגמה."
          : "ההשהיה הסתיימה. אפשר לראות ביומן מתי התחדשה הפעילות.";
    case "low":
      return (
        (s.checkedGraph ? "פתחתם את הגרף במכשיר. " : "הגרף במכשיר לא נפתח. ") +
        "בתחילת התרחיש הערכים ירדו ברצף. אישור ההתראה משנה את רשימת ההתראות בלבד."
      );
    case "supply":
      return s.supply <= 8
        ? "המלאי עדיין נמוך. אישור ההתראה לא משנה את הכמות המוצגת."
        : "החלפתם את המלאי בהדגמה. בדקו את היתרה המעודכנת ואת הרישום ביומן.";
  }
}
