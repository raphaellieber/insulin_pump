import { JourneyArt } from "@/components/journey-art";
import { PUMPS } from "@/lib/pumps";
import { Paused } from "@/components/paused";
import { allRecorded } from "@/lib/recording";
import recordings from "@/lib/recordings.json";
import type { Metadata } from "next";
import Link from "next/link";
import { LessonPlayer } from "@/components/lesson-player";
import { Icon } from "@/components/icon";
import { SCENES, TOPICS } from "@/lib/lesson";

export const metadata: Metadata = { title: "איך משאבת אינסולין עובדת?" };

export default async function Learn({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const returning = (await searchParams).from === "questionnaire";
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid items-start gap-4 !pt-4 sm:gap-8 lg:grid-cols-[1.55fr_1fr] lg:gap-11">
      <div className="flex items-center justify-between lg:col-span-2">
        <h1 className="max-sm:!text-2xl">איך משאבת אינסולין עובדת?</h1>
        <JourneyArt art="video" className="hidden sm:block" />
      </div>
      <div className="grid gap-4">
        {returning && (
          <Link href="/questionnaire" className="action-link">
            חזרה לשאלון <Icon name="left" />
          </Link>
        )}
        <LessonPlayer voiced={allRecorded(SCENES, "", recordings)}>
          <Link href={returning ? "/questionnaire" : "/compare"} className="btn btn-main lesson-next">
            {returning ? "חזרה לשאלון" : "להשוואת המשאבות"} <Icon name="left" />
          </Link>
        </LessonPlayer>
      </div>
      <section aria-labelledby="daily" className="grid gap-4">
        <h2 id="daily" className="scroll-mt-8">
          חיי היום־יום עם משאבה
        </h2>
        <div className="grid gap-3">
          {TOPICS.map((t) => (
            <details key={t.title} className="panel group !p-0 open:border-brand">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-lg font-medium hover:text-brand [&::-webkit-details-marker]:hidden">
                {t.title}
                <span
                  aria-hidden="true"
                  className="grid size-7 place-content-center rounded-full bg-mint text-2xl leading-none text-brand transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <div className="grid gap-2 px-4 pb-4">
                {t.text.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {t.title === "תקלה וגיבוי" && (
                  <>
                    <h3>מה בודקים בכל דגם?</h3>
                    {PUMPS.map((pump) => (
                      <Link key={pump.id} className="action-link" href={"/pumps/" + pump.id + "#backup"}>
                        <bdi>{pump.short}</bdi> <Icon name="left" />
                      </Link>
                    ))}
                  </>
                )}
                {t.title === "מקלחת, בריכה וים" && (
                  <Link href="/compare?topic=water" className="action-link">
                    להשוואה בנושא שחייה ומים <Icon name="left" />
                  </Link>
                )}
              </div>
            </details>
          ))}
        </div>
        <Link href="/pumps" className="action-link">
          למדריכים ולתרגול בכל דגם <Icon name="left" />
        </Link>
      </section>
    </div>
  );
}
