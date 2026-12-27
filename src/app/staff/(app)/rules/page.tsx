import { openPilot } from "@/lib/pilot";
import Link from "next/link";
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
  if (!openPilot()) await requireStaff();
  return (
    <div className="grid max-w-3xl gap-8">
      <div className="grid gap-3">
        <h1>כללי ההתאמה</h1>
        <p className="text-lg text-soft">אלה כל הכללים שקובעים את סדר המשאבות. הגרסה הנוכחית ({RULES_VERSION}) עדיין לא אושרה על ידי הצוות הרפואי. אם כלל מסוים לא נראה לכם נכון, רשמו מה צריך לשנות.</p>
      </div>
      <section className="panel grid gap-3">
        <h2>איך נקבע הסדר?</h2>
        <p>תחילה מפרידים בין משאבות שאפשר להשוות, משאבות שדורשות בירור ואפשרויות שאינן זמינות. בתוך קבוצת ההתאמה בלבד מסכמים נקודות להעדפות. שוויון בנקודות נותן מקום משותף. מגבלה או בירור אי אפשר לעקוף באמצעות ניקוד.</p>
        <p>להסבר של כל החלטה, פתחו את תיק המטופל. ליד כל נימוק מופיעים מזהה הכלל והשפעתו על הניקוד. נתוני זמן בטווח ופרטי השיחה האופציונליים אינם משפיעים על הניקוד.</p>
        <Link className="link" href="/staff/knowledge/compare">לטבלת המנגנונים והמקורות</Link>
      </section>
      {GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={g.id}>
          <h2 id={g.id} className="mb-3">{g.title}</h2>
          <ul className="panel divide-y divide-line !py-1">
            {RULES.filter((r) => r.group === g.id).map((r) => (
              <li id={r.id} key={r.id} className="grid scroll-mt-40 gap-1 py-3"><p>{r.describe}</p><p><span className={r.source === "draft" ? "tag tag-warn" : "tag"}>{SOURCE[r.source]}</span></p></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
