import type { PumpId } from "./pump-types";
import {
  back,
  digit,
  go,
  gridLabels,
  keyName,
  meter,
  miniPress,
  nextSpan,
  setMode,
  type Instrument,
  type Key,
} from "./instrument";
import { menuFor, openPanel } from "./device-menu";
import { activity, advance, connection, logMeal, record, startScene } from "./simulation";

export type WalkStep = { control: string; label: string; after: Instrument };
type Exercise = { path: string[]; goal: string; check: string; outside?: string };
const exercise = (path: string[], goal: string, check: string, outside?: string): Exercise => ({
  path,
  goal,
  check,
  outside,
});

// The device exercise is only the part of a staff lesson that can be performed on screen.
function exerciseFor(id: PumpId, topic: string): Exercise {
  const pod = id === "omnipod-5",
    mini = id === "minimed-780g",
    mobi = id === "tandem-mobi",
    tandem = mobi || id === "tandem-tslim";
  const status = mini ? ["up"] : pod ? ["menu", "settings", "status"] : mobi ? ["pump-status"] : ["status"];
  const graph = ["graph", mini ? "up" : pod ? "span-6" : "graph"];
  const info = mini
    ? ["up", "pumpInfo"]
    : pod
      ? ["menu", "pumpInfo"]
      : mobi
        ? ["status", "pump", "pumpInfo"]
        : ["menu", "pump", "pumpInfo"];
  const load = mini ? ["select", "@3"] : pod ? ["pod", "load"] : mobi ? ["activity", "load"] : ["menu", "load"];
  const sensor = mini ? ["up", "sensor"] : mobi ? ["status", "sensor"] : ["menu", "sensor"];
  const history = mini ? ["select", "@0", "history"] : mobi ? ["status", "app", "history"] : ["menu", "history"];
  const log = [...history, ...(pod ? [] : ["pumpHistory"]), "log"];
  const alerts = [...history, ...(tandem ? ["pumpHistory"] : []), "pastAlerts"];
  const guard = mini
    ? ["select", "@1"]
    : pod
      ? ["menu", "automation"]
      : mobi
        ? ["status", "pump", "automation"]
        : ["menu", "pump", "automation"];
  const settings = mini
    ? ["select", "@8", "delivery", "bolusSettings"]
    : pod
      ? ["menu", "bolusSettings"]
      : [mobi ? "status" : "menu", "pump", "profiles", "profile-0", "segments"];
  const field = (key: string) => [
    ...settings,
    ...(tandem ? [key === "Insulin Duration" ? "bolusSettings" : "day"] : []),
    key,
  ];
  const mode = mini
    ? [...guard, "exercise", "select"]
    : pod
      ? ["menu", "exercise", "start", "confirm"]
      : mobi
        ? ["activity", "exercise"]
        : ["menu", "activity", "exercise", "start"];
  const meal = mini
    ? ["select", "@4", "bolus", "select", "up", "up", "up", "select", "select"]
    : ["bolus", "carbs", "3", "6", "accept", "review"];
  const handoff =
    "מחוץ למכשיר בדקו הרשאת שיתוף, מועד העלאה אחרון וטווח תאריכים במערכת הדוחות של המרפאה. התרגול אינו מסנכרן נתונים.";
  const profile = tandem
    ? "בדקו את שם הפרופיל הפעיל ואת שעת תחילת המקטע לפני השוואת השדות."
    : mini
      ? "הפרידו בין הגדרות המחשבון לבין הגדרות SmartGuard."
      : "הבדילו בין הגדרות המחשבון ליעד המשמש גם את הבקרה.";
  switch (topic) {
    case "safety-delivery":
      return exercise(
        status,
        "לאחר הפעלת תוכנית הגיבוי, אתרו את מצב המתן. אין התרעת חסימה בדוגמה.",
        "מדוע דיווח על מתן פעיל אינו שולל דליפה? תעדו בדיקת סוכר וקטונים חוזרת.",
      );
    case "sick":
    case "hospital":
      return exercise(
        status,
        "אחרי הערכת המצב הרפואי, אתרו את מצב המשאבה למסירה לצוות.",
        "מה ידוע על מצב המתן ומה מחייב בירור נוסף? אין ללמוד ממסך המצב שהאינסולין הגיע לגוף.",
        "תרגלו מסירה של ממצאים, כיסוי אינסולין ומועד הניטור הבא. במצב חירום אין להמתין לבדיקה טכנית.",
      );
    case "mismatch":
      return exercise(
        [...sensor, "sensorInfo"],
        "אתרו את שעת הקריאה ואת פרטי החיישן בדוגמה.",
        "מה תעשו אם הקריאה עדכנית אך איננה מתאימה לתסמינים?",
        "הדגימו שימוש במד גיבוי על ציוד הדרכה. אין לעכב טיפול דחוף.",
      );
    case "support":
    case "distress":
    case "handoff":
    case "duplicate":
      return exercise(
        [...log, "item-0"],
        "מצאו את אירוע הארוחה האחרון. קראו את השעה ואת סוג האירוע.",
        "מה ידוע על המתן ומה אי אפשר לדעת על סמך היומן? בררו בנפרד אם היו זריקות.",
        "תרגלו שיחה בלי הנחות לגבי כוונה. בקשו הדגמה חוזרת או מסירת אחריות למלווה.",
      );
    case "restart":
      return exercise(
        settings,
        "מצאו את ההגדרות שיש להשוות לתוכנית העדכנית, ללא שינוי.",
        profile,
        "הסבירו מה צריך לאמת מחוץ למשאבה לפני החלטה על עיתוי החזרה לאחר זריקה.",
      );
    case "intro":
      return exercise(
        graph,
        "פתחו את גרף החיישן והרחיבו את חלון הזמן לשש שעות.",
        "הצביעו על הקריאה האחרונה ועל השעה. בקשו מהמטופל לחזור על הפעולה.",
      );
    case "pregnancy":
    case "fit":
    case "case-10":
      return exercise(
        info,
        "מצאו את פרטי הדגם ב" + (mobi ? "אפליקציה." : pod ? "שלט." : "משאבה."),
        "קראו את שם המערכת וגרסת ההדגמה. אילו פרטים עדיין צריך לאמת מול המכשיר שסופק?",
        "השוו את אופן השליטה והנשיאה, החיישן וגרסת התוכנה לציוד שבידי המטופל.",
      );
    case "supplies":
    case "wear":
      return exercise(
        pod ? ["pod", "load", "supplies"] : [...load, "supplies"],
        "אתרו את מצב " + (pod ? "ה־Pod" : "המכל") + " ואת משך השימוש.",
        "הבדילו בין זמן השימוש ברכיב לבין כמות האינסולין שנותרה.",
        pod
          ? "הדגימו על דגם אימון את מיקום ההדבקה ובדקו את שולי המדבקה."
          : "הדגימו עם ציוד אימון את מיקום המשאבה ואת מסלול הצינורית ללא משיכה או קיפול.",
      );
    case "family":
      return exercise(
        [...alerts, "item-0"],
        "אתרו את ההתרעה האחרונה כדי למסור אותה למטפל נוסף.",
        "קראו את השעה והאירוע והגדירו מי מגיב ומי מאשר שההודעה התקבלה.",
        "תרגלו מסירה לצוות החינוכי לפי תוכנית הטיפול האישית.",
      );
    case "backup":
      return exercise(
        status,
        "אתרו את מצב הפעולה, הסוללה והיתרה לפני מעבר לתוכנית גיבוי.",
        "ציינו מה ידוע על רצף המתן ומה צריך לברר ביומן.",
        "אתרו יחד את התוכנית הכתובה, הציוד החלופי ופרטי הקשר. התרגול אינו מפעיל טיפול חלופי.",
      );
    case "meal":
    case "case-3":
      return exercise(
        meal,
        "הזינו ארוחה בדויה של 36 גרם פחמימות ועצרו במסך הסקירה.",
        mini
          ? "בדקו את כמות הפחמימות. בדוגמה לא מוצגת הצעת מינון. אילו נתונים היה צריך לאמת לפני אישור?"
          : "זהו את הפחמימות ובדקו אם קריאת הסוכר עדכנית. סקירה אינה אישור מתן.",
      );
    case "extended":
      return exercise(
        pod ? [...settings, "Extended Bolus"] : mini ? [...guard, "checklist"] : [...log, "item-0"],
        pod
          ? "מצאו את הגדרת הבולוס הממושך."
          : mini
            ? "בררו אם SmartGuard פעיל לפני חיפוש אפשרויות בולוס."
            : "פתחו אירוע בולוס ממושך לדוגמה ובדקו אם הסתיים.",
        tandem
          ? "הבדילו בין החלק שתוכנן להמשך לבין מה שתועד עד הביטול."
          : "בדקו את מגבלת המצב האוטומטי. אין להחליף מצב לצורך ההדגמה.",
        "פריסה של מנה אמיתית אינה חלק מהתרגול. בדקו את זמינות האפשרות בגרסה המקומית.",
      );
    case "change":
      return exercise(
        [...load, mini ? "both" : "replace", mini ? "confirm" : "new"],
        "תרגלו החלפה מדומה של " + (pod ? "Pod." : mini ? "מכל וסט." : "מחסנית."),
        "ודאו שהיתרה בדוגמה התעדכנה. הפעולה במסך אינה מאמתת חיבור תקין.",
        pod
          ? "בציוד הדרכה בלבד, זהו נטרול, הסרה, מילוי, אתר חדש והפעלה. בדקו חלונית, הודעות, מצב מתן ומועד בדיקת סוכר חוזרת."
          : "בציוד הדרכה בלבד, מדגימים מילוי צינורית במנותק מהגוף. בדקו הוצאת אוויר, אתר חדש, מילוי קנולה לפי סוג הסט, חידוש מתן ובדיקת סוכר חוזרת.",
      );
    case "activity":
    case "case-7":
      return exercise(
        mode,
        mini ? "הפעילו יעד זמני בהדגמה." : "הפעילו מצב פעילות בהדגמה.",
        "אתרו את סימן הפעילות ובדקו אם מוגדר סיום מתוזמן. הסבירו מה קורה לתיקונים בזמן הזה.",
      );
    case "sleep":
      return exercise(
        mini
          ? [...guard, "guardSettings"]
          : pod
            ? field("Target BG")
            : mobi
              ? ["activity", "sleep"]
              : ["menu", "activity", "sleep", "start"],
        tandem
          ? "הפעילו את מצב השינה בדוגמה."
          : pod
            ? "אתרו את יעד הסוכר הרלוונטי ללילה."
            : "בדקו את הגדרות SmartGuard ללילה.",
        tandem
          ? "זהו את סימן השינה. מה ההבדל בין הפעלה עכשיו לבין לוח זמנים?"
          : "אין מצב שינה נפרד בדגם זה. הסבירו איזו בקרה פעילה בלילה.",
      );
    case "water":
      return exercise(
        [...sensor, "sensorInfo"],
        "לאחר יציאה מהמים, בדקו אם מתקבלות קריאות עדכניות.",
        "השוו את שעת הקריאה לשעון המשאבה. בדקו בנפרד את מצב המתן.",
        "בדקו את הוראות המים לכל רכיב ואת תוכנית הניתוק והחיבור האישית. אין לבצע ניסוי במים.",
      );
    case "power":
      return exercise(
        status,
        "זהו איזו סוללה חלשה בדוגמה.",
        "קראו את אחוז הסוללה והבדילו בינו לבין אחוז היתרה.",
        mini
          ? "אתרו סוללה חלופית מתאימה."
          : pod
            ? "בדקו את טעינת השלט בנפרד ממצב ה־Pod."
            : "בדקו את אמצעי הטעינה ואת התאמתו למכשיר.",
      );
    case "travel":
      return exercise(
        mini ? ["select", "@8", "device", "clock"] : mobi ? ["status", "pump", "clock"] : ["menu", "settings", "clock"],
        "מצאו את שעון המכשיר בלי לשנות את השעה.",
        "השוו לשעה המקומית ולשעות של מקטעי הפרופיל.",
        "סכמו עם הצוות תוכנית לשינוי אזור זמן ובדקו את הנחיות היצרן לפני בדיקות הדמיה.",
      );
    case "learn":
      return exercise(
        mini ? [...guard, "checklist"] : guard,
        "בררו איזה מצב בקרה פעיל עכשיו.",
        "הסבירו איזה מידע משמש את המערכת לחיזוי ומה תלוי בנתונים שנלמדו. החישוב הפנימי אינו מוצג במסך.",
      );
    case "settings":
    case "starting":
    case "case-11":
      return exercise(
        settings,
        "אתרו את " + (tandem ? "מקטעי הפרופיל הפעיל." : mini ? "הגדרות Bolus Wizard." : "הגדרות מחשבון הבולוס."),
        profile,
        "השוו מול התוכנית המאושרת. אין להעתיק ערכי פתיחה בין דגמים.",
      );
    case "targets":
      return exercise(
        mini ? [...guard, "guardSettings", "target"] : field("Target BG"),
        "אתרו את שדה היעד והבדילו בינו לבין טווח הדוח.",
        tandem
          ? "זהו את יעד הפרופיל והסבירו למה הוא אינו בהכרח יעד הבקרה האוטומטית."
          : pod
            ? "הסבירו בנפרד את היעד ואת הסף לתיקון."
            : "הבחינו בין יעד SmartGuard ליעד זמני.",
      );
    case "ratio":
      return exercise(
        field("Carb Ratio"),
        "אתרו את יחס האינסולין לפחמימה.",
        profile + " איזו שעה משויכת לארוחה שבודקים?",
      );
    case "factor":
      return exercise(
        field("Correction Factor"),
        "אתרו את " + (mini ? "Insulin Sensitivity" : "פקטור התיקון") + " בדוגמה.",
        profile + " הסבירו מה תפקידו בחישוב תיקון.",
      );
    case "duration":
    case "case-4":
      return exercise(
        field("Insulin Duration"),
        "אתרו את משך פעילות האינסולין.",
        tandem
          ? "בדקו את המגבלה בעת הפעלת Control-IQ+ לפני הסקת מסקנה על הגדרת הפרופיל."
          : pod
            ? "הסבירו מדוע שדה המחשבון אינו משנה לבדו את הבזאל האוטומטי."
            : "הסבירו לצוות כיצד השדה קשור לתיקונים ב־SmartGuard.",
      );
    case "correction":
    case "case-1":
      return exercise(
        mini ? [...guard, "guardSettings", "autoCorrection"] : [...log, "item-0"],
        mini ? "פתחו את הגדרת התיקון האוטומטי בלי לשנות אותה." : "בדקו ברשומת הלילה איזו פעולה אוטומטית תועדה.",
        mini
          ? "זהו את הסימון הקיים. איזו השפעה יש ליעד זמני?"
          : pod
            ? "הבחינו בין התאמות אוטומטיות לבין אירוע בולוס נפרד."
            : "בדקו אם מצב השינה היה פעיל בזמן האירוע.",
      );
    case "adapt":
      return exercise(
        tandem ? [...settings, "day"] : mini ? ["select", "@8", "delivery", "review"] : field("Target BG"),
        "אתרו את הנתונים שיש להשוות לפני ואחרי שינוי.",
        profile,
        "תעדו סיבה, שעה, מה הוחלט לבדוק ומועד לביקורת. ערכי טיפול אינם ניתנים לעריכה בתרגול.",
      );
    case "delivery":
    case "occlusion":
      return exercise(
        [...alerts, "item-0"],
        "פתחו את פרטי ההתרעה ובדקו את שעתה.",
        "קראו את ההודעה במלואה. סגירת התרעה אינה מעידה על חידוש מתן.",
        pod
          ? "בדקו את אתר ההדבקה ופעלו לפי הוראות התקלה ותוכנית הגיבוי."
          : "בדקו את האתר, החיבורים והצינורית לפי הוראות התקלה ותוכנית הגיבוי.",
      );
    case "low":
    case "case-6":
      return exercise(
        graph,
        "בדקו בדיעבד את מגמת הירידה בחלון של שש שעות.",
        "זהו את שעת השפל והשוו למצב הפעיל באותו זמן. באירוע פעיל פועלים מיד לפי תוכנית הטיפול.",
      );
    case "case-2":
      return exercise(
        graph,
        "אתרו את הפער בזמן האימון ואת חזרת הקריאות ב־16:35.",
        "בדוגמה הפער קיים גם במכשיר. איזה מצב מתועד ביומן? מה היה שונה אילו חסר רק השיתוף?",
      );
    case "lost":
      return exercise(
        [...sensor, "sensorInfo"],
        "בדקו את מצב הקשר לחיישן ואת שעת הקריאה האחרונה.",
        "הבדילו בין חוסר נתונים במשאבה לבין תקלה בשיתוף. אין להשלים את הפער לפי צורת הגרף.",
      );
    case "recovery":
      return exercise(
        [...sensor, "connect", "back", ...(mini ? [] : ["back", ...status])],
        "דמו חזרת אות ובדקו בנפרד את מצב האוטומציה.",
        mini
          ? "הקריאה חזרה אך המשאבה עדיין בידני. עברו על SmartGuard Checklist ואמתו כיסוי, מתן וחזרה לבקרה בנפרד."
          : "זהו את מצב המערכת לאחר חזרת הקריאה. ודאו מתן וקריאה עדכנית. חזרת האות בדוגמה אינה הוראת צימוד.",
      );
    case "phone":
      return exercise(
        mobi
          ? ["status", "app", "paired"]
          : pod
            ? ["pod", "load", "supplies"]
            : mini
              ? ["select", "@7"]
              : ["menu", "settings", "bluetooth"],
        "זהו את מצב החיבור או הרכיב הפעיל כשהממשק זמין שוב.",
        "הבדילו בין קישור לטלפון לבין קליטת נתוני החיישן.",
        mobi
          ? "הצביעו על נוריות המשאבה והסבירו מה דורש גישה לאפליקציה."
          : "סכמו אילו פעולות אפשר לבצע בלי טלפון ואילו מצריכות את ממשק השליטה.",
      );
    case "platform":
    case "case-12":
      return exercise(
        [...log, "item-0"],
        "אתרו את האירוע האחרון להשוואה מול הדוח.",
        "השוו את השעה ביומן לשעת הסנכרון בדוח. איזה נתון חסר?",
        handoff,
      );
    case "agp":
    case "evidence":
      return exercise(
        mini ? ["right"] : mobi ? ["summary"] : [...history, "summary"],
        "מצאו את סיכום הזמן בטווח ואת חלון המדידה.",
        "ציינו את אורך החלון. סיכום קצר במכשיר אינו דוח AGP מלא או תוצאת מחקר.",
        handoff,
      );
    case "review":
    case "case-5":
    case "case-8":
      return exercise(
        [...log, "item-0"],
        "פתחו אירוע ביומן ובדקו מה תועד בפועל.",
        "בדקו את סוג האירוע ואת השעה. האם יש עדות להזנת ארוחה ולמתן, או רק לשינוי בגרף?",
      );
    case "case-9":
      return exercise(
        [...alerts, pod ? "item-0" : "item-1"],
        "מצאו את ההתרעה הראשונה ברצף. בדקו אם הייתה יציאה או שינוי באופן הבקרה.",
        pod
          ? "השוו בין מצב מוגבל לאחר 20 דקות להתרעה אחרי שעה. מה שונה אם ההודעה היא ״הגבלת הזלפה אוטומטית״?"
          : "השוו את שעת ההתראה לפער בגרף ולמועד חזרת האות.",
      );
    default:
      throw new Error("Missing staff exercise: " + topic);
  }
}

function initial(id: PumpId, topic: string) {
  const minute =
    topic === "case-2"
      ? 960
      : ["case-6", "low"].includes(topic)
        ? 120
        : ["correction", "case-1"].includes(topic)
          ? 130
          : undefined;
  const s: Instrument = { ...meter(id, true, minute), learning: true };
  switch (topic) {
    case "safety-sick":
      return { ...s, readings: [...s.readings.slice(0, -4), 154, 161, 163, 165] };
    case "safety-delivery":
      // Wet site and ketones without an occlusion alert or a recorded suspension.
      return advance(startScene({ ...s, replacedAt: s.minute, lastSet: s.minute }, "meal"), 7);
    case "safety-low":
      return advance(startScene(s, "low"), 4);
    case "safety-duplicate":
      return record(go(logMeal({ ...s, digits: "36" }), "home"), "דיווח נוסף · אין אישור למתן נוסף");
    case "safety-mismatch":
      return { ...s, readings: [...s.readings.slice(0, -3), 119, 119, 119] };
    case "safety-restart":
      return record({ ...s, manual: true, suspended: true }, "משאבה חלופית · היסטוריה חסרה");
    case "power":
      return record({ ...s, battery: 10 }, "סוללה חלשה בדוגמה", true);
    case "occlusion":
      return record({ ...s, supply: 40, suspended: true }, "חשד לחסימה · דוגמה", true);
    case "delivery":
      return record({ ...advance(startScene(s, "meal"), 7), suspended: true }, "הופסק מתן בהדגמה", true);
    case "family":
      return record(s, "התראת חיישן בהדגמה", true);
    case "change":
      return { ...s, supply: 8 };
    case "lost":
      return advance(connection(s, "missing"), 6);
    case "recovery":
    case "case-9": {
      // The first warning remains identifiable even after a later mode transition.
      const ticks = id === "minimed-780g" ? 48 : id === "omnipod-5" && topic === "case-9" ? 14 : 6;
      const gap = advance(connection(s, "missing"), ticks);
      return topic === "case-9" ? connection(gap, "recovered") : gap;
    }
    case "case-2":
      return connection(advance(connection(activity(s, "exercise"), "missing"), 7), "recovered");
    case "case-6":
    case "low":
      return advance(startScene(s, "low"), 9);
    case "extended":
      return id.startsWith("tandem") ? record(s, "בולוס ממושך · בוטל בדוגמה") : s;
    case "correction":
    case "case-1":
      return record(
        {
          ...s,
          mode: id.startsWith("tandem") ? "sleep" : "regular",
          readings: [...s.readings.slice(0, -4), 150, 162, 171, 177],
        },
        id.startsWith("tandem") ? "שינה · שינוי בזאל בדוגמה" : "התאמת בזאל בדוגמה",
      );
    case "case-5":
      return record(advance(startScene(s, "meal"), 7), "סקירת ארוחה · בוטלה לפני אישור");
    case "case-8":
      return record(advance(startScene(s, "meal"), 8), "תיקון ביוזמת משתמש · ללא רישום פחמימות");
    case "support":
    case "distress":
    case "handoff":
    case "duplicate":
    case "safety-distress":
    case "review":
    case "platform":
    case "case-12":
      return advance(go(logMeal({ ...s, digits: "36" }), "home"), 3);
    default:
      return s;
  }
}

// Expand semantic menu choices into the very same keys, rows and pages as InstrumentView.
// The resulting snapshots are also used for replay, hint recovery and checking the actual pump.
export function walkthrough(id: PumpId, topic: string) {
  // Safety cases rehearse the device skill from the corresponding lesson, after triage.
  const review = topic.replace(/^safety-/, "");
  const plan = exerciseFor(id, topic === "safety-delivery" ? topic : review);
  if (topic !== review) plan.goal = "לאחר המענה הקליני בלבד. " + plan.goal;
  const start = initial(id, topic);
  if (topic === "safety-duplicate") plan.goal = "לאחר הפנייה הדחופה והסדרת השגחה, בדקו מה נרשם ומה ידוע רק מדיווח.";
  let s = start;
  const steps: WalkStep[] = [];
  const mini = id === "minimed-780g",
    pod = id === "omnipod-5",
    mobi = id === "tandem-mobi",
    slim = id === "tandem-tslim";
  function push(control: string, label: string, after: Instrument) {
    steps.push({ control, label, after });
    s = after;
  }
  function press(key: Key, extra?: string) {
    const next = miniPress(s, key);
    const title =
      extra ??
      (next.screen === "menu" ? gridLabels[next.cursor] : next.screen === "carbs" ? next.digits + " g" : undefined);
    push(key, keyName[key] + (title ? " · " + title : ""), next);
  }
  for (const token of plan.path) {
    if (token === "back") {
      push("back", "חזרה", back(s));
      continue;
    }
    if (mini && token.startsWith("@")) {
      const pos = Number(token.slice(1));
      if (pos % 3 !== s.cursor % 3) press(pos % 3 === 0 ? "left" : "right");
      if (Math.floor(pos / 3) !== Math.floor(s.cursor / 3)) press(pos < 3 ? "up" : "down");
      press("select", gridLabels[pos]);
      continue;
    }
    if (s.screen === "panel") {
      const { rows, title } = menuFor(s);
      const index = rows.findIndex((r) => r.key === token);
      const row = rows[index];
      if (!row?.run) throw new Error([id, topic, title, token].join("/"));
      if (mini) {
        for (let i = s.cursor; i < index; i++) press("down", rows[i + 1]!.label);
        press("select", row.label);
      } else {
        if (slim && index >= s.cursor + 4) push("page-down", "▼ · העמוד הבא", { ...s, cursor: s.cursor + 4 });
        // Rebuild the action after paging so Back restores the displayed page.
        push(token, row.label, menuFor(s).rows[index]!.run!());
      }
      continue;
    }
    if (mini) {
      const explain =
        s.screen === "home"
          ? token === "up"
            ? "Status"
            : token === "right"
              ? "Time in Range"
              : token === "graph"
                ? "כפתור היהלום"
                : "תפריט"
          : s.screen === "graph"
            ? "6 hr"
            : s.screen === "exercise"
              ? "Start"
              : s.screen === "bolus"
                ? s.cursor
                  ? "סקירה"
                  : "Carbs"
                : undefined;
      press(token as Key, explain);
      continue;
    }
    switch (token) {
      case "menu":
        push(token, pod ? "☰ · תפריט" : "Options", openPanel(s, "options"));
        break;
      case "status":
        push(token, mobi ? "Settings" : "שורת המצב העליונה", openPanel(s, mobi ? "settings" : "status"));
        break;
      case "pump-status":
        push(token, "Current Status", openPanel(s, "status"));
        break;
      case "summary":
        push(token, "Time in Range", openPanel(s, "summary"));
        break;
      case "pod":
        push(token, "מידע אודות ה־Pod", go(s, "pod"));
        break;
      case "load":
        push(token, "ניהול Pod", openPanel(s, "load"));
        break;
      case "activity":
        push(token, "Actions", openPanel(s, "actions"));
        break;
      case "exercise":
      case "sleep":
        push(token, token === "exercise" ? "Exercise" : "Sleep", go(s, token));
        break;
      case "start":
        push(
          token,
          pod ? "המשך" : "Start",
          pod ? openPanel(s, "activityConfirm") : setMode(s, s.screen === "sleep" ? "sleep" : "exercise"),
        );
        break;
      case "graph":
        push(
          token,
          s.screen === "graph" ? "לחיצה נוספת על הגרף · 6 hr" : pod ? "תרשים חיישן" : "גרף החיישן",
          s.screen === "graph" ? { ...s, span: nextSpan(s.span) } : go(s, "graph"),
        );
        break;
      case "span-6":
        push(token, "6 hr", { ...s, span: 6 });
        break;
      case "bolus":
        push(token, pod ? "סמל הבולוס הסגול" : "Bolus", go(s, "bolus"));
        break;
      case "carbs":
        push(token, pod ? "פחמימות" : "Carbs", go(s, "carbs"));
        break;
      case "3":
      case "6":
        push(token, "הספרה " + token, digit(s, token));
        break;
      case "accept":
        push(token, "✓ · אישור פחמימות", go(s, "bolus"));
        break;
      case "review":
        push(token, mobi ? "Next" : pod ? "אישור · סקירה" : "✓ · סקירה", go(s, "review"));
        break;
      default:
        throw new Error([id, topic, s.screen, token].join("/"));
    }
  }
  return { ...plan, start, steps };
}
export function atStep(s: Instrument, target: Instrument) {
  return (
    s.id === target.id &&
    s.screen === target.screen &&
    s.cursor === target.cursor &&
    (s.screen !== "panel" || (s.panel === target.panel && s.editor?.key === target.editor?.key)) &&
    s.manual === target.manual &&
    s.suspended === target.suspended &&
    s.sensorStopped === target.sensorStopped &&
    s.mode === target.mode &&
    s.signal === target.signal &&
    s.digits === target.digits &&
    s.span === target.span &&
    (target.supply !== 100 || s.supply === target.supply) &&
    s.notice === target.notice &&
    s.selectedProfile === target.selectedProfile &&
    s.segment === target.segment &&
    s.selectedEvent?.minute === target.selectedEvent?.minute &&
    s.selectedEvent?.text === target.selectedEvent?.text
  );
}
