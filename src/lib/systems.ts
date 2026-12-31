import type { PumpId } from "./pump-types";

export const OMNI_MANUAL = "https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf";
export const MINI_IL_LIBRARY = "https://manuals.medtronic.com/manuals/he/home/hcp?country=IL&lang=he";
export const MINI_MANUAL = "https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf";
export const MINI_GUARDIAN_IL = "https://www.medtronic.com/content/dam/emanuals/diabetes/M060263C019DOC1_A_FINAL_WEB.pdf";
export const MINI_SENSOR_IL = "https://www.medtronic.com/content/dam/emanuals/diabetes/M056003C002DOC1_A_FINAL_WEB.pdf";
export const MINI_QUICK = "https://www.medtronic.com/content/dam/emanuals/diabetes/M028797C013DOC1_A_FINAL_WEB.pdf";
export const MINI_EXTENDED = "https://www.medtronic.com/content/dam/emanuals/diabetes/M028796C014DOC1_A_FINAL_WEB.pdf";
export const MINI_MOBILE = "https://www.medtronic.com/content/dam/emanuals/diabetes/M059372C015DOC1_A_FINAL_WEB.pdf";
export const TSLIM_MANUAL =
  "https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf";
export const MOBI_MANUAL =
  "https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf";

/** Menu languages of the t:slim X2 pump (user guide 7.10.4, p. 449) and of its phone app. English first. */
export const TSLIM_LANGUAGES = "אנגלית, איטלקית, גרמנית, דנית, הולנדית, נורווגית, ספרדית, פורטוגזית, פינית, צ׳כית, צרפתית ושוודית";
export const G7_WATER = "https://www.dexcom.com/faqs/can-i-get-dexcom-g7-wet";
export const TANDEM_CORRECTION = "https://www.tandemdiabetes.com/products/automated-insulin-delivery/control-iq";

type System = {
  name: string;
  edition: string;
  source: string;
  chapters: string;
  modes: string;
  extended: boolean;
  separateCorrection: boolean;
  platform: string;
  platformSource: string;
  regular: string;
  sleep: string;
  activity: string;
  lost: string;
  recovery: string;
  correction: string;
};
const tandem = {
  name: "Control-IQ+",
  regular: "במצב רגיל, טווח יעד סוכר קבוע של 112.5 עד 160 מ״ג/ד״ל",
  modes: "שינה ופעילות גופנית",
  extended: true,
  separateCorrection: true,
  sleep: "במצב שינה הטווח נמוך יותר: 112.5 עד 120 מ״ג/ד״ל. המשאבה ממשיכה להתאים את קצב האינסולין הבזאלי, אבל אין תיקונים אוטומטיים.",
  activity: "במצב פעילות הטווח הוא 140 עד 160 מ״ג/ד״ל. עדיין ייתכנו תיקונים אוטומטיים.",
  lost: "אם אין נתונים מהחיישן במשך 20 דקות, המשאבה יוצאת מהמצב האוטומטי ועוברת לקצב הבזאלי של המצב הידני, לפי הפרופיל הפעיל.",
  recovery: "כששוב מתקבלים נתונים מהחיישן, ההתאמה האוטומטית מתחדשת אם הבקרה והמתן פעילים. ודאו קריאה עדכנית, מצב בקרה וחידוש מתן בנפרד.",
  correction: "תיקון אוטומטי נפרד אפשרי לכל היותר פעם בשעה, למעט במצב שינה.",
  platform: "Tandem Source לשיתוף דוחות עם המרפאה.",
  platformSource:
    "https://www.tandemdiabetes.com/support-center/software-and-apps/tandem-source/article/share-tandem-source-reports-with-hcp",
};
export const systems: Record<PumpId, System> = {
  "tandem-tslim": {
    ...tandem,
    edition: "t:slim X2 · 7.10.4 · AW-1020200",
    source: TSLIM_MANUAL,
    chapters: "109–110, 138–139, 325–335, 350, 444–451",
  },
  "tandem-mobi": {
    ...tandem,
    edition: "Mobi · 7.9 · AW-1016151",
    source: MOBI_MANUAL,
    chapters: "52–53, 109, 138–139, 202, 287–297, 378–383",
  },
  "omnipod-5": {
    name: "SmartAdjust",
    edition: "Omnipod 5 · ישראל · PT-003176-AW Rev. 01 · 30.04.2026",
    source: OMNI_MANUAL,
    chapters: "עמ׳ 8–9, 88–103, 209–210, 222, 256, 346–368, 426",
    modes: "פעילות גופנית. אפשר להגדיר יעד שונה לשעות הלילה",
    extended: false,
    separateCorrection: false,
    regular: "יעד לבחירה מ־110 עד 150 מ״ג/ד״ל, במרווחים של 10, עד שמונה פרקי זמן ביום",
    sleep: "אפשר לקבוע יעד לשעות הלילה בתוכנית היעדים. אין מצב שינה נפרד.",
    activity: "מצב פעילות מגדיר יעד של 150 מ״ג/ד״ל ומפחית מתן למשך שעה עד 24 שעות במרווחי שעה. יעד מחשבון הבולוס נשאר כפי שהוגדר. השבתת ה־Pod מסיימת את הפעילות. בדקו את המצב מחדש ב־Pod הבא.",
    lost: "אחרי 20 דקות בלי נתוני חיישן ב־Pod המערכת עוברת למצב אוטומטי מוגבל (Limited). הקצב לא מותאם לסוכר. המערכת משווה בין הקצב הבזאלי שלמדה לבין הקצב הידני לאותה שעה ובוחרת בנמוך מביניהם. אם הבקרה עצרה מתן לפני אובדן האות, העצירה עשויה להימשך עד 40 דקות נוספות, עד שעה בסך הכול. אם הפער נמשך יותר משעה במצב אוטומטי, מופיעה התראה על נתוני חיישן חסרים. עם Libre 2 Plus תיתכן גם התראה נפרדת אחרי 20 דקות, אם היא מופעלת. בהשהיה ידנית נדרש חידוש מפורש.",
    recovery: "באובדן אות בלבד המערכת נשארת במצב מוגבל עד לחזרת קריאות או סיום האתחול. התראת ״הגבלת הזלפה אוטומטית״ היא אירוע אחר. אמתו סוכר בגלוקומטר וטפלו בירידה לפי התוכנית. בערך גבוה בדקו גם את אתר ה־Pod וקטונים. אשרו לפי ההודעה ועברו לידני לחמש דקות לפחות. חזרה לאוטומטי אפשרית רק אחרי אימות דיוק החיישן ובירור הסיבה.",
    correction: "אין מנת תיקון אוטומטית נפרדת. כדי לקבל הצעה לתיקון פותחים את המחשבון בשלט. אתם מחליטים אם לאשר.",
    platform: "Omnipod Discover לצפייה בנתונים ולשיתוף עם המרפאה לאחר קישור החשבון.",
    platformSource: "https://geffenmedical.co.il/wp-content/uploads/2026/02/Get-Started-Onboarding-Guide.pdf",
  },
  "minimed-780g": {
    name: "SmartGuard",
    edition: "MiniMed 780G · ישראל · Simplera Sync · M060261C008_1",
    source: MINI_MANUAL,
    chapters: "MMT-1896WWA · 01.07.2025 · עמ׳ 24–41, 86, 160–179, 220, 283",
    modes: "יעד זמני לפעילות גופנית",
    extended: false,
    separateCorrection: true,
    regular: "יעד לבחירה של 100, 110 או 120 מ״ג/ד״ל",
    sleep: "אין מצב שינה נפרד. כל עוד SmartGuard פעיל, ההגדרות ממשיכות לחול גם בלילה.",
    activity: "בזמן יעד זמני של 150 מ״ג/ד״ל אין תיקונים אוטומטיים. משך היעד הוא חצי שעה עד 24 שעות במרווחים של חצי שעה.",
    lost: "אם חלפו יותר מחמש דקות בלי קריאת חיישן בדקו את מצב החיישן והודעות המשאבה. קרבו את המשאבה לחיישן. לפי רשימת התיוג, אחרי 30 דקות ללא תקשורת תופיע התראת אובדן אות. כשמתחילה ספירה לקראת יציאה מ־SmartGuard המשאבה עוברת ל״בזאלי בטוח״ (Safe Basal): קצב בזאלי קבוע, במשך 4 שעות לכל היותר. אין להמתין לסוף הספירה כדי לטפל בבעיה.",
    recovery: "בסיום הספירה ללא פתרון עוברים לידני. גם כיבוי תכונת החיישן או השהיה ידנית של ארבע שעות ומעלה מוציאים מ־SmartGuard. חזרת הקריאה לבדה אינה מוכיחה חזרה לבקרה. בדקו מיד שמתבצע מתן לפי תוכנית הבסיס הידנית. לחזרה נדרשים חיישן פעיל, קריאת דם חדשה ועמידה בכל דרישות רשימת התיוג של SmartGuard, כולל סיום האתחול והיעדר בולוס או בסיס זמני פעיל. ודאו שמופיע שוב מגן SmartGuard.",
    correction: "תיקון אוטומטי אפשרי עד פעם בחמש דקות כשהאפשרות מופעלת ואין יעד זמני.",
    platform: "CareLink לדוחות ולשיתוף עם המרפאה. אפליקציית CareLink Connect מיועדת למעקב של בני המשפחה.",
    platformSource: "https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system",
  },
};
