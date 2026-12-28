import type { StaffGuide } from "@/lib/staff-knowledge";
import { RULES, RULES_VERSION } from "@/lib/matching";
import Link from "next/link";
import { findPump, PUMPS } from "@/lib/pumps";
import { comparisonEntries, type Report } from "@/lib/report";
import { PumpPortrait } from "./pump-shape";
import { CompareTable } from "./compare-table";

export function Results({
  report,
  staff = false,
  pilot = false,
  guide,
}: {
  guide?: StaffGuide;
  report: Report;
  staff?: boolean;
  pilot?: boolean;
}) {
  const fits = report.entries.filter((e) => e.rank !== null);
  const top = comparisonEntries(report.entries).map((e) => findPump(e.id)!);
  const entries = staff ? report.entries : PUMPS.flatMap((p) => report.entries.filter((e) => e.id === p.id));
  const first = fits[0];
  const tied = first && fits[1]?.rank === 1;
  return (
    <section className="grid min-w-0 gap-4 result-list" aria-label={staff ? "תוצאות ההתאמה" : "משאבות לשיחה במרפאה"}>
      {staff ? (
        <div className="rounded-3xl bg-mint p-5 sm:p-7">
          <p className="text-sm text-brand-deep">
            הדגמה בלבד · {new Date(report.evaluated).toLocaleDateString("he-IL", { timeZone: "Asia/Jerusalem" })} · {report.version}
          </p>
          <h2 className="my-2">
            {!first ? (
              "צריך לברר כמה פרטים לפני הבחירה"
            ) : tied ? (
              "כמה משאבות מתאימות באותה מידה"
            ) : (
              <>
                ההתאמה הקרובה ביותר להעדפות שלכם היא <bdi>{findPump(first.id)!.short}</bdi>
              </>
            )}
          </h2>
          <p>
            הסדר מבוסס על התשובות ועל {pilot ? "נתוני הדוגמה" : "הנתונים שהוזנו במרפאה"}. כללי ההתאמה עדיין לא אושרו. בוחרים יחד עם
            הצוות.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          <h2>מה כדאי לברר על כל משאבה?</h2>
          <p>הדגמים מוצגים בסדר קבוע, ללא דירוג. כללי ההתאמה עדיין לא אושרו. את הבחירה עושים עם צוות המרפאה.</p>
          <details className="no-print min-w-0">
            <summary className="cursor-pointer py-3 text-lg font-semibold text-brand-deep">בחירת משאבות להשוואה</summary>
            <CompareTable pumps={PUMPS} />
          </details>
        </div>
      )}
      <ol className="grid gap-4 md:grid-cols-2">
        {entries.map((e, i) => {
          const pump = findPump(e.id)!;
          const tie = e.rank && fits.some((o) => o.rank === e.rank && o.id !== e.id);
          const previous = fits[i - 1];
          const difference = previous?.findings.find(
            (f) => f.kind === "plus" && !e.findings.some((g) => g.kind === "plus" && g.rule === f.rule),
          );
          return (
            <li key={e.id} data-rank={staff ? e.rank : undefined} className="panel grid content-start gap-3 break-inside-avoid">
              <div className="flex items-center gap-4">
                <PumpPortrait pump={pump} className="h-16 w-16 shrink-0" />
                <div>
                  <span className={e.rank ? "tag" : e.level === "check" ? "tag tag-warn" : "tag tag-stop"}>
                    {e.rank
                      ? staff
                        ? "מקום " + e.rank + (tie ? " במשותף" : "")
                        : "לשיחה במרפאה"
                      : e.level === "check"
                        ? "נדרש בירור"
                        : !staff
                          ? "מגבלה שצריך לברר"
                          : pilot
                            ? "לא זמינה בדוגמה"
                            : "לא זמינה כרגע"}
                  </span>
                  <h3 className="mt-2 text-xl">
                    <bdi>{pump.short}</bdi>
                  </h3>
                </div>
              </div>
              <p>{pump.tagline}</p>
              {(["block", "check", "plus", "minus"] as const).map((k) => {
                const rows = e.findings.filter((f) => f.kind === k);
                if (!rows.length) return null;
                return (
                  <div key={k}>
                    <strong>
                      {
                        {
                          block: staff ? "מה מונע בחירה כרגע" : "מה עלול למנוע את הבחירה בדגם הזה",
                          check: "מה לברר עם הצוות",
                          plus: "מה מתאים להעדפות בשאלון",
                          minus: "מה פחות מתאים להעדפות בשאלון",
                        }[k]
                      }
                    </strong>
                    <ul className="list-disc ps-5">
                      {rows.map((f) => (
                        <li key={f.rule}>
                          {f.text}
                          {staff && (
                            <div className="mt-1 mb-2 text-sm text-soft">
                              <Link className="link" href={"/staff/rules#" + f.rule}>
                                <bdi>{f.rule}</bdi>
                              </Link>
                              {" · "}
                              <strong>
                                <bdi>
                                  {f.weight
                                    ? (f.kind === "plus" ? "+" : "−") + f.weight
                                    : f.kind === "block"
                                      ? "מחוץ לדירוג"
                                      : "לבירור"}
                                </bdi>
                              </strong>
                              {" · "}
                              {report.version === RULES_VERSION
                                ? RULES.find((r) => r.id === f.rule)?.describe
                                : "הדוח נוצר בגרסה קודמת של הכללים."}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
              {e.rank && !e.findings.some((f) => f.kind === "minus") && (
                <p>
                  <strong>כדאי להביא בחשבון</strong> · {pump.facts.tubing.text}
                </p>
              )}
              {!e.findings.length && <p>התשובות לא מצביעות על יתרון או חיסרון מיוחד לדגם הזה.</p>}
              {staff && e.rank && previous && previous.rank !== e.rank && difference && (
                <p className="text-sm text-soft">
                  יתרון של <bdi>{findPump(previous.id)?.short}</bdi> בהשוואה לדגם הזה — {difference.text}
                </p>
              )}
              {staff &&
                guide &&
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
              <Link className="link" href={staff ? "/staff/knowledge/" + pump.id : "/pumps/" + pump.id}>
                {staff ? "למדריך המלא ולמקורות" : "להיכרות עם המשאבה"}
              </Link>
            </li>
          );
        })}
      </ol>
      {staff && top.length >= 2 && (
        <section className="grid gap-3">
          <h2>{top.length === 2 ? "השוואה בין שתי המשאבות הראשונות" : "השוואה בין הדגמים במקומות הראשון והשני, כולל תוצאות זהות"}</h2>
          <CompareTable pumps={top} fixed={top.length === 2} />
        </section>
      )}
    </section>
  );
}
