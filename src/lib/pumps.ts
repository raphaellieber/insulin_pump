import { systems,TSLIM_LANGUAGES,TSLIM_MANUAL,MOBI_MANUAL,MINI_MANUAL,MINI_SENSOR_IL,OMNI_MANUAL } from "./systems";
import type { Pump, PumpId } from "./pump-types";

/**
 * The four hybrid systems compared on the site. Every fact names its source; research/pump-facts.json
 * holds the full notes. `verify` is shown to readers until the clinical team confirms the fact.
 */
export const REVIEWED = "28.12.2026";

const MACCABI = "https://www.maccabi4u.co.il/eligibilites/3286/";
const MEDTRONIC_IL = "https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system";
/** Restates the CE mark for pregnancy (July 2025) and that the FDA has not approved it. */
const MINI_CE = "https://news.minimed.com/2026-03-10-MiniMed-expands-sensor-portfolio-in-Europe-with-CE-Mark-for-MiniMed-TM-780G-system-with-the-Instinct-sensor,-made-by-Abbott";
const MEDTRONIC_GUIDE = MINI_MANUAL;
const TSLIM_GUIDE = TSLIM_MANUAL;
export const sensorWearSources: Record<PumpId, [string, string][]> = {
  "omnipod-5": [["Dexcom G7", "https://www.dexcom.com/he-il/compare-cgm-systems"], ["Libre 2 Plus","https://geffenmedical.co.il/freestyle-libre/freestyle-libre-faq/"]],
  "tandem-mobi": [["Dexcom G7", "https://www.dexcom.com/he-il/compare-cgm-systems"]],
  "tandem-tslim": [["Dexcom G7", "https://www.dexcom.com/he-il/compare-cgm-systems"]],
  "minimed-780g": [["Simplera Sync", MINI_SENSOR_IL + "#page=145"]],
};
const MOBI_GUIDE = MOBI_MANUAL;
const TSLIM_PREGNANCY = "https://www.businesswire.com/news/home/20260605572579/en/";
const GEFFEN_CONTROLLER = "https://geffenmedical.co.il/omnipod5/controller/";

// \u2066 and \u2069 keep "width × height × depth" in that order inside right-to-left text.
function systemFacts(id:PumpId) {
  const s=systems[id];
  return {
    automation:{text:s.name+" מתאימה את קצב האינסולין הבזאלי כל חמש דקות. "+s.regular+". "+s.correction+(id.startsWith("tandem-")?" בשתי המשאבות של Tandem פועל אותו אלגוריתם.":""),source:s.source},
    modes:{text:s.modes+". "+s.activity+" "+s.sleep,source:s.source},
    extended:{text:s.extended?"אפשר לפזר את מנת האינסולין לאורך 15 דקות עד 8 שעות גם במצב אוטומטי.":"לא זמין במצב אוטומטי. אפשר במצב ידני.",source:s.source},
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
      tubing: { text: "בלי צינורית. ה־Pod מודבק על העור, ומחליפים אותו כל שלושה ימים", source: OMNI_MANUAL },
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
    power: "charge", swim: "no", pregnancyLabel: "covered", minAge: 2, dose: { min: 5, max: 200 }, minWeightKg: 9,
    mm: { w: 79.5, h: 50.8, d: 15.2 },
    facts: {
      sensor: { text: "Dexcom G7 לעד 10 ימים", source: MACCABI },
      size: { text: "\u206679.5 × 50.8 × 15.2\u2069 מ״מ, 112 גרם עם מיכל מלא", source: TSLIM_GUIDE + "#page=444" },
      reservoir: { text: "עד 300 יחידות", source: TSLIM_GUIDE },
      tubing: { text: "עם צינורית. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל שלושה ימים", source: TSLIM_GUIDE },
      control: { text: "השליטה המלאה היא במסך המגע של המשאבה. באייפון או באנדרואיד תואמים אפשר לצפות בנתונים ולתת בולוס רגיל דרך האפליקציה. הממשק לא בעברית. השפות: " + TSLIM_LANGUAGES, source: TSLIM_GUIDE + "#page=143", verify: "צריך לוודא שדגם הטלפון נתמך" },
      ...systemFacts("tandem-tslim"),
      water: { text: "מנתקים לפני שחייה. עמידות בטבילה מקרית עד 0.91 מטר למשך עד 30 דקות (IP27)", source: TSLIM_GUIDE },
      power: { text: "סוללה נטענת, בכבל. מומלץ להטעין 10 עד 15 דקות בכל יום, בזמן המקלחת, וכך הסוללה נשארת מלאה", source: TSLIM_GUIDE },
      age: { text: "מגיל שנתיים", source: MACCABI },
      pregnancy: { text: "יש לה אישור CE לשימוש בהיריון, לנשים עם סוכרת מסוג 1", source: TSLIM_PREGNANCY },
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
      tubing: { text: "עם צינורית קצרה או ארוכה. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל שלושה ימים", source: MOBI_GUIDE },
      control: { text: "מאייפון בלבד. על המשאבה אין מסך, רק כפתור. אם הגדרתם מראש, אפשר לתת בו מנת אינסולין גם בלי הטלפון. הדרך הזאת פחות מומלצת, כי אין בה מחשבון", source: MOBI_GUIDE },
      ...systemFacts("tandem-mobi"),
      water: { text: "מנתקים לפני שחייה. משאבה חדשה עם מיכל מותקן עמידה עד 2.4 מטרים למשך עד שעתיים (IP28)", source: MOBI_GUIDE },
      power: { text: "טעינה אלחוטית. מומלץ להטעין 10 עד 15 דקות בכל יום, בזמן המקלחת, וכך הסוללה נשארת מלאה", source: MOBI_GUIDE },
      age: { text: "מגיל שנתיים", source: MACCABI },
      pregnancy: { text: "לא מאושרת לשימוש בהיריון. הגרסה הזאת לא נבדקה בנשים בהיריון", source: MOBI_GUIDE },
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
      tubing: { text: "עם צינורית. אפשר לנתק את המשאבה לזמן קצר. את סט העירוי מחליפים כל שלושה ימים, ויש סט שמחזיק עד 7 ימים", source: MEDTRONIC_IL },
      control: { text: "במסך ובכפתורים של המשאבה. באפליקציה אפשר לראות נתונים, אבל אי אפשר לתת אינסולין", source: MEDTRONIC_GUIDE },
      ...systemFacts("minimed-780g"),
      water: { text: "מומלץ לנתק לפני שחייה או רחצה. משאבה חדשה עמידה במים עד עומק של 2.4 מטרים, במשך חצי שעה לכל היותר. העמידות עלולה להיפגע עם הזמן", source: MEDTRONIC_IL },
      power: { text: "סוללת AA אחת. כשהיא נגמרת, מחליפים אותה", source: MEDTRONIC_IL },
      age: { text: "מגיל שנתיים ולפחות 6 יחידות אינסולין ביממה", source: MINI_MANUAL + "#page=305" },
      pregnancy: { text: "מיולי 2025 המשאבה מאושרת באירופה לשימוש בהיריון (אישור CE). בארצות הברית ה־FDA עדיין לא אישר אותה לשימוש בהיריון. באתר היצרן בישראל כתוב שהיא זמינה גם לנשים בהיריון, אבל בעלון של החיישן Simplera Sync משנת 2024 יש אזהרה מפני שימוש בו בהיריון. לכן בררו עם צוות הסוכרת וההיריון איזה חיישן מתאים", source: MINI_CE },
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

/** Mean share of time at 70–180 mg/dL in each system's main trial. The trials had different participants. */
export const TIME_IN_RANGE: Record<PumpId, { before: string | null; after: string; who: string; source: string }> = {
  "omnipod-5": { before: "64.7%", after: "73.9%", who: "בני 14 עד 70. אצל ילדים בני 6 עד 13 הזמן בטווח עלה מ־52.5% ל־68%", source: "https://www.omnipod.com/hcp/blog/clinical-studies/brown-21-summary" },
  "tandem-tslim": { before: "61%", after: "71%", who: "בני 14 עד 71", source: "https://pubmed.ncbi.nlm.nih.gov/31618560/" },
  "tandem-mobi": { before: null, after: "70.8%", who: "מבוגרים. לא מצאנו מחקר שמדד גם את הזמן בטווח לפני המעבר למשאבה", source: "https://pubmed.ncbi.nlm.nih.gov/42384573/" },
  "minimed-780g": { before: "68.8%", after: "74.5%", who: "בני 14 עד 75. בתחילת המחקר הם כבר השתמשו במשאבה עם חיישן", source: "https://pubmed.ncbi.nlm.nih.gov/34694909/" },
};
