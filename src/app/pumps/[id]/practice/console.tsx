"use client";
import { useState } from "react";
import type { Pump } from "@/lib/pump-types";
import { systems } from "@/lib/systems";

const modes = { regular: "שגרה", activity: "פעילות", sleep: "לילה" } as const;
type Mode = keyof typeof modes;
const stages = ["יש קשר", "אין נתונים", "נתונים חוזרים"];

// A qualitative device state explorer. No dosing, patient data or physiological prediction.
export function DeviceConsole({ pump: p }: { pump: Pump }) {
  const [mode, setMode] = useState<Mode>("regular");
  const [stage, setStage] = useState(0);
  const [phone, setPhone] = useState(true);
  const [meal, setMeal] = useState(0);
  const [choice, setChoice] = useState("");
  const s = systems[p.id];
  const mini = p.id === "minimed-780g",
    pod = p.tubeless,
    mobi = !!p.needsPhone;
  const detached = mobi && !phone;
  const screen = pod ? "שלט ה־Pod" : mini ? "מסך המשאבה" : mobi ? "אפליקציית Mobi" : "מסך המגע";
  const noSignal = stage === 1;
  const modeName =
    mode === "regular"
      ? "מצב רגיל"
      : mode === "activity"
        ? mini
          ? "יעד זמני"
          : "מצב פעילות"
        : s.extended
          ? "מצב שינה"
          : pod
            ? "יעד לילה"
            : "מצב רגיל בלילה";
  return (
    <section className="panel grid items-center gap-6 md:grid-cols-2">
      <div className="grid gap-4">
        <h2>נסו לשנות את המצב</h2>
        <p>בחרו מה קורה עכשיו ובדקו מה משתנה במערכת. אפשר לנסות גם כשאין קשר עם הטלפון.</p>
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-mint p-1">
          {(Object.keys(modes) as Mode[]).map((k) => (
            <button
              className="rounded-xl px-1 py-3 font-medium aria-pressed:bg-brand aria-pressed:text-white"
              key={k}
              aria-pressed={k === mode}
              onClick={() => {
                setMode(k);
                setMeal(0);
              }}
            >
              {modes[k]}
            </button>
          ))}
        </div>
        <div>
          <p className="mb-2 font-medium">קשר בין המשאבה לחיישן</p>
          <div className="grid grid-cols-3 gap-2">
            {stages.map((s, i) => (
              <button
                key={s}
                aria-pressed={stage === i}
                onClick={() => {
                  setStage(i);
                  setMeal(0);
                }}
                className="rounded-xl border border-line p-2 text-sm aria-pressed:border-brand aria-pressed:bg-mint"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={phone}
            onChange={(e) => {
              setPhone(e.target.checked);
              setMeal(0);
            }}
          />
          הטלפון זמין
        </label>
        <p role="status" className="rounded-xl bg-paper p-4">
          {stage === 1 ? s.lost : stage === 2 ? s.recovery : mode === "regular" ? s.regular + ". " + s.correction : s[mode]}
        </p>
        {!phone && (
          <p>
            {mobi
              ? "בלי האייפון אין גישה למחשבון באפליקציה. אם הוגדרה מראש מנה מהירה בכפתור, היא עובדת בצעדים קבועים."
              : pod
                ? "מחשבון הארוחה נמצא בשלט. דרישות הטלפון תלויות בחיישן שבחרתם."
                : "המחשבון זמין במשאבה. החיבור בין המשאבה לחיישן נפרד מהחיבור לטלפון."}
          </p>
        )}
      </div>
      <div className="mx-auto grid w-full max-w-sm justify-items-center gap-3">
        <div
          className={
            "grid min-h-72 w-full content-between gap-4 rounded-[2.4rem] border-[10px] border-[#293e51] bg-[#0c263c] p-5 text-white shadow-lg " +
            (mini ? "!max-w-72" : "")
          }
        >
          <div className="flex justify-between gap-2 text-sm">
            <bdi>{screen}</bdi>
            <span>הדגמה</span>
          </div>
          <div aria-live="polite" className="grid gap-3 text-center">
            {detached ? (
              <p>אין חיבור לאייפון</p>
            ) : meal === 0 ? (
              <>
                <span className="font-semibold text-[#a9ede0]">{modeName}</span>
                <svg viewBox="0 0 230 74" className="mx-auto w-full" aria-hidden>
                  <rect x="0" y="15" width="230" height="42" fill="#244b59" rx="5" />
                  <path d="M2 42 Q21 22 38 36 T78 36 T115 44" stroke="#a9ede0" fill="none" strokeWidth="3" />
                  {stage !== 0 && <path d="M116 44H166" stroke="#f8c55d" strokeDasharray="3 6" strokeWidth="2" />}
                  {!noSignal && (
                    <path
                      d={stage === 0 ? "M115 44 Q147 50 165 32 T227 25" : "M166 32 Q195 15 227 25"}
                      stroke="#a9ede0"
                      fill="none"
                      strokeWidth="3"
                    />
                  )}
                  {!noSignal && <circle cx="226" cy="25" r="4" fill="#f8c55d" />}
                </svg>
                <p>
                  {noSignal
                    ? pod
                      ? "Limited · מצב מוגבל"
                      : mini
                        ? "בדיקת מצב SmartGuard"
                        : "ההתאמה האוטומטית נפסקה"
                    : stage === 2
                      ? "נתוני החיישן חזרו"
                      : "מתקבלים נתוני חיישן"}
                </p>
              </>
            ) : meal === 1 ? (
              <>
                <strong>בחירת ארוחה לדוגמה</strong>
                {["ארוחת בוקר", "ארוחת ערב"].map((label) => (
                  <button
                    className="rounded-xl bg-white p-3 text-[#123448]"
                    key={label}
                    onClick={() => {
                      setChoice(label);
                      setMeal(2);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </>
            ) : meal === 2 ? (
              <>
                <strong>{choice}</strong>
                <p>כמות הפחמימות לדוגמה הוזנה. כאן בודקים את הצעת המחשבון לפני האישור.</p>
              </>
            ) : (
              <p>התרגול הסתיים. לא חושב מינון ולא ניתן אינסולין.</p>
            )}
          </div>
          {!detached && (
            <div className="grid gap-2">
              {stage === 0 && meal !== 1 && (
                <button
                  className="rounded-xl bg-[#b1ebde] p-3 font-semibold text-[#102c42]"
                  onClick={() => setMeal(meal === 0 ? 1 : meal === 2 ? 3 : 0)}
                >
                  {meal === 0 ? "מחשבון ארוחה לדוגמה" : meal === 2 ? "אישור בתרגול בלבד" : "חזרה למסך הראשי"}
                </button>
              )}
              {(meal === 1 || meal === 2) && (
                <button className="underline" onClick={() => setMeal(0)}>
                  ביטול
                </button>
              )}
            </div>
          )}
        </div>
        <p className="text-center text-sm text-soft">התרשים להמחשה בלבד. צורת המסך והלחצנים במכשיר שונה.</p>
        <button
          className="link"
          onClick={() => {
            setStage(0);
            setMode("regular");
            setMeal(0);
            setPhone(true);
          }}
        >
          איפוס ההדגמה
        </button>
      </div>
    </section>
  );
}
