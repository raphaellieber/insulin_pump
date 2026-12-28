import { JourneyArt } from "@/components/journey-art";
import { PageIntro } from "@/components/coast";
import { Paused } from "@/components/paused";
import { allRecorded } from "@/lib/recording";
import recordings from "@/lib/recordings.json";
import type { Metadata } from "next";
import Link from "next/link";
import { LessonPlayer } from "@/components/lesson-player";
import { Icon } from "@/components/icon";
import { SCENES, TOPICS } from "@/lib/lesson";

export const metadata: Metadata = { title: "איך משאבת אינסולין עובדת? | elevenlabs.io" };

export default function Learn() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid items-start gap-8 lg:grid-cols-[1.55fr_1fr] lg:gap-11">
      <div className="flex items-center justify-between lg:col-span-2">
        <PageIntro label="סרטון היכרות"><h1>איך משאבת אינסולין עובדת?</h1></PageIntro>
        <JourneyArt art="video" className="hidden sm:block" />
      </div>
      <LessonPlayer voiced={allRecorded(SCENES,"",recordings)} />
      <section aria-labelledby="daily" className="grid gap-4">
        <h2 id="daily" className="scroll-mt-8">חיי היום־יום עם משאבה</h2>
        <div className="grid gap-3">
          {TOPICS.map((t) => (
            <details key={t.title} className="panel group !p-0 open:border-brand">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-lg font-medium hover:text-brand [&::-webkit-details-marker]:hidden">
                {t.title}
                <span aria-hidden="true" className="grid size-7 place-content-center rounded-full bg-mint text-2xl leading-none text-brand transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="grid gap-2 px-4 pb-4">{t.text.map((p) => <p key={p}>{p}</p>)}</div>
            </details>
          ))}
        </div>
        <Link href="/pumps" className="btn btn-main">מידע על כל משאבה</Link>
        <Link href="/compare" className="btn btn-quiet mt-2 justify-self-start">להשוואה בין המשאבות<Icon name="left"/></Link>
      </section>
    </div>
  );
}
