import { openPilot } from "@/lib/pilot";
import { Paused } from "@/components/paused";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/staff-auth";
import { PUMPS, findPump } from "@/lib/pumps";
import { systems } from "@/lib/systems";
import { cases, chapter, topics, references, type Topic } from "@/lib/staff-knowledge";
import { StaffDesk } from "@/components/staff-desk";
import { staffGuide, reviewPrompts } from "@/lib/staff-knowledge";
import { EVIDENCE_VERSION } from "@/lib/report";

const base = "/staff/knowledge";
export const metadata = { title: "מרכז ידע לצוות" };
export default async function Knowledge({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ q?: string; model?: string; topic?: string }>;
}) {
  if (!openPilot()) await requireStaff();
  if (process.env.PAUSE_STAFF_LIBRARY === "1") return <Paused />;
  const path = (await params).path ?? [];
  const section = path[0] ?? "";
  const selected = findPump(section);
  const query = await searchParams;
  if (path.length > 1 || (!selected && !["", "cases", "timeline", "compare"].includes(section))) notFound();
  const filter = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
  const model = findPump(query.model);
  const list = selected ? [selected] : section === "cases" && model ? [model] : PUMPS;
  const keys = Object.keys(topics) as Topic[];
  const focus = keys.find((k) => k === query.topic);
  const nav = [
    ["", "כל המערכות"],
    ["compare", "השוואה טכנית"],
    ["timeline", "אובדן נתונים"],
    ["cases", "מקרים מהמרפאה"],
  ];
  return (
    <article className="grid gap-6 knowledge">
      <header className="grid gap-2">
        <h1>{selected?.short ?? "מרכז ידע לצוות"}</h1>
        <p className="text-soft">
          טיוטה לדיון מקצועי · <bdi>{EVIDENCE_VERSION}</bdi>. יש לאמת את הגרסה המקומית והחיישן לפני שימוש קליני. אין לשנות טיפול
          על סמך הדוגמאות.
        </p>
      </header>
      <nav className="flex flex-wrap gap-2 no-print">
        {nav.map(([k, n]) => (
          <Link
            key={k}
            aria-current={section === k ? "page" : undefined}
            className={section === k ? "btn btn-main" : "btn btn-quiet"}
            href={base + (k ? "/" + k : "")}
          >
            {n}
          </Link>
        ))}
      </nav>
      {!section && <StaffDesk guide={staffGuide()} />}
      {!section && (
        <section className="panel grid gap-3">
          <h2>איך לקרוא את המידע?</h2>
          <p>
            בכל דגם מוצגים בנפרד יעד הסוכר, הגדרות המחשבון ומנגנון הבקרה. בדוחות חשוב לזהות תחילה את מצב הפעולה ואת גרסת התוכנה.
          </p>
          <p>
            המקורות של MiniMed ושל Omnipod כוללים מדריכים מחוץ לישראל. יש לאמת במיוחד את ההבדלים בין החיישנים, את ההתוויות בהיריון
            ואת מגבלות המתן. אין במקורות שנבדקו בסיס לקביעה גורפת של תקרת בזאל פי ארבעה.
          </p>
          <p>
            במחקר תצפיתי של שלוש מערכות נכללו 38 משתמשי 780G, ‏81 משתמשי Control-IQ ו־94 משתמשי Omnipod 5. רווחי הסמך של 95%
            לשיפור המתוקנן בזמן בטווח היו בהתאמה 18.4 עד 23.7, ‏3.2 עד 17.3 ו־12.9 עד 17.5 נקודות אחוז. סוגי החיישנים שונים. המדד
            אינו משתתף בדירוג האישי.
          </p>
          <Link href="/compare#outcomes" className="link">
            לשלושת מחקרי הזמן בטווח ולמגבלות ההשוואה
          </Link>
          <Link className="link" href="/staff/rules">
            לכללי ההתאמה בשאלון
          </Link>
        </section>
      )}
      {section === "compare" && (
        <div className="flex flex-wrap gap-2">
          {keys.map((k) => (
            <Link className={k === focus ? "btn btn-main" : "btn btn-quiet"} key={k} href={base + "/compare?topic=" + k}>
              {topics[k]}
            </Link>
          ))}
          <Link className="link self-center" href={base + "/compare"}>
            כל הנושאים
          </Link>
        </div>
      )}
      {section === "cases" && (
        <>
          <form className="panel flex flex-wrap items-end gap-3">
            <label className="field grow">
              <span>חיפוש לפי נושא, ללא פרטים אישיים</span>
              <input name="q" type="search" defaultValue={filter} />
            </label>
            <label className="field">
              <span>דגם</span>
              <select name="model" defaultValue={model?.id ?? ""}>
                <option value="">כל הדגמים</option>
                {PUMPS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.short}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-main">חיפוש</button>
          </form>
          {cases
            .filter((c) => c.join(" ").toLowerCase().includes(filter))
            .map(([name, key, check, tip]) => (
              <details className="panel" key={name}>
                <summary className="text-lg font-semibold">{name}</summary>
                <p className="my-3">{check}</p>
                <p className="border-s-4 border-sun ps-3">{tip}</p>
                {list.map((p) => (
                  <div key={p.id} className="mt-4 border-t border-line pt-3">
                    <Link className="link" href={base + "/" + p.id + "#" + key}>
                      <bdi>{p.short}</bdi>
                    </Link>
                    <p>{chapter(p.id)[key]}</p>
                  </div>
                ))}
              </details>
            ))}
          {!cases.some((c) => c.join(" ").toLowerCase().includes(filter)) && <p>אין תוצאות. נסו מילה אחרת.</p>}
        </>
      )}
      {section === "timeline" && (
        <>
          <h2>מה קורה כשאין נתוני חיישן?</h2>
          <p>משך הזמן נמדד לפי האירוע המתואר בכל דגם. אובדן קשר עם הטלפון לבדו אינו מעיד בהכרח על אובדן קשר בין החיישן למשאבה.</p>
        </>
      )}
      {section && section !== "cases" && (
        <div className={"grid items-start gap-4 " + (!selected ? "lg:grid-cols-2" : "")}>
          {list.map((p) => {
            const s = systems[p.id],
              data = chapter(p.id);
            return (
              <section key={p.id} className="panel grid gap-4 clinical-sheet" data-device={p.id}>
                <div>
                  <h2>
                    <bdi>
                      {p.short} · {s.name}
                    </bdi>
                  </h2>
                  <p>{s.regular}</p>
                </div>
                {section === "timeline" ? (
                  <ol className="grid gap-5 border-s-2 border-brand ps-5">
                    {[
                      ["לפני הניתוק", s.correction],
                      ["חסרים נתונים", s.lost],
                      ["בהמשך", s.recovery],
                    ].map(([a, b]) => (
                      <li key={a} className="relative">
                        <span aria-hidden className="absolute -start-[1.7rem] top-1 size-3 rounded-full bg-brand" />
                        <strong>{a}</strong>
                        <p>{b}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <dl className="grid gap-3">
                    {keys
                      .filter((k) => selected || !focus || focus === k)
                      .map((k) => (
                        <div key={k} id={selected ? k : p.id + "-" + k} className="scroll-mt-40 border-t border-line pt-3">
                          <dt className="font-semibold text-brand-deep">{topics[k]}</dt>
                          <dd>{data[k]}</dd>
                          {selected && (
                            <dd className="mt-2 rounded-xl bg-mint p-3 text-sm">
                              <strong>בדוח · </strong>
                              {reviewPrompts[k]}
                            </dd>
                          )}
                        </div>
                      ))}
                  </dl>
                )}
                {selected && (
                  <section className="grid gap-3">
                    <h3>תרגול קריאת דוח</h3>
                    {cases.map(([title, key, check, tip]) => (
                      <details className="border-t border-line pt-3" key={title}>
                        <summary className="font-semibold">{title}</summary>
                        <p className="my-2">{check}</p>
                        <p className="mb-2 border-s-4 border-sun ps-3">{data[key]}</p>
                        <p>{tip}</p>
                      </details>
                    ))}
                  </section>
                )}
                <details>
                  <summary className="font-semibold">
                    מקורות וגרסאות · <bdi>{s.edition}</bdi>
                  </summary>
                  <div className="mt-3 grid gap-3">
                    {references(p.id).map(([name, url]) => (
                      <a target="_blank" rel="noreferrer" className="link text-sm" href={url} key={url}>
                        {name}
                      </a>
                    ))}
                    <Link className="link" href={"/pumps/" + p.id}>
                      להסבר למטופלים
                    </Link>
                  </div>
                </details>
              </section>
            );
          })}
        </div>
      )}
    </article>
  );
}
