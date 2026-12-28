"use client";
import { useState } from "react";
import Link from "next/link";
import type { Answers } from "@/lib/questions";
import { PrintButton } from "./print-button";

// Only non-sensitive discussion topics belong in the default take-home sheet.
export function VisitSummary({ answers, sample = false }: { answers: Answers; sample?: boolean }) {
  const priorities = [
    answers.tubing === "tubeless" && "בלי צינורית",
    answers.tubing === "detachable" && "אפשרות לנתק את המשאבה",
    answers.language === "essential" && "תפריטים בעברית",
    answers.water === "often" && "שחייה עם המשאבה",
    answers.size === "very" && "משאבה קטנה",
    answers.keepSensor === "important" && "המשך השימוש באותו חיישן",
    answers.extended === "essential" && "בולוס ממושך",
  ].filter(Boolean);
  const prompts = [
    answers.concerns?.includes("alarms") && "אילו התראות אשמע בלילה?",
    answers.handling?.includes("vision") && "אפשר לנסות לקרוא את המסך יחד?",
    answers.handling?.includes("hands") && "אפשר לתרגל יחד את החלפת הציוד?",
    answers.concerns?.includes("failure") && "איך מכינים יחד תוכנית גיבוי למקרה של תקלה?",
    answers.water === "often" && "מה חשוב לדעת לפני שנכנסים למים עם הדגם הזה?",
    answers.language === "essential" && "איפה אפשר לראות את התפריטים בעברית?",
    answers.tubing === "unsure" && "אפשר לראות איך נושאים משאבה עם צינורית ובלי צינורית?",
    answers.extended === "unknown" && "מהו בולוס ממושך ומתי משתמשים בו?",
    answers.size === "very" && "אפשר לראות איך המשאבה נראית מתחת לבגדים?",
    "מה אצטרך לעשות בעצמי ביום רגיל?",
    "למי אפשר לפנות כשצריך עזרה?",
  ].filter((q): q is string => typeof q === "string");
  const [selected, pick] = useState(() => prompts.slice(0, 3));
  return (
    <section className="grid gap-3 rounded-3xl bg-mint p-5 sm:p-7">
      {priorities.length > 0 && (
        <p>
          <strong>מה חשוב לפי השאלון?</strong> {priorities.join(" · ")}
        </p>
      )}
      <h2>שאלות לפגישה במרפאה</h2>
      <details className="no-print">
        <summary className="cursor-pointer font-semibold py-2">בחירת שאלות להדפסה · עד חמש</summary>
        {prompts.map((q) => (
          <label key={q} className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={selected.includes(q)}
              disabled={selected.length >= 5 && !selected.includes(q)}
              onChange={() => pick(selected.includes(q) ? selected.filter((x) => x !== q) : [...selected, q])}
            />
            {q}
          </label>
        ))}
      </details>
      <ul className="list-disc ps-5 text-lg">
        {selected.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <Link href="/visit" className="link no-print">
        העדפות לפני ואחרי התרגול ודף שיחה להדפסה
      </Link>
      {!sample && (
        <a href="#print-summary" className="link no-print inline-flex min-h-11 items-center justify-self-start">
          לאפשרויות ההדפסה
        </a>
      )}
    </section>
  );
}

export function PrintSummary() {
  return (
    <div id="print-summary" className="no-print grid justify-items-start gap-2">
      <h2>הדפסה לפגישה</h2>
      <p>ההדפסה כוללת את הסיכום הקצר ואת השאלות לפגישה.</p>
      <label className="flex min-h-11 items-center gap-2">
        <input className="print-details" type="checkbox" autoComplete="off" />
        להדפיס גם את כל התשובות והפירוט על הדגמים, כולל מידע אישי
      </label>
      <PrintButton label="הדפסת הסיכום" />
    </div>
  );
}
