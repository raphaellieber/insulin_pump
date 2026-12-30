import type { PumpId } from "./pump-types";
import { go, meter, sample, setMode, type Instrument, type Screen } from "./instrument";

/**
 * Short films of everyday actions on the device, one screen per step.
 * The order of the screens and the wording on them follow the manufacturers' guides:
 * Omnipod 5 technical guide, Israel (Hebrew), chapters 9, 17 and 18 · t:slim X2 with Control-IQ+
 * and Tandem Mobi user guides, chapters 6 to 8 · MiniMed 780G system guide, Israel (Hebrew),
 * pages 70 to 72, 162 to 176, 213 to 221.
 * Every value is an example. No dose is calculated: units show as a dash.
 */
export type DemoScreen = {
  title: string;
  /** Key, label and, for a switch or a ticked row, whether it is on. A key of "" is text only. */
  rows: [key: string, label: string, checked?: boolean][];
  /** Replaces the rows with a keypad showing this value. */
  pad?: string;
  /** Confirmation in the header. */
  ok?: string;
  /** Large button under the rows. */
  primary?: string;
};
export type DemoStep = { id: string; title: string; text: string; state: Instrument; hint: string };
export type Demo = { id: string; title: string; note?: string; steps: DemoStep[] };

type Step = [title: string, text: string, state: Instrument, hint: string];
const demo = (id: string, title: string, steps: Step[], note?: string): Demo => ({
  id,
  title,
  note,
  steps: steps.map(([title, text, state, hint], i) => ({ id: id + "-" + (i + 1), title, text, state, hint })),
});
const HIGH = [128, 135, 143, 151, 160, 169, 178, 187, 196, 204, 212, 220];
const high = (s: Instrument): Instrument => ({ ...s, readings: [...s.readings.slice(0, -HIGH.length), ...HIGH] });
const clinic = "שנו הגדרות רק לפי ההנחיות של צוות המרפאה. המספרים כאן הם לדוגמה בלבד.";
const hours = "הימים והשעות כאן הם לדוגמה בלבד. קבעו אותם לפי שעות השינה שלכם.";
const WEEK: DemoScreen["rows"] = [["sun", "Sunday", true], ["mon", "Monday", true], ["tue", "Tuesday", true], ["wed", "Wednesday", true], ["thu", "Thursday", true]];
const WEEKEND: DemoScreen["rows"] = [["thu", "Thursday", false], ["fri", "Friday", true], ["sat", "Saturday", true]];
const example = "בולוס הוא מנת אינסולין לארוחה או לתיקון סוכר גבוה. המספרים כאן הם לדוגמה בלבד. במכשיר עצמו תופיע כמות האינסולין במקום הקו.";

/** Draws one demonstration screen on the device. */
function screens(id: PumpId) {
  const base = meter(id, true, 12 * 60 + 30);
  const show = (screen: DemoScreen, cursor = 0, from = base): Instrument => ({ ...from, screen: "panel", panel: "demo", demo: screen, cursor });
  const at = (screen: Screen, digits = "", from = base): Instrument => ({ ...go(from, screen), digits });
  const pad = (title: string, value: string, ok: string) => show({ title, rows: [], pad: value, ok });
  return { base, show, at, pad };
}

function omnipod(grams: string): Demo[] {
  const { base, show, at, pad } = screens("omnipod-5");
  const raised = high(base);
  const calc = (carbs: string, glucose: string, from = base) =>
    show({
      title: "בולוס",
      rows: [
        ["foods", "מזונות בהתאמה אישית"],
        ["carbs", "פחמימות · " + carbs + " g"],
        ["glucose", "סוכר · " + glucose],
        ["sensor", "השתמש בחיישן"],
        ["", "בולוס מוצע · — U"],
      ],
      primary: "אישור",
    }, 0, from);
  const confirm = (carbs: string, glucose: string) =>
    show({ title: "אשר בולוס", rows: [["", "פחמימות · " + carbs + " g"], ["", "סוכר · " + glucose], ["", "סך הכול בולוס · — U"]], primary: "התחל" });
  const menu = show({ title: "תפריט", rows: [["activity", "פעילות"], ["foods", "מזונות בהתאמה אישית"], ["settings", "הגדרות"]] });
  const settings = show({ title: "הגדרות · בולוס", rows: [["target", "יעד רמת סוכר"], ["ratio", "יחס אינסולין לפחמימות"], ["factor", "פקטור תיקון"], ["duration", "משך פעולת האינסולין"]] });
  const foods = (rows: DemoScreen["rows"]) => show({ title: "מזונות בהתאמה אישית", rows, primary: "הוסף" });
  const started = "אחרי הלחיצה מתחיל מתן האינסולין, ובמסך הבית רואים כמה כבר ניתן.";
  return [
    demo("meal", "בולוס לארוחה", [
      ["פתיחת המחשבון", "במסך הבית לחצו על הכפתור הסגול, ״בולוס״.", at("home"), "bolus"],
      ["בחירת שדה הפחמימות", "לחצו על שדה הפחמימות.", calc("0", "—"), "carbs"],
      ["הזנת הכמות", "הקלידו כמה גרם פחמימות יש בארוחה (בדוגמה: " + grams + " גרם) ולחצו על ״סיום״.", pad("פחמימות", grams + " g", "סיום"), "ok"],
      ["הוספת ערך הסוכר", "לחצו על ״השתמש בחיישן״, וערך הסוכר מהחיישן ייכנס לחישוב.", calc(grams, "—"), "sensor"],
      ["בדיקת הנתונים", "בדקו את הפחמימות, את הסוכר ואת הבולוס המוצע, ולחצו על ״אישור״.", calc(grams, "124 mg/dL"), "primary"],
      ["מתן האינסולין", "בדקו שוב את הסיכום ולחצו על ״התחל״. " + started, confirm(grams, "124 mg/dL"), "primary"],
    ], example),
    demo("correction-sensor", "תיקון סוכר גבוה לפי החיישן", [
      ["פתיחת המחשבון", "הסוכר גבוה ואתם רוצים לתת תיקון. לחצו על הכפתור הסגול, ״בולוס״.", at("home", "", raised), "bolus"],
      ["הוספת הסוכר מהחיישן", "לחצו על ״השתמש בחיישן״. ערך הסוכר מהחיישן ומגמת הסוכר ייכנסו לחישוב.", calc("0", "—", raised), "sensor"],
      ["בדיקת הנתונים", "בדקו את הבולוס המוצע. החישוב מביא בחשבון גם את האינסולין שעדיין פעיל בגוף. לחצו על ״אישור״.", calc("0", "220 mg/dL", raised), "primary"],
      ["מתן האינסולין", "בדקו שוב את הסיכום ולחצו על ״התחל״. " + started, confirm("0", "220 mg/dL"), "primary"],
    ], example),
    demo("correction-manual", "תיקון סוכר גבוה לפי בדיקה מהאצבע", [
      ["פתיחת המחשבון", "בדקתם סוכר מהאצבע ואתם רוצים לתת תיקון. לחצו על הכפתור הסגול, ״בולוס״.", at("home", "", raised), "bolus"],
      ["בחירת שדה הסוכר", "לחצו על שדה הסוכר.", calc("0", "—", raised), "glucose"],
      ["הזנת התוצאה", "הקלידו את תוצאת הבדיקה (בדוגמה: 215) ולחצו על ״הוסף למחשבון״.", pad("סוכר", "215 mg/dL", "הוסף למחשבון"), "ok"],
      ["בדיקת הנתונים", "בדקו את הבולוס המוצע ולחצו על ״אישור״.", calc("0", "215 mg/dL", raised), "primary"],
      ["מתן האינסולין", "בדקו שוב את הסיכום ולחצו על ״התחל״. " + started, confirm("0", "215 mg/dL"), "primary"],
    ], "השתמשו בתוצאה של בדיקה מעשר הדקות האחרונות. " + example),
    demo("activity", "מצב פעילות", [
      ["פתיחת התפריט", "לחצו על סמל התפריט. מצב פעילות זמין רק כשהמערכת במצב אוטומטי.", at("home"), "menu"],
      ["בחירת מצב פעילות", "לחצו על ״פעילות״.", menu, "activity"],
      ["קביעת משך הזמן", "בחרו לכמה זמן להפעיל את המצב, משעה אחת עד 24 שעות, ולחצו על ״אישור״.", show({ title: "פעילות", rows: [["duration", "משך זמן · 2 שעות"]], primary: "אישור" }), "primary"],
      ["הפעלה", "בדקו את משך הזמן ולחצו על ״התחל״.", show({ title: "אישור", rows: [["", "פעילות · 2 שעות"]], primary: "התחל" }), "primary"],
      ["המצב פעיל", "בלשונית הירוקה רואים שמצב הפעילות פועל וכמה זמן נשאר. בתום הזמן המערכת חוזרת ליעד הרגיל.", go(setMode({ ...base, duration: 120 }, "exercise"), "basal"), ""],
    ]),
    demo("settings", "עדכון הגדרות אינסולין", [
      ["פתיחת ההגדרות", "בתפריט לחצו על ״הגדרות״, ואז על ״בולוס״.", menu, "settings"],
      ["יחס אינסולין לפחמימות", "לחצו על ״יחס אינסולין לפחמימות״, ואז על ״הבא״.", settings, "ratio"],
      ["בחירת שעות", "לחצו על השורה עם השעות שתרצו לשנות.", show({ title: "יחס אינסולין לפחמימות", rows: [["segment", "\u206600:00 – 24:00\u2069 · 10 g"]], primary: "שמור" }), "segment"],
      ["הזנת יחס חדש", "הקלידו כמה גרם פחמימות מכסה יחידת אינסולין אחת. לחצו על ״הבא״, ואז על ״שמור״.", pad("יחידת אינסולין אחת מכסה", "12 g", "הבא"), "ok"],
      ["פקטור תיקון", "חזרו למסך הגדרות הבולוס ולחצו על ״פקטור תיקון״.", settings, "factor"],
      ["הזנת פקטור חדש", "בחרו את השעות והקלידו בכמה יחידת אינסולין אחת מורידה את הסוכר. לחצו על ״הבא״, ואז על ״שמור״.", pad("יחידה אחת של אינסולין מורידה את רמת הסוכר ב־", "45 mg/dL", "הבא"), "ok"],
      ["משך פעולת האינסולין", "חזרו למסך הגדרות הבולוס ולחצו על ״משך פעולת האינסולין״.", settings, "duration"],
      ["בחירה ושמירה", "בחרו משך בין שעתיים לשש שעות ולחצו על ״שמור״.", show({ title: "משך פעולת האינסולין", rows: [["value", "4 שעות"]], primary: "שמור" }), "primary"],
    ], clinic),
    demo("food-add", "הוספת מזון לרשימה", [
      ["פתיחת הרשימה", "בתפריט לחצו על ״מזונות בהתאמה אישית״.", menu, "foods"],
      ["הוספת מזון", "לחצו על ״הוסף״.", foods([["", "תפוח · 15 g"]]), "primary"],
      ["שם המזון", "הקלידו שם שתזהו בקלות, למשל ״כריך גבינה״.", show({ title: "מזון חדש", rows: [["name", "שם · כריך גבינה"], ["carbs", "פחמימות · — g"]], primary: "שמור" }), "name"],
      ["הזנת הפחמימות", "הקלידו כמה גרם פחמימות יש במנה ולחצו על ״שמור״.", show({ title: "מזון חדש", rows: [["name", "שם · כריך גבינה"], ["carbs", "פחמימות · 36 g"]], primary: "שמור" }), "primary"],
      ["המזון ברשימה", "המזון כבר ברשימה, עם הסימון ״חדש״. בפעם הבאה לא תצטרכו להקליד את כמות הפחמימות.", foods([["", "כריך גבינה · 36 g · חדש"], ["", "תפוח · 15 g"]]), ""],
    ], "המספרים כאן הם לדוגמה בלבד."),
    demo("food-use", "בחירת מזון מהרשימה", [
      ["פתיחת המחשבון", "במסך הבית לחצו על הכפתור הסגול, ״בולוס״.", at("home"), "bolus"],
      ["פתיחת הרשימה", "לחצו על ״מזונות בהתאמה אישית״, מעל שדה הפחמימות.", calc("0", "—"), "foods"],
      ["סימון המזונות", "סמנו את כל מה שאתם עומדים לאכול. אפשר לסמן יותר ממזון אחד.", foods([["sandwich", "כריך גבינה · 36 g", true], ["apple", "תפוח · 15 g", false]]), "apple"],
      ["הוספה לחישוב", "השלט מחבר את כל הפחמימות. לחצו על ״הוסף״.", foods([["sandwich", "כריך גבינה · 36 g", true], ["apple", "תפוח · 15 g", true], ["", "סך הכול · 51 g"]]), "primary"],
      ["בדיקת הנתונים", "הכמות כבר מופיעה בשדה הפחמימות. הוסיפו את ערך הסוכר, בדקו את הנתונים ולחצו על ״אישור״.", calc("51", "124 mg/dL"), "primary"],
      ["מתן האינסולין", "בדקו שוב את הסיכום ולחצו על ״התחל״. " + started, confirm("51", "124 mg/dL"), "primary"],
    ], example),
  ];
}

function slim(grams: string): Demo[] {
  const { base, show, at, pad } = screens("tandem-tslim");
  const raised = high(base);
  const request = (rows: string[]) => show({ title: "Confirm Request", rows: rows.map((r) => ["", r]), ok: "✓" });
  const options = show({ title: "Options", rows: [["activity", "Activity"], ["pump", "My Pump"]] });
  const activity = show({ title: "Activity", rows: [["exercise", "Exercise"], ["sleep", "Sleep"], ["temp", "Temp Rate"]] });
  const sleepScreen = show({ title: "Sleep", rows: [["schedule", "Sleep Schedules"]], primary: "START" });
  const schedules = (one: string, two: string) => show({ title: "Sleep Schedules", rows: [["one", "Sleep Schedule 1 · " + one], ["two", "Sleep Schedule 2 · " + two]] });
  const schedule = (n: number, on: string, start: string, end: string) =>
    show({ title: "Sleep Schedule " + n, rows: [["toggle", "Sleep Schedule " + n, true], ["days", "Selected Days · " + on], ["start", "Start Time · " + start], ["end", "End Time · " + end]], ok: "✓" });
  const days = (rows: DemoScreen["rows"]) => show({ title: "Select Days", rows, ok: "✓" });
  const segment = (basal: string, factor: string, ratio: string) =>
    show({ title: "Time Segment", rows: [["basal", "Basal · " + basal], ["factor", "Correction Factor · " + factor], ["ratio", "Carb Ratio · " + ratio], ["target", "Target BG · 110 mg/dL"]], ok: "✓" });
  const deliver = show({ title: "Deliver Bolus?", rows: [["", "— U"]], ok: "✓" });
  const startMeal: Step[] = [
    ["פתיחת המחשבון", "במסך הבית לחצו על BOLUS.", at("home"), "bolus"],
    ["בחירת שדה הפחמימות", "לחצו על ״0 grams״.", at("bolus"), "carbs"],
    ["הזנת הכמות", "הקלידו כמה גרם פחמימות יש בארוחה (בדוגמה: " + grams + " גרם) ולחצו על ✓.", pad("Carbs", grams + " g", "✓"), "ok"],
    ["בדיקת הנתונים", "בדקו את הפחמימות ואת הסוכר ולחצו על ✓.", at("bolus", grams), "review"],
  ];
  const cancel = "אחרי הלחיצה מופיעה ההודעה BOLUS INITIATED. אפשר לבטל בתוך עשר שניות, לפני שמתחיל מתן האינסולין.";
  return [
    demo("meal", "בולוס לארוחה", [
      ...startMeal,
      ["אישור הבקשה", "בדקו את הסיכום ולחצו על ✓.", request(["Carbs · " + grams + " g", "Glucose · 124 mg/dL", "Bolus · — U"]), "ok"],
      ["מתן האינסולין", "לחצו שוב על ✓ כדי להתחיל. " + cancel, deliver, "ok"],
    ], example),
    demo("extended", "בולוס ממושך", [
      ...startMeal,
      ["הפעלת בולוס ממושך", "כדי לפזר את האינסולין לאורך זמן, הפעילו אחרי אישור הבקשה את המתג EXTENDED ולחצו על ✓.", show({ title: "Deliver Bolus?", rows: [["extended", "EXTENDED", true]], ok: "✓" }), "extended"],
      ["חלוקת הבולוס", "בשורה DELIVER NOW בחרו איזה חלק מהאינסולין יינתן מיד. ברירת המחדל היא 50%. השאר יינתן בהדרגה.", show({ title: "Extended Bolus", rows: [["now", "DELIVER NOW · 50%"], ["later", "DELIVER LATER · 50%"], ["duration", "DURATION · 2 hrs"]], ok: "✓" }), "now"],
      ["קביעת משך הזמן", "בשורה DURATION בחרו על פני כמה זמן יינתן השאר, מ־15 דקות עד 8 שעות, ולחצו על ✓.", show({ title: "Extended Bolus", rows: [["now", "DELIVER NOW · 50%"], ["later", "DELIVER LATER · 50%"], ["duration", "DURATION · 2 hrs"]], ok: "✓" }), "duration"],
      ["אישור הבקשה", "בדקו את החלוקה ואת משך הזמן ולחצו על ✓.", request(["Now · 50% · — U", "Later · 50% · — U", "Duration · 2 hrs"]), "ok"],
      ["מתן האינסולין", "לחצו שוב על ✓ כדי להתחיל. אם נוסף גם תיקון, הוא ניתן כולו בחלק המיידי.", deliver, "ok"],
    ], example),
    demo("correction", "בולוס תיקון", [
      ["פתיחת המחשבון", "הסוכר גבוה ואתם רוצים לתת תיקון. לחצו על BOLUS.", at("home", "", raised), "bolus"],
      ["הצעת תיקון", "המשאבה מזהה שהסוכר מעל היעד ומציעה להוסיף תיקון. לחצו על ✓.", show({ title: "Above Target", rows: [["", "Current BG · 220 mg/dL"], ["", "Add correction bolus?"]], ok: "✓" }, 0, raised), "ok"],
      ["בדיקת הנתונים", "ערך הסוכר מהחיישן כבר מופיע בשדה הסוכר. אם תרצו להזין ערך אחר, למשל מבדיקה מהאצבע, לחצו על השדה. כשהכול נכון, לחצו על ✓.", { ...at("bolus", "", raised), glucose: 220 }, "review"],
      ["אישור הבקשה", "בדקו את הסיכום ולחצו על ✓.", request(["Glucose · 220 mg/dL", "Correction · — U"]), "ok"],
      ["מתן האינסולין", "לחצו שוב על ✓ כדי להתחיל. " + cancel, deliver, "ok"],
    ], example),
    demo("sleep", "מצב שינה", [
      ["פתיחת התפריט", "במסך הבית לחצו על OPTIONS.", at("home"), "menu"],
      ["בחירת Activity", "לחצו על Activity.", options, "activity"],
      ["בחירת Sleep", "לחצו על Sleep.", activity, "sleep"],
      ["הפעלה", "לחצו על START. מצב השינה מתחיל מיד.", sleepScreen, "primary"],
      ["המצב פעיל", "סמל השינה מופיע במסך הבית. כדי להפסיק את מצב השינה, לחצו שוב על OPTIONS ואז על Activity.", setMode(base, "sleep"), "menu"],
      ["הפסקה", "בשורה Sleep לחצו על ה־X האדום.", show({ title: "Activity", rows: [["exercise", "Exercise"], ["stop", "Sleep · Active　❌"], ["temp", "Temp Rate"]] }), "stop"],
      ["המצב הופסק", "סמל השינה נעלם ממסך הבית, והמשאבה חוזרת לפעול כרגיל.", at("home"), ""],
    ], "כך מפעילים את מצב השינה ומפסיקים אותו באופן חד־פעמי, למשל לשנת צהריים."),
    demo("sleep-week", "שעות שינה · ראשון עד חמישי", [
      ["פתיחת מסך השינה", "במסך הבית לחצו על OPTIONS, אחר כך על Activity ואז על Sleep.", at("home"), "menu"],
      ["פתיחת לוחות הזמנים", "לחצו על Sleep Schedules.", sleepScreen, "schedule"],
      ["לוח הזמנים הראשון", "אפשר לקבוע שני לוחות זמנים. לחצו על Sleep Schedule 1.", schedules("Off", "Off"), "one"],
      ["בחירת הימים", "לחצו על Selected Days.", schedule(1, "—", "—", "—"), "days"],
      ["סימון הימים", "סמנו את הימים ראשון, שני ושלישי ולחצו על החץ למטה.", show({ title: "Select Days", rows: [["sun", "Sunday", true], ["mon", "Monday", true], ["tue", "Tuesday", true], ["down", "↓"]], ok: "✓" }), "down"],
      ["המשך סימון הימים", "סמנו גם את הימים רביעי וחמישי ולחצו על ✓.", days([["wed", "Wednesday", true], ["thu", "Thursday", true], ["fri", "Friday", false]]), "ok"],
      ["שעת ההתחלה", "לחצו על Start Time ואז על Time. הקלידו את השעה, בחרו AM או PM ולחצו על ✓.", pad("Start Time", "11:00 PM", "✓"), "ok"],
      ["שעת הסיום", "לחצו על End Time והזינו באותה דרך את השעה שבה אתם קמים.", pad("End Time", "6:30 AM", "✓"), "ok"],
      ["שמירה", "בדקו את הימים ואת השעות ולחצו על ✓.", schedule(1, "Sun⁠–⁠Thu", "11:00 PM", "6:30 AM"), "ok"],
      ["לוח הזמנים פעיל", "מעכשיו מצב השינה יופעל וייפסק לבד בימים ובשעות שקבעתם.", schedules("Sun⁠–⁠Thu", "Off"), ""],
    ], hours),
    demo("sleep-weekend", "שעות שינה · שישי ושבת", [
      ["פתיחת מסך השינה", "במסך הבית לחצו על OPTIONS, אחר כך על Activity ואז על Sleep.", at("home"), "menu"],
      ["פתיחת לוחות הזמנים", "לחצו על Sleep Schedules.", sleepScreen, "schedule"],
      ["לוח הזמנים השני", "לוח הזמנים הראשון כבר מוגדר לימים ראשון עד חמישי. לחצו על Sleep Schedule 2.", schedules("Sun⁠–⁠Thu", "Off"), "two"],
      ["בחירת הימים", "לחצו על Selected Days.", schedule(2, "—", "—", "—"), "days"],
      ["סימון הימים", "לחצו על החץ למטה עד לסוף הרשימה. סמנו את הימים שישי ושבת ולחצו על ✓.", days(WEEKEND), "ok"],
      ["שעת ההתחלה", "לחצו על Start Time ואז על Time. הקלידו את השעה, בחרו AM או PM ולחצו על ✓.", pad("Start Time", "11:30 PM", "✓"), "ok"],
      ["שעת הסיום", "לחצו על End Time והזינו באותה דרך את השעה שבה אתם קמים.", pad("End Time", "8:00 AM", "✓"), "ok"],
      ["שמירה", "בדקו את הימים ואת השעות ולחצו על ✓.", schedule(2, "Fri, Sat", "11:30 PM", "8:00 AM"), "ok"],
      ["שני לוחות הזמנים פעילים", "לכל לוח זמנים יש ימים ושעות משלו. כדי להפסיק אחד מהם, לחצו עליו, כבו את המתג ולחצו על ✓.", schedules("Sun⁠–⁠Thu", "Fri, Sat"), ""],
    ], hours),
    demo("activity", "מצב פעילות", [
      ["פתיחת התפריט", "במסך הבית לחצו על OPTIONS.", at("home"), "menu"],
      ["בחירת Activity", "לחצו על Activity.", options, "activity"],
      ["בחירת Exercise", "לחצו על Exercise.", activity, "exercise"],
      ["קביעת משך הזמן", "אפשר להפעיל את Set a Timer ולבחור לכמה זמן, מ־30 דקות עד 8 שעות. בלי טיימר המצב פועל עד שתעצרו אותו.", show({ title: "Exercise", rows: [["timer", "Set a Timer", true], ["duration", "Duration · 1:30"]], primary: "START" }), "timer"],
      ["הפעלה", "לחצו על START.", show({ title: "Exercise", rows: [["timer", "Set a Timer", true], ["duration", "Duration · 1:30"]], primary: "START" }), "primary"],
      ["המצב פעיל", "מצב הפעילות מופיע במסך הבית.", setMode(base, "exercise"), ""],
    ]),
    demo("temp", "קצב בזאלי זמני", [
      ["פתיחת התפריט", "במסך הבית לחצו על OPTIONS, ואז על Activity.", at("home"), "menu"],
      ["בחירת Temp Rate", "לחצו על Temp Rate.", activity, "temp"],
      ["קביעת האחוז", "לחצו על Temp Rate והקלידו כמה אחוזים מהקצב הרגיל יינתנו, מ־0% עד 250% (בדוגמה: 80%). לחצו על ✓.", pad("Temp Rate", "80%", "✓"), "ok"],
      ["קביעת משך הזמן", "לחצו על Duration ובחרו לכמה זמן, מ־15 דקות עד 72 שעות. לחצו על ✓.", pad("Duration", "2 hrs", "✓"), "ok"],
      ["אישור", "בדקו את האחוז ואת משך הזמן ולחצו על ✓. בתום הזמן המשאבה חוזרת לקצב הרגיל.", show({ title: "Temp Rate", rows: [["rate", "Temp Rate · 80%"], ["duration", "Duration · 2 hrs"]], ok: "✓" }), "ok"],
    ], "אפשר להפעיל קצב בזאלי זמני גם במצב האוטומטי. בגרסת התוכנה הקודמת זה היה אפשרי רק במצב ידני. הפעילו קצב זמני לפי ההנחיות של צוות המרפאה. המספרים כאן הם לדוגמה בלבד."),
    demo("settings", "עדכון הגדרות אינסולין", [
      ["פתיחת ההגדרות", "במסך הבית לחצו על OPTIONS, ואז על My Pump.", options, "pump"],
      ["פתיחת הפרופילים", "לחצו על Personal Profiles.", show({ title: "My Pump", rows: [["profiles", "Personal Profiles"], ["", "Pump Settings"]] }), "profiles"],
      ["בחירת פרופיל", "לחצו על שם הפרופיל, ואז על Edit ועל Timed Settings.", show({ title: "Personal Profiles", rows: [["profile", "Weekday · ON"], ["", "Weekend"]] }), "profile"],
      ["בחירת שעות", "לחצו על השורה עם השעות שתרצו לשנות.", show({ title: "Timed Settings", rows: [["segment", "12:00 AM – 6:00 AM"], ["", "6:00 AM – 12:00 AM"]] }), "segment"],
      ["קצב בזאלי", "לחצו על Basal, הקלידו את הקצב החדש ולחצו על ✓.", segment("0.80 u/hr", "1:45", "1:10"), "basal"],
      ["פקטור תיקון", "Correction Factor הוא פקטור התיקון (ISF). לחצו עליו, הקלידו את הערך ולחצו על ✓.", segment("0.75 u/hr", "1:45", "1:10"), "factor"],
      ["יחס אינסולין לפחמימות", "Carb Ratio הוא יחס האינסולין לפחמימות (ICR). לחצו עליו, הקלידו את הערך ולחצו על ✓.", segment("0.75 u/hr", "1:50", "1:10"), "ratio"],
      ["בדיקת הנתונים", "בדקו את כל הערכים ולחצו על ✓.", segment("0.75 u/hr", "1:50", "1:12"), "ok"],
      ["שמירה", "במסך Confirm Settings לחצו שוב על ✓.", show({ title: "Confirm Settings", rows: [["", "Basal · 0.75 u/hr"], ["", "Correction Factor · 1:50"], ["", "Carb Ratio · 1:12"]], ok: "✓" }), "ok"],
    ], clinic),
  ];
}

function mobi(grams: string): Demo[] {
  const { base, show, at, pad } = screens("tandem-mobi");
  const raised = high(base);
  const actions = (on = "") => show({ title: "Actions", rows: [["exercise", "Exercise", on === "exercise"], ["sleep", "Sleep", on === "sleep"], ["schedules", "Sleep Schedules"], ["temp", "Temp Rate"]] });
  const schedules = (one: string, two: string) => show({ title: "Sleep Schedules", rows: [["one", "Sleep Schedule 1 · " + one], ["two", "Sleep Schedule 2 · " + two]] });
  const schedule = (n: number, on: string, start: string, end: string) =>
    show({ title: "Sleep Schedule " + n, rows: [["toggle", "Sleep Schedule " + n, true], ["start", "Start Time · " + start], ["end", "End Time · " + end], ["days", "REPEAT · " + on]], ok: "Save" });
  const days = (rows: DemoScreen["rows"]) => show({ title: "REPEAT", rows, ok: "Save" });
  const confirm = (rows: string[]) => show({ title: "Confirm Request", rows: rows.map((r) => ["", r]), primary: "Confirm" });
  const deliver = show({ title: "Deliver Bolus", rows: [["", "Total · — U"]], primary: "Deliver Bolus" });
  const deliverText = "לחצו על הסמל Deliver Bolus ואשרו כמו בפתיחת הטלפון: בזיהוי פנים, בטביעת אצבע או בקוד.";
  const segment = (basal: string, factor: string, ratio: string) =>
    show({ title: "Time Segment", rows: [["basal", "Basal · " + basal], ["factor", "Correction Factor · " + factor], ["ratio", "Carb Ratio · " + ratio], ["target", "Target BG · 110 mg/dL"]], ok: "Save" });
  const startMeal: Step[] = [
    ["פתיחת המחשבון", "בתחתית האפליקציה לחצו על Bolus.", at("home"), "bolus"],
    ["בחירת שדה הפחמימות", "לחצו על ״0 grams״.", at("bolus"), "carbs"],
    ["הזנת הכמות", "הקלידו כמה גרם פחמימות יש בארוחה (בדוגמה: " + grams + " גרם) ולחצו על Done.", pad("Carbs", grams + " g", "Done"), "ok"],
  ];
  return [
    demo("meal", "בולוס לארוחה", [
      ...startMeal,
      ["בדיקת הנתונים", "בדקו את הפחמימות ואת הסוכר ולחצו על Next.", at("bolus", grams), "review"],
      ["אישור הבקשה", "בדקו את הסיכום ולחצו על Confirm.", confirm(["Carbs · " + grams + " g", "Glucose · 124 mg/dL", "Total · — U"]), "primary"],
      ["מתן האינסולין", deliverText, deliver, "primary"],
    ], example),
    demo("extended", "בולוס ממושך", [
      ...startMeal,
      ["בדיקת הנתונים", "בדקו את הפחמימות ואת הסוכר ולחצו על Next.", at("bolus", grams), "review"],
      ["הפעלת בולוס ממושך", "כדי לפזר את האינסולין לאורך זמן, הפעילו את המתג Extend Food Bolus.", show({ title: "Bolus", rows: [["extended", "Extend Food Bolus", true], ["now", "Deliver Now · 50%"], ["duration", "Extended Duration · 2 hr"]], ok: "Next" }), "extended"],
      ["חלוקת הבולוס", "בשורה Deliver Now בחרו איזה חלק מהאינסולין יינתן מיד. ברירת המחדל היא 50%. השאר יינתן בהדרגה.", show({ title: "Bolus", rows: [["extended", "Extend Food Bolus", true], ["now", "Deliver Now · 50%"], ["duration", "Extended Duration · 2 hr"]], ok: "Next" }), "now"],
      ["קביעת משך הזמן", "בשורה Extended Duration בחרו על פני כמה זמן יינתן השאר, ולחצו על Next.", show({ title: "Bolus", rows: [["extended", "Extend Food Bolus", true], ["now", "Deliver Now · 50%"], ["duration", "Extended Duration · 2 hr"]], ok: "Next" }), "duration"],
      ["אישור הבקשה", "בדקו את החלוקה ואת משך הזמן ולחצו על Confirm.", confirm(["Now · 50% · — U", "Later · 50% · — U", "Duration · 2 hr"]), "primary"],
      ["מתן האינסולין", deliverText, deliver, "primary"],
    ], example),
    demo("correction", "בולוס תיקון", [
      ["פתיחת המחשבון", "הסוכר גבוה ואתם רוצים לתת תיקון. לחצו על Bolus.", at("home", "", raised), "bolus"],
      ["בדיקת ערך הסוכר", "כשהסוכר מעל היעד, המחשבון מוסיף תיקון. אם תרצו להזין ערך אחר, למשל מבדיקה מהאצבע, לחצו על Glucose.", { ...at("bolus", "", raised), glucose: 220 }, "glucose"],
      ["פירוט החישוב", "בדקו את פירוט החישוב ולחצו על Next.", show({ title: "Bolus", rows: [["", "Glucose · 220 mg/dL"], ["", "Correction · — U"], ["", "Insulin On Board · — U"]], ok: "Next" }, 0, raised), "ok"],
      ["אישור הבקשה", "בדקו את הסיכום ולחצו על Confirm.", confirm(["Glucose · 220 mg/dL", "Correction · — U"]), "primary"],
      ["מתן האינסולין", deliverText, deliver, "primary"],
    ], example),
    demo("sleep", "מצב שינה", [
      ["פתיחת Actions", "בתחתית האפליקציה לחצו על Actions.", at("home"), "activity"],
      ["הפעלה", "לחצו על המתג שליד Sleep.", actions(), "sleep"],
      ["הפסקה", "המתג דולק ומצב השינה פעיל. כדי להפסיק אותו, לחצו שוב על המתג.", actions("sleep"), "sleep"],
      ["המצב הופסק", "המתג כבוי, והמשאבה חוזרת לפעול כרגיל.", actions(), ""],
    ], "כך מפעילים את מצב השינה ומפסיקים אותו באופן חד־פעמי, למשל לשנת צהריים."),
    demo("sleep-week", "שעות שינה · ראשון עד חמישי", [
      ["פתיחת Actions", "בתחתית האפליקציה לחצו על Actions.", at("home"), "activity"],
      ["פתיחת לוחות הזמנים", "לחצו על Sleep Schedules.", actions(), "schedules"],
      ["לוח הזמנים הראשון", "אפשר לקבוע שני לוחות זמנים. לחצו על Sleep Schedule 1 והפעילו את המתג שלידו.", schedules("Off", "Off"), "one"],
      ["שעת ההתחלה", "לחצו על Start Time, בחרו את השעה ולחצו על Done.", schedule(1, "—", "11:00 PM", "—"), "start"],
      ["שעת הסיום", "לחצו על End Time, בחרו את השעה שבה אתם קמים ולחצו על Done.", schedule(1, "—", "11:00 PM", "6:30 AM"), "end"],
      ["סימון הימים", "תחת REPEAT סמנו את הימים ראשון עד חמישי ולחצו על Save.", days(WEEK), "ok"],
      ["לוח הזמנים פעיל", "מעכשיו מצב השינה יופעל וייפסק לבד בימים ובשעות שקבעתם.", schedules("Sun⁠–⁠Thu", "Off"), ""],
    ], hours),
    demo("sleep-weekend", "שעות שינה · שישי ושבת", [
      ["פתיחת Actions", "בתחתית האפליקציה לחצו על Actions.", at("home"), "activity"],
      ["פתיחת לוחות הזמנים", "לחצו על Sleep Schedules.", actions(), "schedules"],
      ["לוח הזמנים השני", "לוח הזמנים הראשון כבר מוגדר לימים ראשון עד חמישי. לחצו על Sleep Schedule 2 והפעילו את המתג שלידו.", schedules("Sun⁠–⁠Thu", "Off"), "two"],
      ["שעת ההתחלה", "לחצו על Start Time, בחרו את השעה ולחצו על Done.", schedule(2, "—", "11:30 PM", "—"), "start"],
      ["שעת הסיום", "לחצו על End Time, בחרו את השעה שבה אתם קמים ולחצו על Done.", schedule(2, "—", "11:30 PM", "8:00 AM"), "end"],
      ["סימון הימים", "תחת REPEAT סמנו את הימים שישי ושבת ולחצו על Save.", days(WEEKEND), "ok"],
      ["שני לוחות הזמנים פעילים", "לכל לוח זמנים יש ימים ושעות משלו, והשעות לא יכולות לחפוף. כדי להפסיק אחד מהם, לחצו עליו, כבו את המתג ולחצו על Save.", schedules("Sun⁠–⁠Thu", "Fri, Sat"), ""],
    ], hours),
    demo("activity", "מצב פעילות", [
      ["פתיחת Actions", "בתחתית האפליקציה לחצו על Actions.", at("home"), "activity"],
      ["הפעלה", "לחצו על המתג שליד Exercise.", actions(), "exercise"],
      ["המצב פעיל", "המתג דולק. כדי לעצור, לחצו עליו שוב.", actions("exercise"), ""],
    ]),
    demo("temp", "קצב בזאלי זמני", [
      ["פתיחת Actions", "בתחתית האפליקציה לחצו על Actions.", at("home"), "activity"],
      ["בחירת Temp Rate", "לחצו על Temp Rate.", actions(), "temp"],
      ["קביעת האחוז", "לחצו על Temp Rate ובחרו כמה אחוזים מהקצב הרגיל יינתנו, מ־0% עד 250% (בדוגמה: 80%). לחצו על Done.", show({ title: "Temp Rate", rows: [["rate", "Temp Rate · 80%"]], ok: "Done" }), "rate"],
      ["קביעת משך הזמן", "לחצו על Duration ובחרו לכמה זמן, מ־15 דקות עד 72 שעות. לחצו על Done.", show({ title: "Temp Rate", rows: [["rate", "Temp Rate · 80%"], ["duration", "Duration · 2 hr"]], ok: "Done" }), "duration"],
      ["הפעלה", "בדקו את האחוז ואת משך הזמן ולחצו על Start. בתום הזמן המשאבה חוזרת לקצב הרגיל.", show({ title: "Temp Rate", rows: [["rate", "Temp Rate · 80%"], ["duration", "Duration · 2 hr"]], primary: "Start" }), "primary"],
    ], "אפשר להפעיל קצב בזאלי זמני גם במצב האוטומטי. בגרסת התוכנה הקודמת זה היה אפשרי רק במצב ידני. הפעילו קצב זמני לפי ההנחיות של צוות המרפאה. המספרים כאן הם לדוגמה בלבד."),
    demo("settings", "עדכון הגדרות אינסולין", [
      ["פתיחת ההגדרות", "בתחתית האפליקציה לחצו על Settings, ואז על Pump.", at("home"), "status"],
      ["פתיחת הפרופילים", "לחצו על Personal Profiles.", show({ title: "Pump", rows: [["profiles", "Personal Profiles"]] }), "profiles"],
      ["בחירת פרופיל", "לחצו על שם הפרופיל, ואז על Time Segments.", show({ title: "Personal Profiles", rows: [["profile", "Weekday · On"], ["", "Weekend"]] }), "profile"],
      ["בחירת שעות", "לחצו על שעת ההתחלה של פרק הזמן שתרצו לשנות.", show({ title: "Time Segments", rows: [["segment", "12:00 AM"], ["", "6:00 AM"]] }), "segment"],
      ["קצב בזאלי", "לחצו על Basal, בחרו את הקצב החדש ולחצו על Done.", segment("0.80 u/hr", "1:45", "1:10"), "basal"],
      ["פקטור תיקון", "Correction Factor הוא פקטור התיקון (ISF). לחצו עליו, בחרו ערך ולחצו על Done.", segment("0.75 u/hr", "1:45", "1:10"), "factor"],
      ["יחס אינסולין לפחמימות", "Carb Ratio הוא יחס האינסולין לפחמימות (ICR). לחצו עליו, בחרו ערך ולחצו על Done.", segment("0.75 u/hr", "1:50", "1:10"), "ratio"],
      ["שמירה", "בדקו את כל הערכים ולחצו על Save.", segment("0.75 u/hr", "1:50", "1:12"), "ok"],
    ], clinic),
  ];
}

function minimed(grams: string): Demo[] {
  const { base, show, at } = screens("minimed-780g");
  /** The icon menu, with the Hebrew name of the chosen icon. */
  const icons = (cursor: number, title: string): Instrument => ({ ...at("menu"), cursor, demo: { title, rows: [] } });
  const list = (title: string, rows: string[], cursor = 0) => show({ title, rows: rows.map((r, i) => ["row" + i, r]) }, cursor);
  const hebrew = { demo: { title: "", rows: [] } };
  const home = { ...at("home"), ...hebrew };
  const open = "כדי לפתוח את התפריט, לחצו על הכפתור המרכזי.";
  const delivery = (cursor: number) => list("הגדרות העברה", ["הגדרת בולוס חכם", "הגדרת תבנית בסיס", "בסיס/בולוס מרבי"], cursor);
  const wizard = (cursor: number) => list("הגדרת בולוס חכם", ["יחס פחמימות", "גורם רגישות לאינסולין", "יעד ב״ס", "זמן אינסולין פעיל"], cursor);
  return [
    demo("meal", "בולוס לארוחה", [
      ["פתיחת התפריט", open, home, "select"],
      ["בחירת אינסולין", "עברו עם החצים לסמל האינסולין ולחצו על הכפתור המרכזי.", icons(4, "אינסולין"), "select"],
      ["בחירת בולוס", "בחרו ״בולוס״ ולחצו על הכפתור המרכזי.", list("אינסולין", ["בולוס", "בסיס", "השהה כל העברה"]), "select"],
      ["הזנת הפחמימות", "בחרו ״פח׳״ ולחצו על הכפתור המרכזי. לחצו על החץ למעלה עד שתגיעו לכמות (בדוגמה: " + grams + " גרם), ואשרו בכפתור המרכזי.", list("בולוס", ["פח׳ · " + grams + " גר׳", "התאמה · — י׳", "העבר בולוס"]), "up"],
      ["בדיקת הנתונים", "בדקו את ערך הסוכר, את הפחמימות ואת כמות הבולוס. רדו עם החץ ל״העבר בולוס״.", list("בולוס", ["פח׳ · " + grams + " גר׳", "התאמה · — י׳", "העבר בולוס"], 1), "down"],
      ["מתן האינסולין", "כש״העבר בולוס״ מסומן, לחצו על הכפתור המרכזי. המשאבה מודיעה שהבולוס התחיל, ובמסך הבית רואים את ההתקדמות.", list("בולוס", ["פח׳ · " + grams + " גר׳", "התאמה · — י׳", "העבר בולוס"], 2), "select"],
    ], example),
    demo("activity", "מצב פעילות: יעד זמני", [
      ["פתיחת התפריט", open, home, "select"],
      ["בחירת SmartGuard", "עברו עם החצים לסמל המגן ולחצו על הכפתור המרכזי.", icons(1, "SmartGuard"), "select"],
      ["בחירת יעד זמני", "בחרו ״יעד זמני״ ולחצו על הכפתור המרכזי.", list("SmartGuard", ["SmartGuard · פועל", "יעד זמני · כבוי", "הגדרות SmartGuard"], 1), "select"],
      ["קביעת משך הזמן", "בחרו לכמה זמן, מ־30 דקות עד 24 שעות, בקפיצות של 30 דקות. היעד הזמני הוא 150 מ״ג/ד״ל.", list("יעד זמני", ["משך · 2:00 ש׳", "התחל"]), "up"],
      ["הפעלה", "רדו ל״התחל״ ולחצו על הכפתור המרכזי.", list("יעד זמני", ["משך · 2:00 ש׳", "התחל"], 1), "select"],
      ["היעד הזמני פעיל", "במסך הבית רואים כמה זמן נשאר. עד תום הזמן הזה המשאבה לא נותנת תיקונים אוטומטיים.", { ...setMode({ ...base, duration: 120 }, "exercise"), ...hebrew }, ""],
    ]),
    demo("settings", "הגדרות אינסולין ב־SmartGuard", [
      ["פתיחת התפריט", open, home, "select"],
      ["בחירת SmartGuard", "עברו עם החצים לסמל המגן ולחצו על הכפתור המרכזי.", icons(1, "SmartGuard"), "select"],
      ["פתיחת ההגדרות", "בחרו ״הגדרות SmartGuard״ ולחצו על הכפתור המרכזי.", list("SmartGuard", ["SmartGuard · פועל", "יעד זמני · כבוי", "הגדרות SmartGuard"], 2), "select"],
      ["בחירת יעד", "בחרו יעד: 100, 110 או 120 מ״ג/ד״ל.", list("הגדרות SmartGuard", ["יעד · 100 מ״ג/ד״ל", "תיקון אוטומטי · פועל", "שמור"]), "select"],
      ["תיקון אוטומטי", "בדקו אם התיקון האוטומטי פועל.", list("הגדרות SmartGuard", ["יעד · 100 מ״ג/ד״ל", "תיקון אוטומטי · פועל", "שמור"], 1), "down"],
      ["שמירה", "רדו ל״שמור״ ולחצו על הכפתור המרכזי.", list("הגדרות SmartGuard", ["יעד · 100 מ״ג/ד״ל", "תיקון אוטומטי · פועל", "שמור"], 2), "select"],
      ["יחס פחמימות", "גם יחס הפחמימות משפיע על SmartGuard. בתפריט בחרו את סמל ההגדרות, ואז ״הגדרות העברה״, ״הגדרת בולוס חכם״ ו״יחס פחמימות״.", wizard(0), "select"],
      ["זמן אינסולין פעיל", "באותו מסך בחרו ״זמן אינסולין פעיל״. אפשר לשנות אותו בקפיצות של 15 דקות.", wizard(3), "select"],
      ["שמירה", "בחרו משך, רדו ל״שמור״ ולחצו על הכפתור המרכזי.", list("זמן אינסולין פעיל", ["משך · 2:00 ש׳", "שמור"], 1), "select"],
    ], clinic),
    demo("settings-manual", "הגדרות אינסולין במצב ידני", [
      ["פתיחת התפריט", open, home, "select"],
      ["בחירת הגדרות", "עברו עם החצים לסמל ההגדרות ולחצו על הכפתור המרכזי.", icons(8, "הגדרות"), "select"],
      ["פתיחת תבנית הבסיס", "בחרו ״הגדרות העברה״, ואז ״הגדרת תבנית בסיס״. המשאבה מזכירה שהתבנית משפיעה רק על המצב הידני. בחרו ״המשך״.", delivery(1), "select"],
      ["בחירת תבנית", "בחרו ״בסיס 1״, ואז ״אפשרויות״ ו״ערוך״.", list("הגדרת תבנית בסיס", ["✓ בסיס 1", "הוסף חדש"]), "select"],
      ["שינוי הקצב", "בחרו שעות, הזינו את הקצב החדש ובחרו ״סקור״.", list("ערוך בסיס 1", ["00:00–24:00 · 0.80 י׳/ש׳", "סקור"]), "up"],
      ["שמירה", "בדקו את התבנית ובחרו ״שמור״. בלי שמירה השינוי לא ייכנס לתוקף.", list("בסיס 1", ["00:00–24:00 · 0.85 י׳/ש׳", "שמור"], 1), "select"],
      ["הגדרות הבולוס", "חזרו ל״הגדרות העברה״ ובחרו ״הגדרת בולוס חכם״.", delivery(0), "select"],
      ["יחס פחמימות", "בחרו ״יחס פחמימות״, ואז ״ערוך״. הזינו את הערך ובחרו ״שמור״.", wizard(0), "select"],
      ["גורם רגישות", "באותה דרך אפשר לשנות את ״גורם רגישות לאינסולין״, שהוא פקטור התיקון (ISF).", wizard(1), "select"],
      ["יעד וזמן פעולה", "באותה דרך אפשר לשנות גם את יעד ב״ס, כלומר יעד הסוכר בדם, ואת ״זמן אינסולין פעיל״.", wizard(2), "down"],
    ], clinic),
  ];
}

const builders: Record<PumpId, (grams: string) => Demo[]> = {
  "omnipod-5": omnipod,
  "tandem-tslim": slim,
  "tandem-mobi": mobi,
  "minimed-780g": minimed,
};
export const demosFor = (id: PumpId, grams: string = sample): Demo[] => builders[id](grams);
