import { DeviceArt } from "@/components/device-art";
import { Icon } from "@/components/icon";
import { Paused } from "@/components/paused";
import { allRecorded } from "@/lib/recording";
import recordings from "@/lib/recordings.json";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PumpPortrait, SizeLineup } from "@/components/pump-shape";
import { PumpStory } from "@/components/pump-story";
import { SCENE_IDS, TOPICS, type Topic, type TopicId } from "@/lib/guide-types";
import { GUIDES } from "@/lib/guides";
import { FACTS, type FactId } from "@/lib/pump-types";
import { PUMPS, REVIEWED, SENSOR_PAIRING, findPump } from "@/lib/pumps";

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
  const scenes = SCENE_IDS.map(id=>({id,...guide.scenes[id]}));
  const voiced = allRecorded(scenes,pump.id+"/",recordings);
  return (
    <article className="wrap grid max-w-6xl gap-10 guide">
      <header className="guide-hero">
        <div className="grid gap-3">
          <Link href="/compare" className="action-link justify-self-start"><Icon name="compare" size={18} />להשוואה בין המשאבות</Link>
          <h1>{pump.name.split(" עם ").map((part, index) => <span key={part}>{index > 0 && " עם "}<bdi>{part}</bdi></span>)}</h1>
          <p className="text-lg text-soft">{pump.tagline}</p>
          <div className="flex flex-wrap items-center gap-4"><Link className="btn btn-main" href={"/pumps/"+pump.id+"/practice"}>להתנסות במשאבה<Icon name="left" size={18} /></Link><Link className="btn btn-quiet" href={"/pumps/"+pump.id+"/practice#free"}>לסימולטור</Link><Link className="link" href="/pumps">לכל המשאבות</Link></div>
        </div>
        <DeviceArt pump={pump} />
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-2">
          <PumpStory pump={pump} voiced={voiced} scenes={scenes} />
          {voiced && <p className="text-sm text-soft">קריינות ממוחשבת בקול של נועם · <bdi>elevenlabs.io</bdi></p>}
        </div>
        <div className="grid gap-5 guide-points">
          <Points title="אולי תתאים לכם אם" items={guide.fits} />
          <Points title="אולי פחות תתאים לכם אם" items={guide.consider} />
        </div>
      </div>

      <section aria-labelledby="life" className="grid gap-4">
        <div className="grid gap-1">
          <h2 id="life">איך נראים החיים איתה?</h2>
          <p className="text-sm text-soft">{guide.basis} המידע כאן נועד להיכרות ולא מחליף הדרכה. הצוות הרפואי עדיין לא אישר אותו.</p>
        </div>
        <div className="grid items-start gap-3 md:grid-cols-2">
          {(Object.keys(TOPICS) as TopicId[]).map((id) => <TopicCard key={id} title={TOPICS[id]} topic={guide.topics[id]} />)}
        </div>
      </section>

      <section aria-labelledby="size" className="panel grid gap-6">
        <h2 id="size">מה הגודל שלה?</h2>
        <SizeLineup pumps={[pump]} />
      </section>


      <section aria-labelledby="facts" className="grid gap-4">
        <h2 id="facts">נתוני המשאבה</h2>
        <dl className="panel grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-brand-deep">{FACTS.sensor}</dt>
            <dd>
              <ul className="my-1 flex flex-wrap gap-2">
                {SENSOR_PAIRING[pump.id].map((s) => <li key={s} className="tag !text-base"><bdi>{s}</bdi></li>)}
              </ul>
              <p>{pump.facts.sensor.text}</p><a href={pump.facts.sensor.source} className="link text-sm" target="_blank" rel="noreferrer">לפי דף הזכאות של מכבי</a>
            </dd>
          </div>
          {(Object.keys(FACTS) as FactId[]).filter((f) => f !== "sensor").map((f) => (
            <div key={f}>
              <dt className="font-semibold text-brand-deep">{FACTS[f]}</dt>
              <dd>
                {pump.facts[f].text}
                {pump.facts[f].verify && <span className="tag tag-warn ms-2">{pump.facts[f].verify}</span>}{" "}
                <a href={pump.facts[f].source} className="link text-sm" target="_blank" rel="noreferrer">מקור<span className="sr-only">: {FACTS[f]}</span></a>
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-soft">
          הספק בישראל: {pump.supplier.name}, <bdi>{pump.supplier.phone}</bdi>. עדכון אחרון ב־{REVIEWED}. הצוות הרפואי עדיין לא אישר אותם.
        </p>
      </section>

      <nav aria-label="עוד משאבות להכיר" className="no-print grid gap-3">
        <h2>עוד משאבות להכיר</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {PUMPS.filter((p) => p.id !== pump.id).map((p) => (
            <li key={p.id}>
              <Link href={`/pumps/${p.id}`} className="panel flex items-center gap-3 !p-3 hover:border-brand">
                <PumpPortrait pump={p} className="h-14 w-16 shrink-0" /><bdi className="font-semibold">{p.short}</bdi>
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
        {items.map((text) => <li key={text} className="flex gap-2.5"><span aria-hidden="true" className="mt-2.5 size-2 shrink-0 rounded-full bg-sun" />{text}</li>)}
      </ul>
    </section>
  );
}

function TopicCard({ title, topic }: { title: string; topic: Topic }) {
  return (
    <details className="panel group !p-0 open:border-brand">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="grid gap-1">
          <span className="text-lg font-medium group-hover:text-brand">{title}</span>
          <span className="text-soft">{topic.short}</span>
          {topic.verify && <span className="tag tag-warn justify-self-start">{topic.verify}</span>}
        </span>
        <span aria-hidden="true" className="grid size-7 shrink-0 place-content-center rounded-full bg-mint text-2xl leading-none text-brand transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="grid gap-2 px-4 pb-4">
        {topic.more.map((p) => <p key={p}>{p}</p>)}
        <p className="flex flex-wrap gap-3 text-sm">
          {topic.sources.map((s, i) => <a key={s} href={encodeURI(s)} className="link" target="_blank" rel="noreferrer">{topic.sources.length > 1 ? `מקור ${i + 1}` : "מקור"}<span className="sr-only">: {title}</span></a>)}
        </p>
      </div>
    </details>
  );
}
