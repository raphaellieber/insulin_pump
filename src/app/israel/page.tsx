import { Paused } from "@/components/paused";
import Link from "next/link";
import { PumpPortrait } from "@/components/pump-shape";
import { PUMPS, REVIEWED, SENSOR_PAIRING } from "@/lib/pumps";
import { coverage, coverageEdition, logistics, verifyLocally } from "@/lib/israel";
import { PrintButton } from "@/components/print-button";

export const metadata = { title: "משאבות בישראל · מידע לחברי מכבי" };
export default function Israel() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-5">
      <h1>משאבות בישראל · מידע לחברי מכבי</h1>
      <p>ההסדרים עשויים להשתנות בין קופות ובין גרסאות. לפני הזמנה בדקו את הזכאות האישית ואת התנאים העדכניים.</p>
      <h2 id="support">תמיכה טכנית לפי דגם</h2>
      <p>
        לתמיכה טכנית התקשרו לספק של הדגם שלכם. אם נדרשת החלפה, משאבה מאותו דגם תישלח למכון הסוכרת או למרפאה שלכם.
        אם יש חשש שאספקת האינסולין נפסקה, פעלו מיד לפי תוכנית הגיבוי האישית. אם אין תוכנית או שיש ספק, פנו מיד לעזרה רפואית.
      </p>
      <section className="grid gap-3 md:grid-cols-2">
        {PUMPS.map((p) => (
          <article key={p.id} className="panel grid content-start gap-3">
            <div className="flex gap-4 items-center">
              <PumpPortrait pump={p} className="w-16 h-16" />
              <h2>
                <bdi>{p.short}</bdi>
              </h2>
            </div>
            <p>
              תמיכה טכנית · {p.supplier.name} ·{" "}
              <a className="link" href={"tel:" + p.supplier.phone}>
                <bdi>{p.supplier.phone}</bdi>
              </a>
            </p>
            <p>
              חיישנים בהסדר · <bdi>{SENSOR_PAIRING[p.id].join(" / ")}</bdi>
            </p>
            <a className="link text-sm" href={coverage}>
              רשימת מכבי · {coverageEdition}
            </a>
            {(["control", "tubing"] as const).map((k) => (
              <p key={k}>
                {p.facts[k].text} ·{" "}
                <a className="link text-sm" href={p.facts[k].source}>
                  מקור · סקירה {REVIEWED}
                </a>
              </p>
            ))}
            <Link className="link" href={"/pumps/" + p.id}>
              למדריך המלא
            </Link>
          </article>
        ))}
      </section>
      <h2>מה כדאי להכין?</h2>
      {logistics.map(({ id, title, body, links }) => (
        <section className="panel grid gap-2" key={id} id={id}>
          <h3>{title}</h3>
          <p className="max-w-prose">{body}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {links.map(([label, href]) => (
              <a className="link" key={href} href={href}>{label}</a>
            ))}
          </div>
        </section>
      ))}
      <section className="grid gap-2 rounded-2xl p-5 bg-sun-pale">
        <h2>מה עוד כדאי לבדוק?</h2>
        <p>המידע בנושאים האלה טרם אומת לגרסה המקומית. סמנו מה כבר בדקתם. הסימונים לא נשמרים.</p>
        {verifyLocally.map((t) => (
          <label className="min-h-11 flex items-center gap-3" key={t}>
            <input type="checkbox" />
            {t}
          </label>
        ))}
      </section>
      <div className="flex flex-wrap gap-4 no-print">
        <PrintButton label="הדפסת הרשימה" />
        <Link className="btn btn-quiet" href="/visit">
          לדף הפגישה
        </Link>
      </div>
    </div>
  );
}
