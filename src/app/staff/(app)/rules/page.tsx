import type { Metadata } from "next";
import { RULES, RULES_VERSION, type Rule } from "@/lib/matching";
import { requireStaff } from "@/lib/staff-auth";

export const metadata: Metadata = { title: "כללי ההתאמה" };

const GROUPS: { id: Rule["group"]; title: string }[] = [
  { id: "eligibility", title: "זכאות" },
  { id: "clinical", title: "נתונים רפואיים" },
  { id: "preference", title: "העדפות" },
];
const SOURCE = { maccabi: "דף הזכאות של מכבי", maker: "חומרי היצרן", draft: "הצעה שלנו, ממתינה לאישור" } as const;

export default async function Rules() {
  await requireStaff();
  return (
    <div className="grid max-w-3xl gap-8">
      <div className="grid gap-3">
        <h1>כללי ההתאמה</h1>
        <p className="text-lg text-soft">אלה כל הכללים שקובעים את סדר המשאבות. הגרסה הנוכחית ({RULES_VERSION}) עדיין לא אושרה על ידי הצוות הרפואי. אם כלל מסוים לא נראה לכם נכון, רשמו מה צריך לשנות.</p>
      </div>
      {GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={g.id}>
          <h2 id={g.id} className="mb-3">{g.title}</h2>
          <ul className="panel divide-y divide-line !py-1">
            {RULES.filter((r) => r.group === g.id).map((r) => (
              <li key={r.id} className="grid gap-1 py-3"><p>{r.describe}</p><p><span className={r.source === "draft" ? "tag tag-warn" : "tag"}>{SOURCE[r.source]}</span></p></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
