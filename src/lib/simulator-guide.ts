import type { PumpId } from "./pump-types";

// Each key is the data-control on the simulated home screen. Choosing a
// description highlights that control without running the device action.
type Tip = [control: string, label: string, description: string];
type Guide = { url: string; region: string; tips: Tip[] };

export const simulatorGuide: Record<PumpId, Guide> = {
  "minimed-780g": {
    url: "https://eu.medtronicvirtualpump.com/fxCuA839rYX97WZH/VirtualDemoPump/MiniMed_780G_OUS/g4s/mmol_l/",
    region: "אירופה · mmol/L",
    tips: [
      ["select", "כפתור מרכזי", "לחיצה פותחת תפריט של תשעה סמלים. עברו ביניהם בחצים ולחצו שוב במרכז לבחירה."],
      ["up", "חץ למעלה", "קיצור למסך המצב (Status). שם אפשר לבדוק את הסוללה ואת היתרה במכל."],
      ["right", "חץ ימינה", "מציג את הזמן בטווח ביממה האחרונה. לחצו למטה לפירוט ושמאלה לחזרה. האחוזים מבוססים רק על הקריאות שהתקבלו."],
      ["down", "חץ למטה", "קיצור למחשבון הארוחה (Bolus). בזמן השהיה נפתח מסך ההשהיה."],
      ["graph", "כפתור היהלום", "פותח את הגרף. החצים למעלה ולמטה משנים את הטווח, וימינה ושמאלה עוברים בין קריאות."],
    ],
  },
  "tandem-tslim": {
    url: "https://www.tandemdiabetes.com/en-CA/products/software-apps/virtual-pump-demos",
    region: "אפליקציה באתר קנדה",
    tips: [
      ["status", "שורת המצב", "לחיצה על השורה העליונה פותחת את פרטי המצב של המשאבה."],
      ["span", "טווח הזמן בגרף", "כאן קובעים כמה שעות אחורה יוצגו בגרף הסוכר. לחצו על המספר שליד הגרף כדי להחליף, למשל מ־3 שעות ל־24 שעות, ולראות גם מה קרה בלילה. אחרי כיבוי והדלקה בכפתור העליון יוצגו שוב שלוש שעות."],
      ["graph", "גרף החיישן", "לחצו על הגרף ואז גררו לרוחב כדי לבדוק קריאה ואת השעה שלה."],
      ["menu", "אפשרויות", "בתפריט OPTIONS נמצאים מצבי הפעילות והשינה תחת Activity, והיומן תחת History."],
      ["bolus", "ארוחה", "במסך BOLUS אפשר להזין פחמימות לדוגמה ולסקור את הרישום בלי לחשב מינון."],
    ],
  },
  "tandem-mobi": {
    url: "https://www.tandemdiabetes.com/en-IL/products/software-apps/virtual-pump-demos/tandem-mobi-simulator",
    region: "אתר ישראל",
    tips: [
      ["graph", "לוח המחוונים", "לחצו על הגרף כדי לבדוק קריאה קודמת. גללו מתחתיו כדי לראות זמן בטווח ומתי נרשמה ארוחה."],
      ["activity", "פעולות", "ב־Actions נמצאים המתגים לפעילות ולשינה. שינוי המצב מופיע גם מעל הגרף בלוח המחוונים."],
      ["notifications", "התראות", "המספר על Notifications מציין כמה התראות מחכות לקריאה. אפשר להחליק שמאלה על התראה בודדת."],
      ["status", "הגדרות", "כדי למצוא את היומן, פתחו את Settings, בחרו App ואז History."],
      ["bolus", "ארוחה", "במסך Bolus בוחרים Carbs ומזינים פחמימות לדוגמה. רק אז אפשר לעבור לסקירה עם Next."],
    ],
  },
  "omnipod-5": {
    url: "https://www.omnipod.com/en-gb/is-omnipod-right-for-me/omnipod-5-simulator-app",
    region: "אפליקציה באתר בריטניה",
    tips: [
      ["pod", "מידע על ה־Pod", "בלשונית הזו רואים מתי יפוג התוקף וכמה אינסולין נשאר ב־Pod. לחצו על הצגת פרטי ה־Pod כדי לראות גם את התזכורת."],
      ["basal", "אינסולין ופעילות", "בזמן פעילות הלשונית מציגה את הזמן שנותר. בשגרה אפשר להגיע מכאן לאירועים האחרונים."],
      ["last", "ארוחה אחרונה", "השעה כאן מתייחסת לרישום ארוחה בתרגול. לחיצה פותחת את יומן האירועים."],
      ["graph", "תרשים החיישן", "פתחו את התרשים ובחרו כמה שעות להציג. גררו על הגרף כדי לבדוק קריאה קודמת."],
      ["bolus", "מחשבון הארוחה", "הכפתור הסגול עם הבקבוקון פותח את מחשבון הארוחה בשלט. בתרגול מזינים נתונים בדויים בלבד."],
    ],
  },
};
