"use client";
import { usePicks } from "@/lib/reflections";
export const topics = [
  "נשיאה בלי צינורית",
  "אפשרות לנתק",
  "קריאת המסך",
  "הפעלה בלי טלפון",
  "שחייה",
  "התרעות בלילה",
  "שיתוף עם המשפחה",
  "להישאר עם אותו חיישן",
  "הפעלה בעברית",
];
const levels = ["עוד לא החלטתי", "הכרחי לי", "חשוב לי", "יתרון מבחינתי", "לא משנה לי"];
export function Priorities() {
  const [picks, set] = usePicks("before");
  return (
    <section className="panel grid gap-4 no-print">
      <h2>מה חשוב לי?</h2>
      <p>אפשר לדלג. הבחירות לא משנות את סדר הדגמים, והן נשמרות בלשונית הזו בלבד.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => (
          <label key={t} className="grid content-start gap-1">
            {t}
            <select
              value={picks[t] ?? levels[0]}
              onChange={(e) => set({ ...picks, [t]: e.target.selectedIndex ? e.target.value : "" })}
            >
              {levels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button className="link justify-self-start" onClick={() => set({})}>
        ניקוי הבחירות בחלק הזה
      </button>
    </section>
  );
}
