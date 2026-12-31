import { systems } from "../systems";
import type { Topic } from "../guide-types";

export const TANDEM_IL = "https://tandemisrael.co.il/";
export const TANDEM_FAQ = "https://tandemisrael.co.il/faq/";
export const DEXCOM = "https://www.dexcom.com/he-il/compare-cgm-systems";
export const CAREGIVER = "https://www.tandemdiabetes.com/support-center/software-and-apps/tconnect-mobile-app/article/caregiver-access-bolus-delivery-via-mobile-app";
export const MACCABI = "https://www.maccabi4u.co.il/eligibilites/3286/";

/** Both Tandem pumps run Control-IQ+, so these topics are the same word for word. */
export const auto = (guide: string): Topic => ({
  short: "מתאימה את קצב האינסולין הבזאלי כל חמש דקות, ובמידת הצורך מוסיפה גם תיקון אוטומטי, לכל היותר פעם בשעה.",
  more: [
    "במצב האוטומטי המערכת צופה חצי שעה קדימה. היא מפחיתה או עוצרת אינסולין כשהסוכר צפוי לרדת, ומוסיפה כשהוא צפוי לעלות.",
    systems["tandem-tslim"].regular+". "+systems["tandem-tslim"].sleep,
    systems["tandem-tslim"].lost+" כשהנתונים חוזרים, גם המצב האוטומטי חוזר, אלא אם כיביתם אותו או עצרתם את מתן האינסולין.",
    "בכל המצבים חשוב להזין את כמות הפחמימות בכל ארוחה.",
  ],
  sources: [guide],
});
