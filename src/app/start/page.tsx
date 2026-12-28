import Link from "next/link";
import { Paused } from "@/components/paused";
import { Priorities } from "@/components/priorities";

export const metadata = { title: "האם משאבה מתאימה לי עכשיו?" };
const choices = [
  [
    "להמשיך בטיפול הנוכחי",
    "אם אתם משתמשים בעט אינסולין, מה נוח לכם בשגרה הזו? העט נשאר בתיק בין ההזרקות. מצד שני, כל מנה דורשת זריקה, גם כשאוכלים מחוץ לבית.",
  ],
  [
    "לבדוק אפשרות של משאבה",
    "משאבה נותנת אינסולין לאורך היום והלילה. היא יכולה להחליף חלק גדול מהזריקות ולאפשר יותר גמישות. צריך ללמוד איך להשתמש בה ולהתרגל למכשיר על הגוף.",
  ],
  [
    "להחליט בהמשך",
    "אפשר לנסות כאן ארוחה לדוגמה בארבע משאבות ולראות כמה פעולות נדרשות בכל אחת. אין צורך לבחור דגם היום.",
  ],
];
const tradeoffs = [
  {
    question: "מה עדיין עושים בעצמנו?",
    answer: "במצב אוטומטי המשאבה מתאימה את מתן האינסולין לפי נתוני החיישן. לפני ארוחה אתם מעריכים כמה פחמימות תאכלו, מזינים את הכמות ובודקים את הצעת המחשבון לפני האישור. אתם גם מחליפים ציוד ומגיבים להתראות.",
    href: "/lab",
    label: "לתרגול ארוחה בארבע משאבות",
  },
  {
    question: "איך ארגיש עם משאבה על הגוף?",
    answer: "משאבה עם צינורית אפשר לשאת בכיס או להצמיד לבגד. בדגם בלי צינורית המשאבה עצמה צמודה לעור. עם דגם להדגמה נסו לשבת, להתכופף ולשכב על הצד שבו אתם ישנים. משהו לוחץ או מושך?",
    href: "/lab?scenario=wear",
    label: "להשוואת דרכי הנשיאה",
  },
  {
    question: "מה קורה בתקופת ההסתגלות?",
    answer: "בהדרכה לומדים לחבר את המשאבה, לדווח על ארוחה ולזהות התראות. בהתחלה כדאי להחזיק את הציוד להחלפה במקום קבוע ולרשום בנפרד מתי מחליפים את החיישן ומתי את ציוד המשאבה. המועדים לא תמיד חופפים.",
    href: "/lab?scenario=change",
    label: "לתרגול החלפת ציוד לפי דגם",
  },
  {
    question: "מה עושים במקרה של תקלה?",
    answer: "אם יש חשש שאספקת האינסולין נפסקה, פעלו מיד לפי תוכנית הגיבוי האישית שלכם. אם אין לכם תוכנית או שלא ברור איך לפעול, פנו מיד לעזרה רפואית. הסוכר עלול לעלות במהירות. אל תחכו למענה טכני ואל תסתמכו על ההדמיה.",
    preparation: "לפני שמתחילים להשתמש במשאבה, ודאו שיש לכם תוכנית גיבוי כתובה וציוד להזרקה בהישג יד.",
    href: "/israel#support",
    label: "למספרי התמיכה הטכנית לפי דגם",
  },
  {
    question: "ואם ארצה להפסיק להשתמש במשאבה?",
    answer: "אפשר לחזור להזרקות. לפני שמפסיקים, מתכננים עם צוות הסוכרת מתי להזריק ובאיזה מינון כדי לשמור על רצף הטיפול. במכבי תקופת הניסיון היא 30 יום. להחזרה בתקופה זו מודיעים לספק בכתב ומתאמים איסוף.",
    href: "/israel#returns",
    label: "להוראות ולטופס ההחזרה של מכבי",
  },
];
export default function Start() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-6">
      <header className="grid gap-3 max-w-3xl">
        <span className="kicker">לפני שבוחרים דגם</span>
        <h1>האם משאבה מתאימה לי עכשיו?</h1>
        <p className="text-lg">
          חשבו על אתמול. מתי הייתם שמחים לחסוך זריקה? מתי משאבה על הגוף הייתה מפריעה לכם?
          כאן תוכלו להשוות בין האפשרויות ולסמן מה חשוב לכם. ההתאמה תלויה גם במצב הרפואי שלכם.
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
        {tradeoffs.map(({ question, answer, preparation, href, label }) => (
          <details key={question} className="panel">
            <summary className="cursor-pointer font-semibold text-brand-deep">{question}</summary>
            <p className="pt-2 max-w-4xl text-pretty">{answer}</p>
            {preparation && <p className="pt-2 max-w-4xl text-pretty">{preparation}</p>}
            <Link className="link inline-block pt-2" href={href}>
              {label}
            </Link>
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
        <a className="link" href="https://www.nhs.uk/tests-and-treatments/cgm-and-hcl-for-diabetes/">
          איך החיישן והמשאבה עובדים יחד
        </a>{" "}
        ·{" "}
        <a className="link" href="https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/what-do-if-my-pump-breaks">
          תקלה במשאבה ותוכנית גיבוי
        </a>
      </p>
    </div>
  );
}
