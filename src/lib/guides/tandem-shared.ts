import type { Topic } from "../guide-types";

export const TANDEM_IL = "https://tandemisrael.co.il/";
export const TANDEM_FAQ = "https://tandemisrael.co.il/faq/";
export const DEXCOM = "https://www.dexcom.com/he-il/compare-cgm-systems";
export const CAREGIVER = "https://www.tandemdiabetes.com/support-center/software-and-apps/tconnect-mobile-app/article/caregiver-access-bolus-delivery-via-mobile-app";
export const MACCABI = "https://www.maccabi4u.co.il/eligibilites/3286/";

/** Both Tandem pumps run Control-IQ+, so these topics are the same word for word. */
export const auto = (guide: string): Topic => ({
  short: "מתאימה את האינסולין כל 5 דקות, ונותנת תיקון לכל היותר פעם בשעה.",
  more: [
    "המערכת צופה חצי שעה קדימה. היא מפחיתה או עוצרת אינסולין כשהסוכר צפוי לרדת, ומוסיפה כשהוא צפוי לעלות.",
    "טווח היעד קבוע ואי אפשר לשנות אותו. במצב שינה הטווח צר יותר ואין תיקונים אוטומטיים, ובמצב פעילות הוא גבוה יותר.",
    "אם אין נתונים מהחיישן במשך 20 דקות, המשאבה חוזרת לקצב הקבוע שהוגדר לכם. כשהנתונים חוזרים, המצב האוטומטי חוזר לבד.",
    "גם במצב האוטומטי צריך להזין פחמימות בכל ארוחה.",
  ],
  sources: [guide],
});

export const intimacy = (guide: string): Topic => ({
  short: "אפשר להישאר מחוברים או לנתק לזמן קצר.",
  more: ["זו בחירה שלכם. אם ניתקתם, חשוב לזכור לחבר בחזרה: כל עוד אתם מנותקים, הגוף לא מקבל אינסולין."],
  sources: [guide],
});
