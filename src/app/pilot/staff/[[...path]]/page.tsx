import { openPilot } from "@/lib/pilot";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/coast";
import { DeviceArt } from "@/components/device-art";
import { Icon } from "@/components/icon";
import { Paused } from "@/components/paused";
import { findPump, PUMPS } from "@/lib/pumps";
import { currentStaff } from "@/lib/staff-auth";
import { systems } from "@/lib/systems";
import { pilotStaff } from "@/lib/view-switch";

export const dynamic = "force-dynamic";
export const metadata = { title: "תצוגת צוות להדגמה" };

// The signed-out preview uses only the systems and facts in the public guides.
const rows = [
  ["regular", "יעד סוכר או טווח יעד"],
  ["correction", "תיקון אוטומטי"],
  ["activity", "פעילות גופנית"],
  ["sleep", "שינה"],
  ["lost", "אובדן נתוני חיישן"],
  ["recovery", "חידוש הקשר"],
] as const;

export default async function StaffPreview({ params }: { params: Promise<{ path?: string[] }> }) {
  if (process.env.DEMO_DATA === "off") notFound();
  const path = (await params).path ?? [];
  const section = path[0] ?? "";
  const pump = findPump(section);
  const compare = section === "compare";
  if (path.length > 1 || (!pump && !compare && section !== "" && section !== "pumps")) notFound();
  const destination = section === "" ? "/staff" : "/staff/knowledge" + (section === "pumps" ? "" : "/" + section);
  if (openPilot() || await currentStaff()) redirect(destination);
  if (process.env.PAUSE_GUIDES === "1" || process.env.PAUSE_STAFF_LIBRARY === "1") return <Paused />;

  const links: [string, string][] = [
    [pilotStaff, "כל המערכות"],
    [pilotStaff + "/compare", "השוואה טכנית"],
  ];
  if (pump) {
    for (const p of PUMPS) links.push([pilotStaff + "/" + p.id, p.short]);
  }

  return (
    <div className="wrap grid gap-7">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <PageIntro label="תצוגת צוות · הדגמה">
          <h1>{pump ? <bdi>{pump.short}</bdi> : compare ? "השוואה טכנית" : "מערכות למתן אינסולין"}</h1>
          <p className="text-soft">סקירה לפי מדריכי המערכות. לתיקי המטופלים ולמרכז הידע המלא נדרשת כניסת צוות.</p>
        </PageIntro>
        <Link className="btn btn-main" href={"/staff/login?section=" + (section || "pumps")} prefetch={false}>
          <Icon name="stethoscope" />
          כניסה למרכז הידע
        </Link>
      </header>
      <nav className="flex flex-wrap gap-2" aria-label="בחירת מערכת">
        {links.map(([href, label]) => {
          const active = href === pilotStaff + (pump || compare ? "/" + section : "");
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={active ? "btn btn-main" : "btn btn-quiet"}
            >
              <bdi>{label}</bdi>
            </Link>
          );
        })}
      </nav>
      {compare ? (
        <div className="grid gap-5">
          {rows.map(([key, label]) => (
            <section className="panel grid gap-4" key={key}>
              <h2>{label}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {PUMPS.map((p) => (
                  <div key={p.id}>
                    <Link className="link" href={pilotStaff + "/" + p.id}>
                      <bdi>{p.short}</bdi>
                    </Link>
                    <p className="mt-2">{systems[p.id][key]}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : pump ? (
        <div className="grid items-start gap-6 md:grid-cols-[1fr_2fr]">
          <section className="panel grid gap-3">
            <DeviceArt pump={pump} />
            <h2>
              <bdi>{systems[pump.id].name}</bdi>
            </h2>
            <p className="text-soft">
              <bdi>{systems[pump.id].edition}</bdi>
            </p>
            <a className="link" target="_blank" rel="noreferrer" href={systems[pump.id].source}>
              למדריך היצרן
            </a>
          </section>
          <dl className="panel grid gap-4 divide-y divide-line">
            {rows.map(([key, label]) => (
              <div key={key} className="pb-4 last:pb-0">
                <dt className="font-semibold text-brand-deep">{label}</dt>
                <dd>{systems[pump.id][key]}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {PUMPS.map((p) => (
            <Link
              key={p.id}
              href={pilotStaff + "/" + p.id}
              className="panel knowledge-card flex items-center gap-4 hover:border-brand"
            >
              <DeviceArt pump={p} />
              <div>
                <h2>
                  <bdi>{p.short}</bdi>
                </h2>
                <strong className="text-brand-deep">
                  <bdi>{systems[p.id].name}</bdi>
                </strong>
                <p className="text-sm text-soft">{systems[p.id].correction}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
