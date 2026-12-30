import Link from "next/link";
import { openPilot } from "@/lib/pilot";
import { Paused } from "@/components/paused";
import type { Metadata } from "next";
import { CompareTable } from "@/components/compare-table";
import { SizeLineup } from "@/components/pump-shape";
import { PUMPS, TIME_IN_RANGE } from "@/lib/pumps";

export const metadata: Metadata = { title: "השוואה בין משאבות אינסולין" };

export default async function Compare({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-7 comparison">
      <CompareTable pumps={PUMPS} heading initialTopic={topic} />
      <section className="panel grid gap-4" id="outcomes" aria-labelledby="outcomes-title">
        <div className="grid gap-1">
          <h2 id="outcomes-title">כמה מהזמן הסוכר בטווח?</h2>
          <p>״זמן בטווח״ הוא אחוז הזמן שבו הסוכר היה בין 70 ל־180 מ״ג/ד״ל. כאן רואים אותו בתחילת המחקר ואחרי תקופת שימוש במשאבה.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PUMPS.map((p) => {
            const { before, after, who, source } = TIME_IN_RANGE[p.id];
            return (
              <li key={p.id} className="grid content-start gap-1 rounded-2xl bg-mint p-4">
                <h3><bdi>{p.short}</bdi></h3>
                <p className="flex flex-wrap items-baseline gap-2 text-2xl font-semibold text-brand-deep">
                  {before && (
                    <>
                      <span className="sr-only">לפני:</span>
                      <bdi>{before}</bdi>
                      <span aria-hidden="true">←</span>
                      <span className="sr-only">אחרי:</span>
                    </>
                  )}
                  <bdi>{after}</bdi>
                </p>
                <p className="text-sm">{who}</p>
                <a className="link text-sm" href={source} target="_blank" rel="noreferrer">
                  למחקר<span className="sr-only"> על {p.short}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-soft">בכל מחקר השתתפו אנשים אחרים, ולכן אי אפשר ללמוד מהמספרים איזו משאבה טובה יותר.</p>
      </section>
      <details className="panel">
        <summary className="font-semibold text-lg">הגדלים זה לצד זה</summary>
        <SizeLineup pumps={PUMPS} />
      </details>
      <Link className="btn btn-main justify-self-center" href="/questionnaire">
        {openPilot() ? "לשאלון לדוגמה למבוגרים" : "לשאלון ההעדפות"}
      </Link>
    </div>
  );
}
