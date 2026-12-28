import Link from "next/link";
import { PageIntro } from "@/components/coast";
import { Icon } from "@/components/icon";
import { Paused } from "@/components/paused";
import { PumpPortrait } from "@/components/pump-shape";
import { SceneArt } from "@/components/scene-art";
import { REVIEWED } from "@/lib/pumps";
import { sensors } from "@/lib/sensors";
import { coverage } from "@/lib/israel";

export const metadata = { title: "חיישני סוכר ומשאבות אינסולין" };

export default function Sensors() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-7">
      <header className="flex items-center justify-between gap-8">
        <PageIntro label="ניטור סוכר רציף (CGM)">
          <h1>איזו משאבה עובדת עם החיישן שלי?</h1>
          <p>
            חיישן סוכר מודד את רמת הסוכר בנוזל שמתחת לעור. אפשר לראות אם הסוכר עולה, יורד או נשאר יציב.
            במצב אוטומטי המשאבה משתמשת בקריאות מהחיישן כדי להתאים את כמות האינסולין.
          </p>
        </PageIntro>
        <div className="hidden w-1/3 max-w-80 shrink-0 overflow-hidden rounded-3xl md:block">
          <SceneArt id="sensor" />
        </div>
      </header>
      <section className="grid gap-4" aria-labelledby="models">
        <div className="grid gap-2">
          <h2 id="models">חיישנים ומשאבות בהסדר עם מכבי</h2>
          <p>
            בדקו את שם הדגם על אריזת החיישן. זמן האתחול הוא הזמן שעובר עד שמקבלים קריאה ראשונה מחיישן חדש.
          </p>
        </div>
        <nav aria-label="מעבר לדגם החיישן" className="flex flex-wrap gap-x-4 lg:hidden">
          {sensors.map((sensor) => (
            <a key={sensor.id} className="link inline-flex min-h-11 items-center" href={"#" + sensor.id}>
              <bdi>{sensor.name}</bdi>
            </a>
          ))}
        </nav>
        <div className="grid gap-4 lg:grid-cols-3">
          {sensors.map((sensor) => (
            <article
              key={sensor.id}
              id={sensor.id}
              className="panel flex flex-col gap-4 target:border-brand target:ring-2 target:ring-brand"
            >
              <h3 className="text-2xl"><bdi>{sensor.name}</bdi></h3>
              <dl className="grid grid-cols-2 divide-x divide-brand/20 rounded-xl bg-mint py-3 text-center text-brand-deep">
                <div>
                  <dt className="text-sm">משך השימוש</dt>
                  <dd className="text-xl font-semibold">עד {sensor.days} ימים</dd>
                </div>
                <div>
                  <dt className="text-sm">זמן האתחול</dt>
                  <dd className="text-xl font-semibold">{sensor.warmup}</dd>
                </div>
              </dl>
              <div>
                <h4 className="font-medium">משאבות מתאימות</h4>
                <ul>
                  {sensor.pumps.map((pump) => (
                    <li key={pump.id}>
                      <Link className="flex min-h-12 items-center gap-3 text-brand-deep hover:underline" href={"/pumps/" + pump.id}>
                        <PumpPortrait pump={pump} className="h-10 w-9" />
                        <bdi>{pump.short}</bdi>
                        <span className="ms-auto"><Icon name="left" size={18} /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <p>{sensor.note}</p>
              <div className="mt-auto flex flex-wrap gap-x-4 border-t border-line pt-2 text-sm">
                <a className="link inline-flex min-h-11 items-center" href={sensor.wearSource}>
                  נתוני החיישן<span className="sr-only"> {sensor.name}</span>
                </a>
                <a className="link inline-flex min-h-11 items-center" href={sensor.manual}>
                  {sensor.manualLabel}<span className="sr-only"> {sensor.name}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="text-sm text-soft">
          <a className="link" href={coverage}>לרשימת הדגמים באתר מכבי</a> · נבדק ב־{REVIEWED}.
          בדקו עם צוות המרפאה איזה שילוב מתאים לכם ומה כלול בזכאות שלכם.
        </p>
      </section>
      <section className="panel grid gap-2">
        <h2>למה לפעמים יש הבדל בין קריאת החיישן לבדיקת סוכר מהאצבע?</h2>
        <p>
          שינוי ברמת הסוכר בדם יכול להופיע בחיישן באיחור של כמה דקות. שאלו את צוות המרפאה מתי לבדוק סוכר מהאצבע
          ומה לעשות אם ההרגשה שלכם לא תואמת את הקריאה בחיישן.
        </p>
        <a className="link justify-self-start" href="https://www.nhs.uk/tests-and-treatments/cgm-and-hcl-for-diabetes/">
          איך החיישן והמשאבה עובדים יחד (באנגלית)
        </a>
      </section>
      <div className="flex flex-wrap items-center gap-4">
        <Link className="btn btn-main" href="/compare?topic=sensor">להשוואה לפי משאבה <Icon name="left" /></Link>
        <Link className="btn btn-quiet" href="/israel">לתנאי הזכאות במכבי</Link>
        <p className="text-sm text-soft">המידע מיועד להיכרות וממתין לאישור הצוות הרפואי.</p>
      </div>
    </div>
  );
}
