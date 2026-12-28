import { systems,TSLIM_MANUAL,MOBI_MANUAL,MINI_MANUAL,MINI_SENSOR_IL,OMNI_MANUAL } from "./systems";
import type { Pump, PumpId } from "./pump-types";

/**
 * The four hybrid systems compared on the site. Every fact names its source; research/pump-facts.json
 * holds the full notes. `verify` is shown to readers until the clinical team confirms the fact.
 */
export const REVIEWED = "28.12.2026";

const MACCABI = "https://www.maccabi4u.co.il/eligibilites/3286/";
const MEDTRONIC_IL = "https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system";
const MEDTRONIC_GUIDE = MINI_MANUAL;
const TSLIM_GUIDE = TSLIM_MANUAL;
export const sensorWearSources: Record<PumpId, [string, string][]> = {
  "omnipod-5": [["Dexcom G7", "https://www.dexcom.com/he-il/compare-cgm-systems"], ["Libre 2 Plus","https://geffenmedical.co.il/freestyle-libre/freestyle-libre-faq/"]],
  "tandem-mobi": [["Dexcom G7", "https://www.dexcom.com/he-il/compare-cgm-systems"]],
  "tandem-tslim": [["Dexcom G7", "https://www.dexcom.com/he-il/compare-cgm-systems"]],
  "minimed-780g": [["Simplera Sync", MINI_SENSOR_IL + "#page=145"]],
};
const MOBI_GUIDE = MOBI_MANUAL;
const GEFFEN_CONTROLLER = "https://geffenmedical.co.il/omnipod5/controller/";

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
      size: { text: "\u206639 × 52 × 14.5\u2069 מ״מ, 26 גרם בלי אינסולין", source: OMNI_MANUAL + "#page=436" },
      reservoir: { text: "עד 200 יחידות. בכל מילוי צריך להכניס לפחות 85 יחידות", source: OMNI_MANUAL },
      tubing: { text: "בלי צינורית. מודבקת על העור, ומחליפים אותה תוך 48 עד 72 שעות או קודם לפי הצורך", source: OMNI_MANUAL },
      control: { text: "בשלט נפרד (בקר) שמקבלים עם המשאבה. בישראל עדיין אי אפשר להפעיל אותה מהטלפון. עם Dexcom G7 צריך גם טלפון מתאים, בשביל החיישן", source: GEFFEN_CONTROLLER },
      ...systemFacts("omnipod-5"),
      water: { text: "ה־Pod עמיד עד עומק של 7.6 מטרים למשך שעה. השלט נשאר מחוץ למים", source: OMNI_MANUAL + "#page=436" },
      power: { text: "את המשאבה לא צריך להטעין, רק את השלט", source: OMNI_MANUAL + "#page=438" },
      age: { text: "מגיל שנתיים", source: MACCABI },
      pregnancy: { text: "אין להשתמש במצב האוטומטי בהיריון", source: OMNI_MANUAL + "#page=352" },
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
      size: { text: "\u206679.5 × 50.8 × 15.2\u2069 מ״מ, 112 גרם עם מיכל מלא", source: TSLIM_GUIDE + "#page=444" },
      reservoir: { text: "עד 300 יחידות", source: TSLIM_GUIDE },
      tubing: { text: "עם צינורית. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל יומיים או שלושה, לפי סוג האינסולין", source: TSLIM_GUIDE },
      control: { text: "השליטה המלאה היא במסך המגע של המשאבה. באייפון או באנדרואיד תואמים אפשר לצפות בנתונים ולתת בולוס רגיל דרך האפליקציה", source: TSLIM_GUIDE + "#page=143", verify: "צריך לוודא שדגם הטלפון נתמך" },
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
      pregnancy: { text: "טכנולוגיית Control-IQ+ בגרסה זו לא נבדקה בנשים בהיריון", source: MOBI_GUIDE, verify: "צריך לבדוק אם יש מדריך חדש יותר" },
    },
  },
  {
    id: "minimed-780g", name: "MiniMed 780G", short: "MiniMed 780G",
    supplier: { name: "מינימד", phone: "1-800-611888" },
    tagline: "משאבה עם מסך וכפתורים, שעובדת על סוללה רגילה.",
    tubeless: false, detachable: true, reservoirUnits: 300, wearDays: 3,
    sensors: ["medtronic"],
    bolusFrom: { iphone: false, android: false, pump: true, controller: false }, needsPhone: null,
    power: "battery", swim: "no", pregnancyLabel: "sensor-warning", minAge: 2, dose: { min: 6, max: 250 }, minWeightKg: null,
    mm: { w: 58, h: 102, d: 28 },
    facts: {
      sensor: { text: "Simplera Sync לעד 7 ימים", source: MACCABI },
      size: { text: "עד \u206658 × 102 × 28\u2069 מ״מ, פחות מ־117 גרם ללא סוללה וציוד מתכלה", source: MEDTRONIC_GUIDE + "#page=37" },
      reservoir: { text: "עד 300 יחידות", source: MEDTRONIC_GUIDE },
      tubing: { text: "עם צינורית. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל יומיים או שלושה, ויש סט שמחזיק עד 7 ימים", source: MEDTRONIC_IL },
      control: { text: "במסך ובכפתורים של המשאבה. באפליקציה אפשר לראות נתונים, אבל אי אפשר לתת אינסולין", source: MEDTRONIC_GUIDE },
      ...systemFacts("minimed-780g"),
      water: { text: "מומלץ לנתק לפני שחייה או רחצה גם אם המשאבה עמידה במים. עמידות המשאבה עלולה להיפגע עם הזמן", source: MEDTRONIC_IL },
      power: { text: "סוללת AA אחת. כשהיא נגמרת, מחליפים אותה", source: MEDTRONIC_IL },
      age: { text: "מגיל שנתיים ולפחות 6 יחידות אינסולין ביממה", source: MINI_MANUAL + "#page=305" },
      pregnancy: { text: "לפי עלון Simplera Sync ‏M056003C002_1 אין להשתמש בחיישן בהיריון. האזהרה מתייחסת לשילוב המוצג כאן", source: MINI_SENSOR_IL + "#page=157", verify: "יש לאמת את העלון שבאריזה עם צוות סוכרת והיריון ולתכנן רצף טיפול" },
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
