// Each unresolved row has one discussion owner. Shared suffixes cover all applicable pumps.
type Decision = {
  id: string;
  owner: "clinical" | "supplier" | "product";
  title: string;
  question: string;
  topics: string[];
};
export const decisions: Decision[] = [
  {
    id: "matching",
    owner: "clinical",
    title: "התאמה וחריגים",
    question:
      "מתי עוצרים את הבחירה ומתי מפנים לבירור? האם להשאיר את סף היומיים למיכל ואת החלוקה לפי 65 יחידות בשאלון? מי מברר נתונים חסרים או סותרים?",
    topics: ["rule/other-type", "rule/reservoir", "rule/dose-range", "rule/review-input"],
  },
  {
    id: "pregnancy",
    owner: "clinical",
    title: "היריון ותכנון היריון",
    question:
      "איך מטפלים בכל דגם באזהרה, בהיעדר מחקר או בהתוויה מותנית? מי מאמת את השילוב של גרסת התוכנה והחיישן ומחליט איך להמשיך?",
    topics: ["rule/pregnancy", "rule/planning"],
  },
  {
    id: "continuity",
    owner: "clinical",
    title: "הפסקת מתן וחזרה לשימוש",
    question:
      "מה מסבירים באתר על תקלה, הזרקה מחוץ למשאבה, ניתוק, נסיעה ובדיקות הדמיה? מה נשאר בתוכנית האישית? מי נותן מענה מחוץ לשעות הפעילות?",
    topics: ["topic/backup", "topic/auto", "system/recovery", "topic/water", "audio/water", "topic/sport", "topic/travel"],
  },
  {
    id: "teaching",
    owner: "clinical",
    title: "הדרכה בחיי היום־יום",
    question:
      "מה צריך להדגים בהחלפת ציוד, בארוחות ובהתראות לילה? מי אחראי בבית הספר? מי יבדוק את הבנת המטופלים ואת דוגמאות המזון והמנות עם הדיאטנית?",
    topics: ["topic/kids", "topic/meal", "topic/extended", "topic/change", "topic/sleep", "area/learn", "area/sensors", "area/carbs"],
  },
  {
    id: "followup",
    owner: "clinical",
    title: "אחריות למעקב",
    question:
      "האם לקבוע שיחות בימים 3, 7, 14, 25 ו־90? מי בודק את מועד ההחזרה ומטפל כשאין מענה? האם לסגור בקשות עזרה והדרכה בנפרד?",
    topics: ["area/clinic"],
  },
  {
    id: "skills",
    owner: "clinical",
    title: "הדמיה והכשרת צוות",
    question:
      "מה בטוח לתרגל בהדמיה, אילו פעולות דורשות תצפית במכשיר עצמו, ואילו שגיאות מחייבות הדרכה חוזרת? מי מאשר כשירות?",
    topics: ["area/lab", "area/staff"],
  },
  {
    id: "label",
    owner: "supplier",
    title: "MiniMed וחיישן Simplera Sync",
    question:
      "בקשו את העלון שבתוקף לשילוב שסופק בישראל. בררו בכתב את ההתוויות בהיריון ואת ההבדל בהנחיות על החדרה בבטן אצל מבוגרים.",
    topics: ["fact/pregnancy"],
  },
  {
    id: "target",
    owner: "supplier",
    title: "יעד זמני ב־MiniMed",
    question:
      "בקשו מהיצרן הבהרה בכתב לסתירה בין עמ׳ 161 ו־176 במדריך העברי לגבי תיקון אוטומטי בזמן יעד זמני. ציינו את הדגם וגרסת התוכנה.",
    topics: ["fact/automation", "fact/modes", "topic/sport", "audio/auto", "system/activity", "system/correction"],
  },
  {
    id: "safety",
    owner: "supplier",
    title: "נשיאה וסוללה",
    question: "האם הנחיות הגובה והודעת הבטיחות על הסוללה שפורסמו בארה״ב חלות גם על הדגמים שנמסרים בארץ?",
    topics: ["topic/wear", "topic/power"],
  },
  {
    id: "phone",
    owner: "supplier",
    title: "טלפון ושפת הממשק",
    question:
      "אילו טלפונים, שפות וגרסאות נתמכים בארץ? בדקו את האפליקציה והמכשיר בנפרד, כולל שיתוף, ביטול הרשאה ופעולות זמינות בלי טלפון.",
    topics: ["topic/phone", "rule/language"],
  },
  {
    id: "size",
    owner: "product",
    title: "גודל",
    question: "האם להציג מידות ואפשרויות נשיאה בלי להגדיר משאבה כקטנה לפי סף של 50 סמ״ק?",
    topics: ["rule/size"],
  },
  {
    id: "iphone",
    owner: "product",
    title: "זמינות אייפון",
    question: "כשאין כרגע אייפון, האם לסמן את Mobi לבירור במקום לפסול אותה בתיק? אפשר לשאול אם יהיה אייפון תואם בהמשך.",
    topics: ["rule/needs-phone"],
  },
  {
    id: "swim",
    owner: "product",
    title: "שחייה",
    question: "האם לשאול אם מעדיפים להישאר מחוברים או להתנתק, במקום להסיק זאת מתדירות השחייה?",
    topics: ["rule/water"],
  },
  {
    id: "workload",
    owner: "product",
    title: "עומס התפעול",
    question: "האם להציג תיקון אוטומטי כתכונה לבחירה ולהפסיק להסיק ממנו שהטיפול דורש פחות מעורבות?",
    topics: ["rule/intervention"],
  },
];
export function discussionFor(id: string, route: string) {
  const topic = id.split("/").slice(-2).join("/");
  return decisions.find((d) => d.owner === route && d.topics.includes(topic));
}
