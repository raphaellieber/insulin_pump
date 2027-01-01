import Link from "next/link";
import { findPump, PUMPS } from "@/lib/pumps";
import { rankPumps } from "@/lib/ranking";
import type { Report } from "@/lib/report";
import { CompareTable } from "./compare-table";
import { PumpPortrait } from "./pump-shape";

export const PLACES = ["", "מקום ראשון", "מקום שני", "מקום שלישי", "מקום רביעי"];

/** What patients see after the questionnaire: up to three places, each with a short reason. */
export function Ranking({ report }: { report: Report }) {
  const { ranked, decided, noPhone } = rankPumps(PUMPS.flatMap((p) => report.entries.filter((e) => e.id === p.id)));
  return (
    <section className="grid min-w-0 gap-4 result-list" aria-label="דירוג המשאבות לפי התשובות">
      <div className="grid gap-3">
        <h2>המשאבות שהכי מתאימות לתשובות שלכם</h2>
        {!ranked.length ? (
          <p>לפי הנתונים שלכם אי אפשר לדרג את המשאבות כאן. צוות המרפאה יעבור איתכם על האפשרויות.</p>
        ) : decided ? (
          <p>הדירוג מבוסס רק על ההעדפות שסימנתם. הוא לא בודק התאמה רפואית, ואת הבחירה עושים יחד עם צוות המרפאה.</p>
        ) : (
          <p>לפי ההעדפות שסימנתם אין הבדל בין המשאבות, ולכן אין דירוג. את הבחירה עושים יחד עם צוות המרפאה.</p>
        )}
      </div>
      {decided && ranked.length > 0 && (
        <ol className="grid gap-4">
          {ranked.map((e) => {
            const pump = findPump(e.id)!;
            return (
              <li key={e.id} data-rank={e.place} className="panel flex items-start gap-4 break-inside-avoid">
                <PumpPortrait pump={pump} className="h-16 w-16 shrink-0" />
                <div className="grid min-w-0 gap-2">
                  <span className="tag justify-self-start">
                    {PLACES[e.place]}
                    {e.shared && " (משותף)"}
                  </span>
                  <h3 className="text-xl">
                    <bdi>{pump.short}</bdi>
                  </h3>
                  <p>
                    <b className="text-brand-deep">למה? </b>
                    {e.good.length ? e.good.join(" · ") : "לא מצאנו התאמה מיוחדת להעדפות שסימנתם."}
                  </p>
                  {e.less.length > 0 && (
                    <p className="text-soft">
                      <b>פחות מתאים: </b>
                      {e.less.join(" · ")}
                    </p>
                  )}
                  <Link className="link justify-self-start" href={"/pumps/" + pump.id}>
                    להיכרות עם המשאבה
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {noPhone.length > 0 && ranked.length > 0 && (
        <p className="text-soft">
          משאבת <bdi>{findPump(noPhone[0])!.short}</bdi> לא נכללת בדירוג, כי מפעילים אותה רק מאייפון.
        </p>
      )}
      <details className="no-print min-w-0">
        <summary className="cursor-pointer py-3 text-lg font-semibold text-brand-deep">השוואה בין המשאבות</summary>
        <CompareTable pumps={PUMPS} />
      </details>
    </section>
  );
}
