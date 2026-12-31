import { GuideLinks } from "@/components/guide-links";
import { DeviceArt } from "@/components/device-art";
import { Icon } from "@/components/icon";
import { Paused } from "@/components/paused";
import { recordedScenes } from "@/lib/recording";
import recordings from "@/lib/recordings.json";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PumpPortrait, SizeLineup } from "@/components/pump-shape";
import { PumpStory } from "@/components/pump-story";
import { SCENE_IDS, TOPICS, type Topic, type TopicId } from "@/lib/guide-types";
import { GUIDES } from "@/lib/guides";
import { FACTS, type FactId } from "@/lib/pump-types";
import { PUMPS, REVIEWED, SENSOR_PAIRING, sensorWearSources, findPump } from "@/lib/pumps";
import { TSLIM_LANGUAGES } from "@/lib/systems";
import { sensors } from "@/lib/sensors";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PUMPS.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findPump((await params).id)?.name };
}

export default async function PumpPage({ params }: Props) {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  const pump = findPump((await params).id) ?? notFound();
  const guide = GUIDES[pump.id];
  const overview = {
    "omnipod-5": "המשאבה מודבקת לעור בלי צינורית. מפעילים אותה בשלט נפרד שצריך לקחת איתכם לארוחות.",
    "tandem-mobi": "אפשר לשאת את המשאבה בכיס, או להצמיד אותה לגוף בעזרת מדבקת patch. יש לה צינורית, וכדי להפעיל את האפליקציה צריך אייפון.",
    "tandem-tslim":
      "את המשאבה עם הצינורית נושאים בכיס או על החגורה. מפעילים אותה במסך המגע. אפשר לצפות בנתונים ולתת בולוס דרך הטלפון. הממשק לא בעברית. אפשר לבחור בין השפות: " + TSLIM_LANGUAGES + ".",
    "minimed-780g":
      "את המשאבה עם הצינורית נושאים בכיס או על החגורה. מפעילים אותה בכפתורים. בטלפון אפשר לראות נתונים אבל אי אפשר לתת אינסולין.",
  };
  const scenes = SCENE_IDS.map((id) => ({ id, ...guide.scenes[id] }));
  const voiced = recordedScenes(scenes, pump.id + "/", recordings);
  return (
    <article className="wrap grid max-w-6xl gap-10 guide">
      <header className="guide-hero">
        <div className="grid gap-3">
          <p className="text-sm font-medium text-soft">מדריך להיכרות בלבד · טרם אושר על ידי הצוות הרפואי</p>
          <h1>
            {pump.name.split(" עם ").map((part, index) => (
              <span key={part}>
                {index > 0 && " עם "}
                <bdi>{part}</bdi>
              </span>
            ))}
          </h1>
          <p className="text-lg text-soft">{overview[pump.id]}</p>
          <div className="flex flex-wrap items-center gap-x-3">
            <span className="font-medium">חיישנים בהסדר עם מכבי</span>
            {sensors.filter((sensor) => SENSOR_PAIRING[pump.id].includes(sensor.name)).map((sensor) => (
              <a key={sensor.id} className="link inline-flex min-h-11 items-center gap-1" href={"/sensors#" + sensor.id}>
                <bdi>{sensor.name}</bdi> <Icon name="left" size={16} />
              </a>
            ))}
          </div>
          {pump.tubeless && <p>כדי שהגוף לא יחסום את התקשורת, החיישן והמשאבה צריכים להיות באותו צד של הגוף. לזה קוראים ״קו ראייה״.</p>}
          <GuideLinks />
          <div className="flex flex-wrap items-center gap-4">
            <Link prefetch={false} className="btn btn-main" href={"/pumps/" + pump.id + "/practice"}>
              סימולטור והדגמות
              <Icon name="left" size={18} />
            </Link>
            <Link className="link" href="/compare">
              להשוואה
            </Link>
          </div>
        </div>
        <DeviceArt pump={pump} />
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-2">
          <PumpStory pump={pump} voiced={voiced} scenes={scenes} />
          {voiced.length > 0 && (
            <p className="text-sm text-soft">
              קריינות ממוחשבת בקול של נועם · <bdi>elevenlabs.io</bdi>
            </p>
          )}
        </div>
        <details className="guide-points">
          <summary className="panel font-semibold">מה יכול להתאים לכם ומה פחות?</summary>
          <div className="mt-3 grid gap-3">
            <Points title="אולי תתאים לכם אם" items={guide.fits} />
            <Points title="אולי פחות תתאים לכם אם" items={guide.consider} />
          </div>
        </details>
      </div>

      <section aria-labelledby="life" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="life">איך נראים החיים איתה?</h2>
          <p className="text-sm text-soft">{guide.basis} המידע כאן נועד להיכרות ולא מחליף הדרכה. הצוות הרפואי עדיין לא אישר אותו.</p>
        </div>
        <div className="grid items-start gap-3 md:grid-cols-2">
          {(Object.keys(TOPICS) as TopicId[]).map((id) => (
            <TopicCard key={id} model={pump.short} id={id} title={TOPICS[id]} topic={guide.topics[id]} />
          ))}
        </div>
      </section>

      <details className="panel" id="size">
        <summary className="font-semibold">מה הגודל שלה?</summary>
        <SizeLineup pumps={[pump]} />
      </details>
      <details id="facts" className="panel">
        <summary className="font-semibold">נתוני המשאבה ומקורות המידע</summary>
        <dl className="panel grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-brand-deep">{FACTS.sensor}</dt>
            <dd>
              <ul className="my-1 flex flex-wrap gap-2">
                {SENSOR_PAIRING[pump.id].map((s) => (
                  <li key={s} className="tag !text-base">
                    <bdi>{s}</bdi>
                  </li>
                ))}
              </ul>
              <p>{pump.facts.sensor.text}</p>
              <a href={pump.facts.sensor.source} className="link text-sm" target="_blank" rel="noreferrer">
                שילובי החיישנים לפי מכבי
              </a>
              {sensorWearSources[pump.id].map(([name, url]) => (
                <a key={name} className="link text-sm block" href={url} target="_blank" rel="noreferrer">
                  משך השימוש בחיישן <bdi>{name}</bdi>
                </a>
              ))}
            </dd>
          </div>
          {(Object.keys(FACTS) as FactId[])
            .filter((f) => f !== "sensor")
            .map((f) => (
              <div key={f}>
                <dt className="font-semibold text-brand-deep">{FACTS[f]}</dt>
                <dd>
                  {pump.facts[f].text}
                  {pump.facts[f].verify && <span className="tag tag-warn ms-2">{pump.facts[f].verify}</span>}{" "}
                  {f === "pregnancy" && guide.pregnancy && (
                    <>
                      <span className="mt-1 block">{guide.pregnancy.text}</span>
                      <a href={guide.pregnancy.source} className="link text-sm me-3" target="_blank" rel="noreferrer">
                        למדריך היצרן
                      </a>
                    </>
                  )}
                  <a href={pump.facts[f].source} className="link text-sm" target="_blank" rel="noreferrer">
                    מקור<span className="sr-only">: {FACTS[f]}</span>
                  </a>
                </dd>
              </div>
            ))}
        </dl>
        <p className="text-sm text-soft">
          הספק בישראל: {pump.supplier.name}, <bdi>{pump.supplier.phone}</bdi>. עדכון אחרון ב־{REVIEWED}. הצוות הרפואי עדיין לא אישר
          אותם.
        </p>
      </details>
      <Link href="/compare" className="btn btn-main justify-self-center">
        להשוואת המשאבות <Icon name="left" />
      </Link>
      <nav aria-label="עוד משאבות להכיר" className="no-print grid gap-3">
        <h2>עוד משאבות להכיר</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {PUMPS.filter((p) => p.id !== pump.id).map((p) => (
            <li key={p.id}>
              <Link href={`/pumps/${p.id}`} className="panel flex items-center gap-3 !p-3 hover:border-brand">
                <PumpPortrait pump={p} className="h-14 w-16 shrink-0" />
                <bdi className="font-semibold">{p.short}</bdi>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="panel grid gap-2">
      <h2 className="!text-xl">{title}</h2>
      <ul className="grid gap-2">
        {items.map((text) => (
          <li key={text} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-2.5 size-2 shrink-0 rounded-full bg-sun" />
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TopicCard({ id, title, topic, model }: { id: TopicId; title: string; topic: Topic; model: string }) {
  return (
    <details id={id} className="panel group !p-0 open:border-brand">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="grid gap-1">
          <span className="text-lg font-medium group-hover:text-brand">{title}</span>

          {topic.verify && <span className="tag tag-warn justify-self-start">{topic.verify}</span>}
        </span>
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-content-center rounded-full bg-mint text-2xl leading-none text-brand transition-transform group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="grid gap-2 px-4 pb-4">
        <p className="text-brand-deep font-semibold">
          <bdi>{model}</bdi> · מדריך להיכרות בלבד, טרם אושר על ידי הצוות הרפואי
        </p>
        <p className="font-medium">{topic.short}</p>
        {topic.more.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {id === "water" && (
          <div className="grid gap-1 justify-items-start">
            <a className="action-link" href="#kids">
              למידע לילדים ולמשפחה
            </a>
            <Link className="action-link" href="/compare?topic=water">
              להשוואת המשאבות במים
            </Link>
          </div>
        )}
        <p className="flex flex-wrap gap-3 text-sm">
          {topic.sources.map((s, i) => (
            <a key={s} href={encodeURI(s)} className="link" target="_blank" rel="noreferrer">
              {topic.sources.length > 1 ? `מקור ${i + 1}` : "מקור"}
              <span className="sr-only">: {title}</span>
            </a>
          ))}
        </p>
      </div>
    </details>
  );
}
