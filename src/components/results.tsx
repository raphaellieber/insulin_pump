import type { StaffGuide } from "@/lib/staff-knowledge";
import { RULES, RULES_VERSION } from "@/lib/matching";
import Link from "next/link";
import { findPump } from "@/lib/pumps";
import type { Report } from "@/lib/report";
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
  const top = fits.slice(0, 2).map((e) => findPump(e.id)!);
  const first = fits[0];
  const tied = first && fits[1]?.rank === 1;
  return (
    <section className="grid min-w-0 gap-4 result-list" aria-label="תוצאות ההתאמה">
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
      <ol className="grid gap-4 md:grid-cols-2">
        {report.entries.map((e, i) => {
          const pump = findPump(e.id)!;
          const tie = e.rank && fits.some((o) => o.rank === e.rank && o.id !== e.id);
          const previous = fits[i - 1];
          const difference = previous?.findings.find(
            (f) => f.kind === "plus" && !e.findings.some((g) => g.kind === "plus" && g.rule === f.rule),
          );
          return (
            <li key={e.id} data-rank={e.rank} className="panel grid content-start gap-3 break-inside-avoid">
              <div className="flex items-center gap-4">
                <PumpPortrait pump={pump} className="h-16 w-16 shrink-0" />
                <div>
                  <span className={e.rank ? "tag" : e.level === "check" ? "tag tag-warn" : "tag tag-stop"}>
                    {e.rank ? "מקום " + e.rank + (tie ? " במשותף" : "") : e.level === "check" ? "נדרש בירור" : "לא זמינה כרגע"}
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
                          block: "מה מונע בחירה כרגע",
                          check: "מה לברר עם הצוות",
                          plus: "מה מתאים לכם",
                          minus: "על מה תצטרכו להתפשר",
                        }[k]
                      }
                    </strong>
                    <ul className="list-disc ps-5">
                      {rows.map((f) => (
                        <li key={f.rule}>
                          {f.text}
                          {staff && (
                            <details className="my-1 text-sm">
                              <summary className="font-medium text-brand-deep">
                                איך זה משפיע על הדירוג? <bdi>{f.weight ? (f.kind === "plus" ? "+" : "−") + f.weight : ""}</bdi>
                              </summary>
                              <p className="py-1">
                                {report.version === RULES_VERSION
                                  ? RULES.find((r) => r.id === f.rule)?.describe
                                  : "הדוח נוצר בגרסה קודמת של הכללים."}
                              </p>
                              <p className="text-soft">
                                {f.kind === "check"
                                  ? "נדרש בירור בלי קשר לניקוד."
                                  : f.kind === "block"
                                    ? "האפשרות מחוץ לדירוג גם אם היא תואמת להעדפות."
                                    : "הניקוד משפיע על הסדר רק בין משאבות שעברו את בדיקות ההתאמה."}
                              </p>
                              <Link className="link" href={"/staff/rules#" + f.rule}>
                                לכלל הנוכחי · <bdi>{f.rule}</bdi>
                              </Link>
                            </details>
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
              {e.rank && previous && previous.rank !== e.rank && difference && (
                <p className="text-sm text-soft">
                  יתרון של <bdi>{findPump(previous.id)?.short}</bdi> בהשוואה לדגם הזה — {difference.text}
                </p>
              )}
              {staff &&
                guide &&
                guide.models
                  .filter((m) => m.id === pump.id)
                  .map((m) => (
                    <details className="rounded-xl bg-paper p-3" key={m.id}>
                      <summary className="font-semibold text-brand-deep">
                        מנגנון והגדרות · <bdi>{m.system.name}</bdi>
                      </summary>
                      <p className="mt-2">{m.system.regular}</p>
                      <p className="text-sm text-soft">
                        טיוטה מקצועית · <bdi>{m.system.edition}</bdi>. יש לאמת גרסה מקומית לפני שימוש קליני.
                      </p>
                      {(
                        ["learn", "settings", "duration", "correction", "meal", "activity", "sleep", "lost", "recovery"] as const
                      ).map((k) => (
                        <div className="mt-3" key={k}>
                          <strong>{guide.topics[k]}</strong>
                          <p>{m.data[k]}</p>
                        </div>
                      ))}
                    </details>
                  ))}
              <Link className="link" href={staff ? "/staff/knowledge/" + pump.id : "/pumps/" + pump.id}>
                {staff ? "למדריך המלא ולמקורות" : "להיכרות עם המשאבה"}
              </Link>
            </li>
          );
        })}
      </ol>
      {top.length === 2 && (
        <details className="no-print min-w-0">
          <summary className="cursor-pointer py-3 text-lg font-semibold text-brand-deep">השוואה בין שתי המשאבות הראשונות</summary>
          <CompareTable pumps={top} />
        </details>
      )}
    </section>
  );
}
