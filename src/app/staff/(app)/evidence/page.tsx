import Link from "next/link";
import { claims, reviewLabels } from "@/lib/review-register";
import { decisions, discussionFor } from "@/lib/review-decisions";
import { openPilot } from "@/lib/pilot";
import { requireStaff } from "@/lib/staff-auth";
import { Paused } from "@/components/paused";
import { PrintButton } from "@/components/print-button";

const labels = {
  hold: "ממתין לאישור קליני",
  expired: "פג תוקף האישור",
  changed: "התוכן השתנה מאז האישור",
  approved: "אושר קלינית",
};
const owners = { clinical: "סוגיות לצוות המרפאה", supplier: "שאלות לספקים", product: "החלטות על אופן ההשוואה" };
const base = "/staff/evidence";

export default async function Evidence({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; discussion?: string }>;
}) {
  if (!openPilot()) await requireStaff();
  if (process.env.PAUSE_STAFF_LIBRARY === "1") return <Paused />;
  const digest = process.env.REVIEW_DIGEST ?? "";
  const rows = claims(digest).map((r) => ({ ...r, discussion: discussionFor(r.id, r.queue) }));
  const params = await searchParams;
  const selected = decisions.find((d) => d.id === params.discussion);
  const filter = selected?.owner ?? (params.filter && Object.hasOwn(reviewLabels, params.filter) ? params.filter : "all");
  const visible = rows.filter((r) => (selected ? r.discussion === selected : filter === "all" || r.queue === filter));
  const pending = rows.filter((r) => r.status !== "approved").length;
  if (params.discussion === "sheet")
    return (
      <article className="grid gap-5 print:gap-1 print:text-[10pt] print:leading-tight min-w-0">
        <div className="no-print flex gap-4 items-center flex-wrap">
          <Link href={base} className="link">
            חזרה לבקרת התוכן
          </Link>
          <PrintButton label="הדפסת דף ההחלטות" />
        </div>
        <h1 className="print:!text-2xl">דף החלטות לצוות</h1>
        <p>לדיון בלבד · ללא פרטי מטופלים. בחירת נושא פותחת את הנוסחים והמקורות שלו. ההדפסה אינה מהווה אישור קליני.</p>
        {Object.entries(owners).map(([key, title]) => (
          <section key={key}>
            <h2 className="mb-2 print:!text-lg">{title}</h2>
            <div className="grid gap-3 md:grid-cols-2 print:grid-cols-2 print:gap-2">
              {decisions
                .filter((d) => d.owner === key)
                .map((d) => {
                  const count = rows.filter((r) => r.discussion === d).length;
                  if (!count) return null;
                  return (
                    <section className="panel grid gap-2 content-start print:!p-1 print:gap-1" key={d.id}>
                      <h3>
                        <Link className="link" href={base + "?discussion=" + d.id}>
                          {d.title} · {count}
                        </Link>
                      </h3>
                      <p>{d.question}</p>
                      <div className="border-b border-line h-7 print:h-5 text-sm text-soft">החלטה ואחריות</div>
                    </section>
                  );
                })}
            </div>
          </section>
        ))}
        <small>
          תאריך ____________ · אחראי למעקב ____________ · גרסה <bdi>{digest.slice(0, 12)}</bdi>
        </small>
      </article>
    );
  return (
    <div className="grid gap-4 min-w-0">
      <h1>בקרת תוכן קליני</h1>
      <div className="rounded-2xl p-5 bg-mint flex items-center justify-between flex-wrap gap-4">
        <div className="max-w-2xl grid gap-2">
          <strong className="text-lg">
            {pending} מתוך {rows.length} פריטים עדיין ממתינים לאישור קליני
          </strong>
          <p>בדיקת המקורות מתייחסת לטענה המרכזית בגרסה שנבדקה. אישור קליני ניתן בנפרד ומתועד בבקרת הגרסאות.</p>
        </div>
        <Link href={base + "?discussion=sheet"} className="btn btn-main">
          דף החלטות לצוות
        </Link>
      </div>
      <nav aria-label="סינון לפי שלב הבדיקה" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {Object.entries({ all: "כל הפריטים", ...reviewLabels }).map(([key, label]) => (
          <Link
            key={key}
            href={key === "all" ? base : base + "?filter=" + key}
            prefetch={false}
            aria-current={filter === key ? "page" : undefined}
            className="rounded-xl p-3 border border-line bg-white aria-[current=page]:bg-brand-deep aria-[current=page]:text-white flex items-center justify-between gap-2 hover:underline"
          >
            {label}
            <b>{key === "all" ? rows.length : rows.filter((r) => r.queue === key).length}</b>
          </Link>
        ))}
      </nav>
      {selected && (
        <section className="grid gap-2 rounded-xl p-4 bg-sun-pale">
          <h2>{selected.title}</h2>
          <p>{selected.question}</p>
          <Link className="link" href={base + "?discussion=sheet"}>
            חזרה לדף ההחלטות
          </Link>
        </section>
      )}
      <small>
        מוצגים {visible.length} פריטים · גרסה <bdi className="break-all">{digest}</bdi>
      </small>
      {[...new Set(visible.map((r) => r.area))].map((group) => (
        <details className="panel min-w-0" open={!!selected} key={group + filter}>
          <summary className="font-semibold cursor-pointer">{group}</summary>
          {visible
            .filter((r) => r.area === group)
            .map((r) => (
              <article key={r.id} className="grid gap-2 py-4 border-b border-line min-w-0">
                <h3>{r.title}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tag">
                    {reviewLabels[r.route]} {r.checkedOn && <bdi>{r.checkedOn}</bdi>}
                  </span>
                  <strong>{labels[r.status]}</strong>
                </div>
                <bdi className="text-sm break-all">{r.id}</bdi>
                <p>{r.text}</p>
                {r.discussion && !selected && (
                  <Link className="link" href={base + "?discussion=" + r.discussion.id}>
                    {r.discussion.title} · לשאלה המשותפת
                  </Link>
                )}
                <p className="text-sm text-soft">מופיע ביישום · {r.impacts}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {r.references.map((ref) => (
                    <a key={ref.url} className="link break-words min-w-0" href={ref.url} rel="noreferrer" target="_blank">
                      <bdi>{ref.name}</bdi>
                    </a>
                  ))}
                  {r.sources
                    .filter((url) => url.startsWith("/") || !r.references.length)
                    .map((url, i) => (
                      <a key={url} className="link" href={url} rel="noreferrer" target="_blank">
                        {url.endsWith(".mp3") ? "האזנה להקלטה" : url.startsWith("/") ? "לצפייה באתר" : "מקור " + (i + 1)}
                      </a>
                    ))}
                </div>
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
