import type { Answers } from "@/lib/questions";
import { PrintButton } from "./print-button";

// Only non-sensitive topics belong in the default take-home sheet.
export function PreferenceSummary({ answers }: { answers: Answers }) {
  const priorities = [
    answers.tubing === "tubeless" && "בלי צינורית",
    answers.tubing === "detachable" && "אפשרות לנתק את המשאבה",
    answers.language === "essential" && "תפריטים בעברית",
    answers.water === "often" && "שחייה עם המשאבה",
    answers.size === "very" && "משאבה קטנה",
    answers.keepSensor === "important" && "המשך השימוש באותו חיישן",
    answers.extended === "essential" && "בולוס ממושך",
  ].filter((item): item is string => typeof item === "string");
  if (!priorities.length) return null;
  return (
    <section className="grid gap-3 rounded-3xl bg-mint p-5 sm:p-7">
      <h2>מה חשוב לכם, לפי התשובות</h2>
      <ul className="list-disc ps-5 text-lg">
        {priorities.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function PrintSummary() {
  return (
    <div id="print-summary" className="no-print grid justify-items-start gap-2">
      <h2>הדפסת הסיכום</h2>
      <label className="flex min-h-11 items-center gap-2">
        <input className="print-details" type="checkbox" autoComplete="off" />
        להדפיס גם את כל התשובות והפירוט על הדגמים, כולל מידע אישי
      </label>
      <PrintButton label="הדפסת הסיכום" />
    </div>
  );
}
