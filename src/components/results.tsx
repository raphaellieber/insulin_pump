import type { StaffGuide } from "@/lib/staff-knowledge";
import { RULES } from "@/lib/matching";
import Link from "next/link";
import { findPump, PUMPS } from "@/lib/pumps";
import { rankPumps } from "@/lib/ranking";
import { type Report } from "@/lib/report";
import { PumpPortrait } from "./pump-shape";
import { CompareTable } from "./compare-table";
import { PLACES } from "./ranking";

/** The staff view: every pump in the order of the patient's ranking, with all the findings. */
export function Results({
  report,
  pilot = false,
  guide,
}: {
  guide?: StaffGuide;
  report: Report;
  pilot?: boolean;
}) {
  const fixed = PUMPS.flatMap((p) => report.entries.filter((e) => e.id === p.id));
  const { placed, decided } = rankPumps(fixed);
  const ranked = decided && placed.length > 0;
  const placeOf = (id: string) => (ranked ? placed.find((e) => e.id === id) : undefined);
  // Equal places keep the fixed order. Pumps left out of the ranking come last.
  const entries = [...fixed].sort((a, b) => (placeOf(a.id)?.place ?? 9) - (placeOf(b.id)?.place ?? 9));
  return (
    <section className="grid min-w-0 gap-4 result-list" aria-label="תוצאות ההתאמה">
      <div className="grid gap-3">
        <small>
          {report.version} · {report.evidence} ·{" "}
          {new Date(report.evaluated).toLocaleDateString("he-IL", { timeZone: "Asia/Jerusalem" })}
        </small>
        <h2>דירוג המשאבות לפי ההעדפות בשאלון</h2>
        <p>
          {ranked
            ? "זה הדירוג שהמטופלים רואים. הוא מבוסס רק על ההעדפות שסימנו בשאלון, ולא על התאמה רפואית או על זכאות."
            : "אין דירוג: לפי ההעדפות אין הבדל בין המשאבות, או שאי אפשר לדרג אותן לפי הנתונים הקיימים."}{" "}
          כללי ההתאמה עדיין לא אושרו.
        </p>
        <details className="no-print min-w-0">
          <summary className="cursor-pointer py-3 text-lg font-semibold text-brand-deep">בחירת משאבות להשוואה</summary>
          <CompareTable pumps={PUMPS} />
        </details>
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {entries.map((e) => {
          const pump = findPump(e.id)!;
          const place = placeOf(e.id);
          return (
            <li key={e.id} data-rank={place?.place} className="panel grid content-start gap-3 break-inside-avoid">
              <div className="flex items-center gap-4">
                <PumpPortrait pump={pump} className="h-16 w-16 shrink-0" />
                <div>
                  {ranked && (
                    <span className="tag">
                      {place ? PLACES[place.place] + (place.shared ? " (משותף)" : "") : "לא בדירוג"}
                    </span>
                  )}
                  <h3 className="mt-2 text-xl">
                    <bdi>{pump.short}</bdi>
                  </h3>
                </div>
              </div>
              <p>{pump.tagline}</p>
              {(pilot ? ["preference"] : ["eligibility", "clinical", "preference"]).map((group) => {
                const labels: Record<string, string> = {
                  eligibility: "זכאות במכבי",
                  clinical: "התאמה רפואית",
                  preference: "העדפות ותפעול",
                };
                const findings = e.findings.filter(
                  (f) => (RULES.find((r) => r.id === f.rule)?.group ?? "clinical") === group,
                );
                return (
                  <div key={group} className="border-t border-line pt-3">
                    <strong>{labels[group]}</strong>
                    {!findings.length && (
                      <p className="text-soft">
                        {group === "preference"
                          ? "אין העדפה שמבדילה את הדגם לפי התשובות."
                          : "אין הערה נוספת לפי הנתונים שהוזנו. נדרש אישור הצוות."}
                      </p>
                    )}
                    {findings.map((f) => (
                      <div key={f.rule} className="mt-2">
                        <b className={f.kind === "block" ? "text-alert" : "text-brand-deep"}>
                          {{ block: "מגבלה", check: "לבירור", plus: "יתרון", minus: "חיסרון" }[f.kind]} ·{" "}
                        </b>
                        {f.text}
                        <Link className="link ms-2 text-sm" href={"/staff/rules#" + f.rule}>
                          <bdi>{f.rule}</bdi>
                        </Link>
                      </div>
                    ))}
                  </div>
                );
              })}
              {guide &&
                guide.models
                  .filter((m) => m.id === pump.id)
                  .map((m) => (
                    <section className="grid gap-2 rounded-xl bg-paper p-4" key={m.id}>
                      <h4 className="font-semibold text-brand-deep">
                        מנגנון והגדרות · <bdi>{m.system.name}</bdi>
                      </h4>
                      <p>{m.system.regular}</p>
                      <p>{m.data.settings}</p>
                      <p>{m.data.correction}</p>
                      <p className="text-sm text-soft">
                        <bdi>{m.system.edition}</bdi> · יש לאמת את הגרסה המקומית
                      </p>
                      <div className="flex flex-wrap gap-3">
                        {(["meal", "duration", "lost"] as const).map((k) => (
                          <Link className="link text-sm" href={"/staff/knowledge/" + m.id + "?topic=" + k} key={k}>
                            {guide.topics[k]}
                          </Link>
                        ))}
                      </div>
                    </section>
                  ))}
              <Link className="link" href={"/staff/knowledge/" + pump.id}>
                למדריך המלא ולמקורות
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
