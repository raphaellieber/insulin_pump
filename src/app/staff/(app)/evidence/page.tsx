import { claims } from "@/lib/review-register";
import { openPilot } from "@/lib/pilot";
import { requireStaff } from "@/lib/staff-auth";
import { Paused } from "@/components/paused";

const labels = { hold: "ממתין לבדיקה", expired: "פג תוקף", changed: "התוכן השתנה", approved: "אושר" };
export default async function Evidence() {
  if (!openPilot()) await requireStaff();
  if (process.env.PAUSE_STAFF_LIBRARY === "1") return <Paused />;
  const digest = process.env.REVIEW_DIGEST ?? "";
  const rows = claims(digest);
  return (
    <div className="grid gap-4 min-w-0">
      <h1>בקרת תוכן קליני</h1>
      <p>
        ישראל · {rows.filter((r) => r.status !== "approved").length} מתוך {rows.length} פריטים דורשים בדיקה. כל שינוי בתוכן
        המשותף פותח מחדש את הבדיקה. אישורים מתועדים בבקרת הגרסאות בלבד.
      </p>
      <p>
        גרסה לבדיקה · <bdi className="break-all">{digest}</bdi>
      </p>
      {[...new Set(rows.map((r) => r.area))].map((group) => (
        <details key={group} className="panel">
          <summary className="font-semibold cursor-pointer">{group}</summary>
          {rows
            .filter((r) => r.area === group)
            .map((r) => (
              <article className="grid gap-2 py-4 border-b border-line" key={r.id}>
                <h3>
                  {r.title} · {labels[r.status]}
                </h3>
                <bdi className="text-sm break-all">{r.id}</bdi>
                <p>{r.text}</p>
                <p>מופיע ביישום · {r.impacts}</p>
                {r.sources.length ? (
                  <div className="flex flex-wrap gap-4">
                    {r.sources.map((url, i) => (
                      <a key={i} href={url} rel="noreferrer" target="_blank" className="link">
                        מקור {i + 1}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p>הצעה שעדיין דורשת אסמכתה.</p>
                )}
                {r.entry && (
                  <p>
                    אסמכתה לבדיקה · {r.entry.reviewerRef} · {r.entry.section} · {r.entry.localScope} · {r.entry.date} · בדיקה
                    חוזרת {r.entry.next}
                  </p>
                )}
              </article>
            ))}
        </details>
      ))}
    </div>
  );
}
