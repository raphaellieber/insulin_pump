import { JourneyArt } from "@/components/journey-art";
import { SectionTitle, Sunrise } from "@/components/coast";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SizeLineup } from "@/components/pump-shape";
import { openPilot } from "@/lib/pilot";
import { PUMPS } from "@/lib/pumps";
import styles from "./home.module.css";
import sunlight from "./carbs/images/sunlight.webp";
import plates from "./carbs/images/meals.webp";

export const dynamic = "force-dynamic";

export default function Home() {
  const demo = openPilot();
  const STEPS = [
    {
      title: "לומדים איך זה עובד",
      text: "סרטון קצר עם קריינות ותשובות לשאלות מחיי היום־יום.",
      art: "video",
      href: "/learn",
      link: "לסרטון",
    },
    {
      title: "משווים משאבות",
      text: "ארבע משאבות זו לצד זו לפי גודל, חיישן, עמידות במים ועוד.",
      art: "pumps",
      href: "/compare",
      link: "להשוואה",
    },
    {
      title: demo ? "שאלון לדוגמה למבוגרים" : "עונים על השאלון",
      text: "מזהים מה חשוב לכם ומכינים שאלות לפגישה במרפאה.",
      art: "clipboard",
      href: "/questionnaire",
      link: "לשאלון",
    },
  ] as const;
  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <div className="wrap">
          <div className={styles.intro}>
            <div className="kicker">
              <Sunrise />
              בוחרים יחד עם צוות המרפאה
            </div>
            <h1>
              איזו משאבת אינסולין{" "}
              <br />
              מתאימה{" "}
              <span>
                לחיים שלכם?
                <svg viewBox="0 0 346 22" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">
                  <path d="M2 15C65 0 233-5 331 10L346 16C246 7 107 9 5 22Z" />
                  <path d="M73 19Q216 1 333 21Q210 11 73 19" />
                </svg>
              </span>
            </h1>
            <p>משאבת אינסולין היא מכשיר קטן שנושאים על הגוף. היא מזרימה אינסולין מתחת לעור לאורך היום והלילה.</p>
            <div className={styles.actions}>
              <Link href="/learn" className="btn btn-main">
                <Icon name="play" />
                איך משאבה עובדת? · כדקה
              </Link>
              <Link href="/compare" className={styles.watch}>
                כבר מכירים? להשוואה <Icon name="left" size={19} />
              </Link>
            </div>
          </div>
        </div>
        <div className={styles.art}>
          <Image src={sunlight} alt="" fill unoptimized placeholder="blur" preload />
          <svg className={styles.sweep} viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">
            <path d="M131 -2C-65 223 290 341 6 603H303V-2Z" fill="currentColor" />
            <path d="M108 -4C-86 228 268 338 -20 606" stroke="#fff8df" strokeWidth="2" fill="none" />
          </svg>
        </div>
        <svg className={styles.wave} viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 18C310 109 590 -14 897 20S1210 76 1440 16V71H0Z" fill="white" />
        </svg>
      </section>

      <div className="wrap">
        <section className="grid gap-4 py-6">
          <h2>מאיפה תרצו להתחיל?</h2>
          <nav aria-label="מסלולים באתר" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["/start","האם משאבה מתאימה לי עכשיו?","אפשר גם להמתין או להמשיך בטיפול הנוכחי"],
              ["/lab","ארבע משאבות בתרגול אחד","צופים בהדגמה ומנסים בעצמכם"],
              ["/lab?day=1","יום עם משאבה","מהבוקר ועד הלילה, לפי סדר היום שלכם"],
              ["/family","משפחה ומלווים","משווים העדפות ומתכננים יחד"],
              ["/visit","דף לפגישה","בוחרים שאלות ומסכמים מה גיליתם"],
              ["/israel","מידע לחברי מכבי","זכאות, ציוד, תקופת ניסיון ותמיכה"],
            ].map(([url,title,copy],i)=><Link href={url!} key={url} className={"rounded-3xl p-5 grid gap-2 hover:underline "+(["bg-sun-pale","bg-mint","bg-[#ffebdc]"][i%3])}>
              <strong className="flex items-center justify-between gap-2 text-brand-deep text-xl">{title}<Icon name="left"/></strong><span>{copy}</span>
            </Link>)}
          </nav>
        </section>
        <a href="/carbs" className={styles.carbs}>
          <Image src={plates} alt="" unoptimized placeholder="blur" loading="eager" />
          <div>
            <h2>מחשבון פחמימות</h2>
            <p>כמה פחמימות יש בארוחה? בחרו מזונות וכמויות או הזינו נתונים מהתווית.</p>
          </div>
          <span className="btn btn-main">למחשבון <Icon name="left" size={19} /></span>
        </a>
        <section aria-labelledby="steps" className={styles.steps}>
          <SectionTitle>
            <h2 id="steps">שלושה צעדים לבחירה</h2>
          </SectionTitle>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.art}>
                <Link href={s.href}>
                  <span className={styles.number}>שלב {i + 1}</span>
                  <JourneyArt art={s.art} className={styles.stepArt} card />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <span className={styles.action}>
                    {s.link}
                    <Icon name="left" size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="sizes" className={styles.sizes}>
          <div>
            <SectionTitle>
              <h2 id="sizes">מה הגודל של כל משאבה?</h2>
            </SectionTitle>
            <p>כרטיס אשראי ליד כל הדגמים עוזר לדמיין את הגודל שלהם בכיס או על הגוף.</p>
          </div>
          <Link className="action-link" href="/pumps">
            למדריכים ולתרגול בכל דגם <Icon name="left" />
          </Link>
          <SizeLineup pumps={PUMPS} />
          <Link href="/compare?topic=size" className="btn btn-main">
            להשוואת גודל ומשקל <Icon name="left" />
          </Link>
        </section>
      </div>
    </div>
  );
}
