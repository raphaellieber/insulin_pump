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
export function Priorities({ phase }: { phase: "before" | "after" }) {
  const [picks, set] = usePicks(phase);
  const [before] = usePicks("before");
  return (
    <section className="panel grid gap-4 no-print">
      <h2>{phase === "before" ? "לפני ההתנסות · מה חשוב לי?" : "אחרי ההתנסות · מה חשוב לי עכשיו?"}</h2>
      <p>אפשר לדלג. הבחירות אינן משנות את סדר הדגמים. הן נשמרות בלשונית הזו בלבד ומופיעות בדף ההכנה לפגישה.</p>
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
            {phase === "after" && before[t] && <small className="text-soft">לפני ההתנסות · {before[t]}</small>}
          </label>
        ))}
      </div>
      <button className="link justify-self-start" onClick={() => set({})}>
        ניקוי הבחירות בחלק הזה
      </button>
    </section>
  );
}
