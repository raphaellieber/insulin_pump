import { systems,TSLIM_MANUAL,MOBI_MANUAL } from "./systems";
import type { Pump, PumpId } from "./pump-types";

/**
 * The four hybrid systems compared on the site. Every fact names its source; research/pump-facts.json
 * holds the full notes. `verify` is shown to readers until the clinical team confirms the fact.
 */
export const REVIEWED = "27.12.2026";

const MACCABI = "https://www.maccabi4u.co.il/eligibilites/3286/";
const MEDTRONIC_IL = "https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system";
const MEDTRONIC_GUIDE = "https://www.medtronic-diabetes.com.au/sites/default/files/MiniMed-780G-System-User-Guide.pdf";
const TSLIM_GUIDE = TSLIM_MANUAL;
const TANDEM_IL = "https://tandemisrael.co.il/";
const MOBI_GUIDE = MOBI_MANUAL;
const OMNIPOD_US = "https://www.omnipod.com/sites/default/files/omnipod-5_important-safety-information-guide_us-english.pdf";
const OMNIPOD_IL = "https://www.omnipod.com/he-il";
const GEFFEN_SMART = "https://geffenmedical.co.il/omnipod5/faq-smartadjust-technology/";
const GEFFEN = "https://geffenmedical.co.il/omnipod";
const GEFFEN_CONTROLLER = "https://geffenmedical.co.il/omnipod5/controller/";
const GEFFEN_SAFETY = "https://geffenmedical.co.il/omnipod5/omnipod5-safety/";

// \u2066 and \u2069 keep "width × height × depth" in that order inside right-to-left text.
function systemFacts(id:PumpId) {
  const s=systems[id];
  return {
    automation:{text:s.name+" מתאימה את קצב האינסולין הבזאלי כל חמש דקות. "+s.regular+". "+s.correction,source:s.source},
    modes:{text:s.modes+". "+s.activity+" "+s.sleep,source:s.source},
    extended:{text:s.extended?"אפשר לפרוס את מנת האינסולין לאורך 15 דקות עד 8 שעות גם במצב אוטומטי, בגרסה שבדקנו.":"לא זמין במצב אוטומטי. אפשר במצב ידני.",source:s.source},
    data:{text:s.platform,source:s.platformSource},
  };
}

export const PUMPS: Pump[] = [
  {
    id: "omnipod-5", name: "Omnipod 5", short: "Omnipod 5",
    supplier: { name: "גפן מדיקל", phone: "03-6900300" },
    tagline: "מודבקת ישירות על העור, בלי צינורית. מפעילים אותה בשלט נפרד.",
    tubeless: true, detachable: false, reservoirUnits: 200, wearDays: 3,
    sensors: ["dexcom", "libre"],
    bolusFrom: { iphone: false, android: false, pump: false, controller: true }, needsPhone: null,
    power: "disposable", swim: "yes", pregnancyLabel: "warned", minAge: 2, dose: { min: 5, max: null }, minWeightKg: null,
    mm: { w: 39, h: 52, d: 14.5 },
    facts: {
      sensor: { text: "Dexcom G7 לעד 10 ימים או Libre 2 Plus לעד 15 ימים", source: MACCABI },
      size: { text: "\u206639 × 52 × 14.5\u2069 מ״מ, 26 גרם בלי אינסולין", source: OMNIPOD_US },
      reservoir: { text: "עד 200 יחידות. בכל מילוי צריך להכניס לפחות 85 יחידות", source: GEFFEN_SAFETY },
      tubing: { text: "בלי צינורית. מודבקת על העור, ומחליפים את כולה אחרי 3 ימים לכל היותר", source: GEFFEN },
      control: { text: "בשלט נפרד (בקר) שמקבלים עם המשאבה. בישראל עדיין אי אפשר להפעיל אותה מהטלפון. עם Dexcom G7 צריך גם טלפון מתאים, בשביל החיישן", source: GEFFEN_CONTROLLER },
      ...systemFacts("omnipod-5"),
      water: { text: "ה־Pod עמיד עד עומק של 7.6 מטרים למשך שעה. השלט נשאר מחוץ למים", source: OMNIPOD_IL },
      power: { text: "את המשאבה לא צריך להטעין, רק את השלט", source: OMNIPOD_US },
      age: { text: "מגיל שנתיים", source: MACCABI },
      pregnancy: { text: "אין להשתמש במצב האוטומטי בהיריון", source: GEFFEN_SAFETY },
    },
  },
  {
    id: "tandem-tslim", name: "Tandem t:slim X2 עם Control-IQ+", short: "Tandem t:slim",
    supplier: { name: "פאדאגיס", phone: "03-5773800" },
    tagline: "משאבה דקה עם מסך מגע. אפשר להפעיל אותה גם מהטלפון.",
    tubeless: false, detachable: true, reservoirUnits: 300, wearDays: 3,
    sensors: ["dexcom"],
    bolusFrom: { iphone: true, android: true, pump: true, controller: false }, needsPhone: null,
    power: "charge", swim: "no", pregnancyLabel: "covered", pregnancyNote: "רק עם חיישן שמתאים לשימוש בהיריון.", minAge: 2, dose: { min: 5, max: 200 }, minWeightKg: 9,
    mm: { w: 79.5, h: 50.8, d: 15.2 },
    facts: {
      sensor: { text: "Dexcom G7 לעד 10 ימים", source: MACCABI },
      size: { text: "\u206679.5 × 50.8 × 15.2\u2069 מ״מ, 112 גרם", source: TSLIM_GUIDE },
      reservoir: { text: "עד 300 יחידות", source: TSLIM_GUIDE },
      tubing: { text: "עם צינורית. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל יומיים או שלושה, לפי סוג האינסולין", source: TSLIM_GUIDE },
      control: { text: "במסך המגע של המשאבה, או מהטלפון (אייפון או אנדרואיד)", source: TANDEM_IL, verify: "צריך לוודא שדגם הטלפון נתמך" },
      ...systemFacts("tandem-tslim"),
      water: { text: "מנתקים לפני שחייה. עמידות בטבילה מקרית עד 0.91 מטר למשך עד 30 דקות (IP27)", source: TSLIM_GUIDE },
      power: { text: "סוללה נטענת, בכבל. אפשר להטעין מעט בכל יום, כ־10 עד 15 דקות", source: TSLIM_GUIDE },
      age: { text: "מגיל שנתיים", source: MACCABI },
      pregnancy: { text: "המדריך לישראל כולל גם שימוש בהיריון עם סוכרת סוג 1, בתנאי שהחיישן מתאים לשימוש בהיריון", source: TSLIM_GUIDE, verify: "צריך לאשר את גרסת התוכנה ואת החיישן" },
    },
  },
  {
    id: "tandem-mobi", name: "Tandem Mobi עם Control-IQ+", short: "Tandem Mobi",
    supplier: { name: "פאדאגיס", phone: "03-5773800" },
    tagline: "משאבה קטנה מאוד, עם צינורית ובלי מסך. מפעילים אותה מאייפון.",
    tubeless: false, detachable: true, reservoirUnits: 200, wearDays: 3,
    sensors: ["dexcom"],
    bolusFrom: { iphone: true, android: false, pump: false, controller: false }, needsPhone: "iphone",
    power: "charge", swim: "no", pregnancyLabel: "not-evaluated", minAge: 2, dose: { min: 5, max: 200 }, minWeightKg: 9,
    mm: { w: 51.3, h: 37.3, d: 14.2 },
    facts: {
      sensor: { text: "Dexcom G7 לעד 10 ימים", source: MACCABI },
      size: { text: "\u206651.3 × 37.3 × 14.2\u2069 מ״מ, 30 גרם כשהיא מלאה", source: MOBI_GUIDE },
      reservoir: { text: "עד 200 יחידות", source: MOBI_GUIDE },
      tubing: { text: "עם צינורית קצרה או ארוכה. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל יומיים או שלושה", source: MOBI_GUIDE },
      control: { text: "מאייפון בלבד. על המשאבה אין מסך, רק כפתור. אם הגדרתם מראש, אפשר לתת בו מנה מהירה גם בלי הטלפון", source: MOBI_GUIDE },
      ...systemFacts("tandem-mobi"),
      water: { text: "מנתקים לפני שחייה. משאבה חדשה עם מיכל מותקן עמידה עד 2.4 מטרים למשך עד שעתיים (IP28)", source: MOBI_GUIDE },
      power: { text: "טעינה אלחוטית. אפשר להטעין מעט בכל יום, כ־10 עד 15 דקות", source: MOBI_GUIDE },
      age: { text: "מגיל שנתיים", source: MACCABI },
      pregnancy: { text: "המערכת לא נבדקה בנשים בהיריון", source: MOBI_GUIDE, verify: "צריך לבדוק אם יש מדריך חדש יותר" },
    },
  },
  {
    id: "minimed-780g", name: "MiniMed 780G", short: "MiniMed 780G",
    supplier: { name: "מינימד", phone: "1-800-611888" },
    tagline: "משאבה עם מסך וכפתורים, שעובדת על סוללה רגילה.",
    tubeless: false, detachable: true, reservoirUnits: 300, wearDays: 3,
    sensors: ["medtronic"],
    bolusFrom: { iphone: false, android: false, pump: true, controller: false }, needsPhone: null,
    power: "battery", swim: "no", pregnancyLabel: "covered", pregnancyNote: "יש לאשר את ההתוויה המדויקת.", minAge: 2, dose: { min: 6, max: 250 }, minWeightKg: null,
    mm: { w: 58, h: 102, d: 28 },
    facts: {
      sensor: { text: "Simplera Sync לעד 7 ימים", source: MACCABI },
      size: { text: "עד \u206658 × 102 × 28\u2069 מ״מ, פחות מ־117 גרם בלי סוללה ואינסולין", source: MEDTRONIC_GUIDE },
      reservoir: { text: "עד 300 יחידות", source: MEDTRONIC_GUIDE },
      tubing: { text: "עם צינורית. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל יומיים או שלושה, ויש סט שמחזיק עד 7 ימים", source: MEDTRONIC_IL },
      control: { text: "במסך ובכפתורים של המשאבה. באפליקציה אפשר לראות נתונים, אבל אי אפשר לתת אינסולין", source: MEDTRONIC_GUIDE },
      ...systemFacts("minimed-780g"),
      water: { text: "מומלץ לנתק לפני שחייה או רחצה גם אם המשאבה עמידה במים. עמידות המשאבה עלולה להיפגע עם הזמן", source: MEDTRONIC_IL },
      power: { text: "סוללת AA אחת. כשהיא נגמרת, מחליפים אותה", source: MEDTRONIC_IL },
      age: { text: "מגיל שנתיים", source: MACCABI },
      pregnancy: { text: "לפי המידע לישראל המערכת מתאימה גם לנשים בהיריון", source: MEDTRONIC_IL, verify: "צריך לאשר את ההתוויה המדויקת" },
    },
  },
];

/** Sensors Maccabi supplies with each pump. A maker may support others that Maccabi does not list. */
export const SENSOR_PAIRING: Record<PumpId, string[]> = {
  "omnipod-5": ["Dexcom G7", "Libre 2 Plus"],
  "tandem-tslim": ["Dexcom G7"],
  "tandem-mobi": ["Dexcom G7"],
  "minimed-780g": ["Simplera Sync"],
};

export const findPump = (id: string | null | undefined) => PUMPS.find((p) => p.id === id);
