import Link from "next/link";
import { Paused } from "@/components/paused";
import { Priorities } from "@/components/priorities";

export const metadata = { title: "האם משאבה מתאימה לי עכשיו?" };
const choices = [
  [
    "להמשיך בטיפול הנוכחי",
    "מה כבר עובד טוב בשגרה שלכם? אם אתם משתמשים בעט, אפשר לדבר עם הצוות על המשך הטיפול ועל הקשיים שהייתם רוצים לפתור.",
  ],
  [
    "לבדוק אפשרות של משאבה",
    "משאבה נותנת אינסולין לאורך היום והלילה. היא יכולה להחליף חלק גדול מהזריקות ולאפשר יותר גמישות. צריך ללמוד איך להשתמש בה ולהתרגל למכשיר על הגוף.",
  ],
  ["להחליט בהמשך", "אפשר לבקש הדגמה, לדבר עם מי שמשתמשים במשאבה ולקבוע מועד לשיחה נוספת. אין צורך לבחור דגם היום."],
];
const tradeoffs = [
  [
    "מה עדיין עושים בעצמנו?",
    "גם עם מערכת אוטומטית צריך ללמוד איך מדווחים על ארוחה, מחליפים ציוד ומגיבים להתראות. בקשו מהצוות להראות לכם מה נשאר באחריותכם.",
  ],
  [
    "איך ארגיש עם משאבה על הגוף?",
    "כדאי לנסות לשאת דגם להדגמה עם הבגדים הרגילים שלכם. אפשר לדבר בפרטיות על שינה, ספורט, מגע, אינטימיות ותחושות לגבי הגוף.",
  ],
  [
    "מה קורה בתקופת ההסתגלות?",
    "בררו מי ידריך אתכם, כמה זמן יידרש לתרגול ולמי פונים גם מחוץ לשעות המרפאה. אפשר לבקש ממישהו קרוב להצטרף להדרכה.",
  ],
  [
    "מה עושים במקרה של תקלה?",
    "הפסקה באספקת האינסולין עלולה להיות מסוכנת. לפני התחלת השימוש בקשו תוכנית גיבוי אישית והדרכה מהצוות. אין להסתמך על ההדמיה במצב אמיתי.",
  ],
  [
    "ואם ארצה להפסיק להשתמש במשאבה?",
    "בררו מראש איך מתאמים עם הצוות מעבר לטיפול אחר ומהם תנאי ההחזרה. אל תשנו את הטיפול לפי האתר.",
  ],
];
export default function Start() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-6">
      <header className="grid gap-3 max-w-3xl">
        <span className="kicker">לפני שבוחרים דגם</span>
        <h1>האם משאבה מתאימה לי עכשיו?</h1>
        <p className="text-lg">
          מה הייתם רוצים להקל בשגרה שלכם? זו נקודת פתיחה טובה לשיחה עם צוות הסוכרת. ההחלטה תלויה גם במצב הרפואי שלכם.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {choices.map(([title, copy]) => (
          <section key={title} className="panel grid content-start gap-3">
            <h2>{title}</h2>
            <p>{copy}</p>
          </section>
        ))}
      </div>
      <section className="grid gap-3">
        <h2>מה ישתנה בחיי היום־יום?</h2>
        {tradeoffs.map(([q, a]) => (
          <details key={q} className="panel">
            <summary className="cursor-pointer font-semibold text-brand-deep">{q}</summary>
            <p className="pt-2">{a}</p>
          </details>
        ))}
      </section>
      <Priorities phase="before" />
      <nav className="flex gap-3 flex-wrap">
        <Link href="/lab?day=1" className="btn btn-main">
          יום עם ארבע משאבות
        </Link>
        <Link className="btn btn-quiet" href="/family">
          שיחה במשפחה
        </Link>
        <Link className="btn btn-quiet" href="/israel">
          תנאי ניסיון ותמיכה
        </Link>
        <Link className="btn btn-quiet" href="/visit">
          הכנה לשיחה
        </Link>
      </nav>
      <p className="text-soft text-sm">
        חומר לימודי שממתין לאישור קליני. לקריאה נוספת באנגלית ·{" "}
        <a
          className="link"
          href="https://www.england.nhs.uk/wp-content/uploads/2024/01/PRN00250-decision-support-tool-making-a-decision-about-managing-type-1-diabetes-v2.pdf"
        >
          מדריך NHS לבחירת טיפול בסוכרת מסוג 1
        </a>{" "}
        ·{" "}
        <a className="link" href="https://www.nhs.uk/medicines/insulin/insulin-for-type-1-diabetes/">
          דרכים למתן אינסולין
        </a>
      </p>
    </div>
  );
}
