import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SizeLineup } from "@/components/pump-shape";
import { PUMPS } from "@/lib/pumps";
import styles from "./home.module.css";

const STEPS = [
  { title: "לומדים איך זה עובד", text: "סרטון קצר עם קריינות ותשובות לשאלות מחיי היום־יום.", art: "video", href: "/learn", link: "לסרטון" },
  { title: "משווים משאבות", text: "ארבע משאבות זו לצד זו לפי גודל, חיישן, עמידות במים ועוד.", art: "pumps", href: "/compare", link: "להשוואה" },
  { title: "עונים על השאלון", text: "עם שם משתמש מהמרפאה תוכלו לענות על השאלון ולראות איך כל משאבה מתאימה לכם.", art: "clipboard", href: "/questionnaire", link: "לשאלון" },
];

export default function Home() {
  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <div className="wrap">
          <div className={styles.intro}>
            <h1>איזו משאבת אינסולין<br/> מתאימה <span>לחיים שלכם?
              <svg viewBox="0 0 324 18" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 13Q132 -8 315 7Q329 10 319 12Q172 5 4 17Z" fill="#ffb939"/>
                <path d="M11 17Q189 1 309 15" fill="none" stroke="#ffb939" strokeWidth="2"/>
              </svg>
            </span></h1>
            <p>משאבה מחליפים רק פעם בכמה שנים, ולכן כדאי לבחור בנחת. כאן תוכלו להכיר את האפשרויות ולהבין מה חשוב לכם, עוד לפני הפגישה עם הצוות.</p>
            <div className={styles.actions}>
              <Link href="/learn" className="btn btn-main"><Icon name="play" size={23}/>איך משאבה עובדת</Link>
              <Link href="/pumps" className="btn btn-quiet">מידע על המשאבות</Link>
              <Link href="/compare" className="btn btn-quiet"><Icon name="compare"/>השוואת משאבות</Link>
            </div>
          </div>
        </div>
        <Image className={styles.coast} src="/coast.webp" width={1536} height={1024} alt=""
          sizes="(max-width: 800px) 110vw, 64vw" preload />
        <svg className={styles.wave} viewBox="0 0 1440 51" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 9C380 84 750 -22 1090 13Q1300 34 1440 6V51H0Z" fill="white"/>
        </svg>
      </section>

      <div className="wrap">
        <section aria-labelledby="steps" className={styles.steps}>
          <h2 id="steps">שלושה צעדים לפני הפגישה</h2>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.art}>
                <Link href={s.href}>
                  <span className={styles.number}>{i + 1}</span>
                  <span className={`spot block spot-${s.art}`} aria-hidden="true" />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <span className={styles.action}>
                    {s.link}
                    <Icon name="left" size={18}/>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="sizes" className={styles.sizes}>
          <h2 id="sizes">מה הגודל של כל משאבה?</h2>
          <SizeLineup pumps={PUMPS} />
          <Link href="/compare" className="btn btn-quiet">להשוואה המלאה <Icon name="left"/></Link>
        </section>
      </div>
    </div>
  );
}
