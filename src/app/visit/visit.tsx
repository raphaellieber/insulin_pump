"use client";
import Link from "next/link";
import { useState } from "react";
import { usePicks } from "@/lib/reflections";
import { Priorities, topics } from "@/components/priorities";
import { PUMPS } from "@/lib/pumps";
import { events } from "@/lib/lab";
import { PrintButton } from "@/components/print-button";

const questions = [
  "מה ישתנה ביום רגיל אם אעבור למשאבה?",
  "אילו אפשרויות יש לי אם אמשיך בטיפול הנוכחי?",
  "אפשר לנסות לקרוא את המסך ולהפעיל את הכפתורים?",
  "האם הטלפון והחיישן שלי מתאימים לגרסה שמקבלים בארץ?",
  "איך מסתדרים עם ההתראות בלילה?",
  "מה צריך להכין ליום לימודים או לנסיעה?",
  "מה עושים בבריכה ובפעילות גופנית?",
  "איך אפשר לשתף קרובים ומתי הם צריכים להתערב?",
  "מה העלויות ומה אפשר להחזיר בתקופת הניסיון?",
  "מהי תוכנית הגיבוי האישית שלי ומי זמין לעזרה?",
  "מה עוד צריך לברר לפני שמחליטים?",
];
export function Visit() {
  const [before, clearBefore] = usePicks("before"),
    [after, clearAfter] = usePicks("after");
  const [comfort, clearComfort] = usePicks("comfort");
  const [sheet, set] = usePicks("sheet");
  const [family, clearFamily] = usePicks("family");
  const [showFamily, include] = useState(false);
  const chosen = questions.filter((q) => sheet[q]);
  const relevant = topics.filter((t) => before[t] || after[t]);
  function toggle(key: string) {
    set({ ...sheet, [key]: sheet[key] ? "" : "yes" });
  }
  function reset() {
    if (!confirm("למחוק את הבחירות, ההתרשמויות והשיחה המשפחתית בלשונית הזו? השאלון הנפרד לא יימחק.")) return;
    clearBefore({});
    clearAfter({});
    clearComfort({});
    clearFamily({});
    set({});
    include(false);
  }
  return (
    <div className="wrap max-w-5xl grid gap-5">
      <header className="grid gap-2">
        <h1>דף לפגישה במרפאה</h1>
        <p>לשיחה עם הצוות · אין כאן המלצה רפואית או דירוג.</p>
        <p className="no-print">
          הבחירות נשמרות בלשונית הזו בלבד. דף זה נפרד מהשאלון ואינו נשלח למרפאה. לפני הדפסה במכשיר משותף בדקו מה מופיע
          בסיכום.
        </p>
        <nav className="no-print flex flex-wrap gap-4">
          <Link className="link" href="/start">
            לפני ההתנסות
          </Link>
          <Link className="link" href="/lab">
            לתרגול בכל הדגמים
          </Link>
          <Link className="link" href="/family">
            לשיחה משפחתית
          </Link>
          <Link className="link" href="/questionnaire">
            לשאלון לפגישה
          </Link>
        </nav>
      </header>
      <Priorities phase="after" />
      <section className="panel grid gap-3 no-print">
        <h2>מה כדאי לשאול? אפשר לבחור עד חמש שאלות</h2>
        <div className="grid md:grid-cols-2 gap-x-4">
          {questions.map((q) => (
            <label key={q} className="min-h-12 flex gap-2 items-center">
              <input
                type="checkbox"
                checked={!!sheet[q]}
                disabled={chosen.length === 5 && !sheet[q]}
                onChange={() => toggle(q)}
              />
              {q}
            </label>
          ))}
        </div>
        <h2>אילו דגמים ארצה לנסות במרפאה?</h2>
        <div className="flex flex-wrap gap-4">
          {PUMPS.map((p) => (
            <label className="flex items-center min-h-11 gap-2" key={p.id}>
              <input type="checkbox" checked={!!sheet[p.id]} onChange={() => toggle(p.id)} />
              <bdi>{p.short}</bdi>
            </label>
          ))}
        </div>
        <label>
          מה הצעד הבא מבחינתי?
          <select value={sheet.next ?? ""} onChange={(e) => set({ ...sheet, next: e.target.value })}>
            <option value="">עוד לא החלטתי</option>
            <option>שיחה על המשך הטיפול הנוכחי</option>
            <option>התנסות במכשירים במרפאה</option>
            <option>בירור נוסף עם הצוות</option>
            <option>קביעת שיחה למועד מאוחר יותר</option>
          </select>
        </label>
        {Object.values(family).some(Boolean) && (
          <label>
            <input type="checkbox" checked={showFamily} onChange={(e) => include(e.target.checked)} /> לכלול בסיכום גם את
            העדפות המשפחה
          </label>
        )}
      </section>
      <section className="panel grid gap-4 print:text-sm">
        <h2>הסיכום שלי</h2>
        {!!relevant.length && (
          <div>
            <h3>מה חשוב לי</h3>
            {relevant.map((t) => (
              <p key={t}>
                <strong>{t}</strong> · לפני {before[t] || "—"} · עכשיו {after[t] || "—"}
              </p>
            ))}
          </div>
        )}
        {showFamily && (
          <div>
            <h3>בשיחה המשפחתית</h3>
            {topics.map(
              (t) =>
                (family["a" + t] || family["b" + t]) && (
                  <p key={t}>
                    {t} · אני {family["a" + t] || "—"} · מי שמלווה אותי {family["b" + t] || "—"}
                  </p>
                ),
            )}
          </div>
        )}
        <div>
          <h3>מה גיליתי בתרגול</h3>
          {PUMPS.map((p) => {
            const notes = Object.entries(events).flatMap(([k, [label]]) =>
              comfort[k + p.id] ? [label + " – " + comfort[k + p.id]] : [],
            );
            return (
              <p key={p.id}>
                <bdi className="font-semibold">{p.short}</bdi> {sheet[p.id] && "· ארצה לנסות במרפאה"} ·{" "}
                {notes.join(" / ") || "טרם סימנתי התרשמות"}
              </p>
            );
          })}
        </div>
        <div>
          <h3>השאלות שלי</h3>
          <ul className="list-disc ps-5">
            {chosen.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
          {!chosen.length && <p>________________________________</p>}
        </div>
        <p>הצעד הבא מבחינתי · {sheet.next || "עוד לא החלטתי"}</p>
        <p>מה סיכמנו יחד? ____________________ מועד לשיחה הבאה __________</p>
      </section>
      <div className="no-print flex flex-wrap gap-4">
        <PrintButton label="הדפסת דף הפגישה" />
        <button className="link" onClick={reset}>
          ניקוי הדף וההתרשמויות
        </button>
      </div>
    </div>
  );
}
