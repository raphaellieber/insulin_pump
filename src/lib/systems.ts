import type { PumpId } from "./pump-types";

export const OMNI_MANUAL = "https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf";
export const MINI_MANUAL =
  "https://www.medtronic-diabetes.com.au/sites/default/files/MiniMed-780G-System-User-Guide.pdf";
export const TSLIM_MANUAL =
  "https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf";
export const MOBI_MANUAL =
  "https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf";
export const OUTCOMES = "https://pubmed.ncbi.nlm.nih.gov/37948469/";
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
  regular: "טווח פעולה קבוע של 112.5 עד 160 מ״ג/ד״ל",
  modes: "שינה ופעילות גופנית",
  extended: true,
  separateCorrection: true,
  sleep: "במצב שינה הטווח הוא 112.5 עד 120 מ״ג/ד״ל. קצב האינסולין הבזאלי משתנה ואין תיקונים אוטומטיים.",
  activity: "במצב פעילות הטווח הוא 140 עד 160 מ״ג/ד״ל. עדיין ייתכנו תיקונים אוטומטיים.",
  lost: "בניתוק בין המשאבה לחיישן ייתכנו התאמות עד 20 דקות מהקריאה האחרונה. לאחר מכן, אם המתן פעיל, המשאבה פועלת לפי הקצב הבזאלי בפרופיל הפעיל. בדקו את המתן בפועל.",
  recovery: "כששוב מתקבלים נתונים מהחיישן, ההתאמה האוטומטית מתחדשת אם הבקרה והמתן פעילים. ודאו קריאה עדכנית, מצב בקרה וחידוש מתן בנפרד.",
  correction: "תיקון אוטומטי נפרד אפשרי לכל היותר פעם בשעה, למעט במצב שינה.",
  platform: "Tandem Source לשיתוף דוחות עם המרפאה. זמינות החיבור תלויה במדינה ובגרסה.",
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
    edition: "Omnipod 5 · ישראל · מדריך טכני בעברית",
    source: OMNI_MANUAL,
    chapters: "18, 22–24",
    modes: "פעילות גופנית. אפשר להגדיר יעד שונה לשעות הלילה",
    extended: false,
    separateCorrection: false,
    regular: "יעד לבחירה מ־110 עד 150 מ״ג/ד״ל, במרווחים של 10, עד שמונה פרקי זמן ביום",
    sleep: "אפשר לקבוע יעד לשעות הלילה בתוכנית היעדים. אין מצב שינה נפרד.",
    activity: "מצב פעילות מעלה את היעד ל־150 מ״ג/ד״ל ומפחית את מתן האינסולין.",
    lost: "אחרי 20 דקות בלי נתוני חיישן ב־Pod המערכת עוברת למצב אוטומטי מוגבל (Limited). הקצב לא מותאם לסוכר. המערכת משווה בין הקצב הבזאלי שלמדה לבין הקצב הידני לאותה שעה ובוחרת בנמוך מביניהם. אם הבקרה עצרה מתן לפני אובדן האות, העצירה עשויה להימשך עוד עד 40 דקות לפני מעבר לקצב הנמוך. בהשהיה ידנית צריך לחדש מתן במפורש.",
    recovery: "כשהנתונים חוזרים, המערכת יכולה לחזור להתאמה לפי הסוכר. מצב מוגבל בגלל חוסר בנתונים לא מעביר כשלעצמו למצב ידני.",
    correction: "אין מנת תיקון אוטומטית נפרדת. כדי לקבל הצעה לתיקון פותחים את המחשבון בשלט. אתם מחליטים אם לאשר.",
    platform: "Omnipod Discover לצפייה בנתונים ולשיתוף עם המרפאה לאחר קישור החשבון.",
    platformSource: "https://geffenmedical.co.il/wp-content/uploads/2026/02/Get-Started-Onboarding-Guide.pdf",
  },
  "minimed-780g": {
    name: "SmartGuard",
    edition: "MiniMed 780G · אוסטרליה · M078921C001_2 · mmol/L",
    source: MINI_MANUAL,
    chapters: "SmartGuard, Active Insulin Time, System specifications",
    modes: "יעד זמני לפעילות גופנית",
    extended: false,
    separateCorrection: true,
    regular: "יעד לבחירה של 100, 110 או 120 מ״ג/ד״ל",
    sleep: "אין מצב שינה נפרד. כל עוד SmartGuard פעיל, ההגדרות ממשיכות לחול גם בלילה.",
    activity: "ביעד זמני של 150 מ״ג/ד״ל לא ניתנות מנות תיקון אוטומטיות.",
    lost: "אם חלפו יותר מחמש דקות בלי קריאת חיישן בדקו את מצב החיישן והודעות המשאבה. כשמתחילה ספירה לקראת יציאה מ־SmartGuard ייתכן קצב בזאלי קבוע לפי ההיסטוריה למשך עד ארבע שעות. אין להמתין לסוף הספירה כדי לטפל בבעיה.",
    recovery: "בסיום הספירה ללא פתרון עוברים לידני. גם כיבוי תכונת החיישן או השהיה ידנית של ארבע שעות ומעלה מוציאים מ־SmartGuard. חזרת הקריאה לבדה אינה מוכיחה חזרה לבקרה. בדקו מתן, הודעות ו־SmartGuard Checklist, כולל בדיקת סוכר באצבע אם נדרשת. ודאו שמופיע שוב מגן SmartGuard.",
    correction: "תיקון אוטומטי אפשרי עד פעם בחמש דקות כשהאפשרות מופעלת ואין יעד זמני.",
    platform: "CareLink לדוחות ולשיתוף עם המרפאה. אפליקציית CareLink Connect מיועדת למעקב של בני המשפחה.",
    platformSource: "https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system",
  },
};
