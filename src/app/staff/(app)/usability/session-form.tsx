"use client";

import { useState } from "react";
import {
  choices, outcomes, score, stopHelp, tasks, timedOut,
  type Entry, type Outcome, type Round, type Session,
} from "@/lib/usability";

type Props = {
  round: Round;
  index: number;
  busy: boolean;
  error: string;
  onSave: (session: Session) => void;
  onCancel: () => void;
};

export function SessionForm({ round, index, busy, error, onSave, onCancel }: Props) {
  const old = round[index];
  const [draft, setDraft] = useState<Session>(() => old ?? tasks.map(() => null));
  const [warning, setWarning] = useState("");
  const { rows } = score(round);
  const locked = (i: number) => rows[i]!.valid === 5 && (!old?.[i] || old[i]?.code === "missing");
  const session = draft.map((entry, i) => {
    if (!entry || !timedOut(tasks[i]!, entry) || entry.code === "fail") return entry;
    return { ...entry, code: "fail" as const, issue: "time" };
  });
  const stopped = session.some(e => e?.code === "stop");
  const independent = session.filter(e => e?.code === "pass").length;

  function update(i: number, entry: Entry) {
    setDraft(draft.map((e, j) => i === j ? entry : e));
    setWarning("");
  }

  return (
    <form className="grid gap-4" autoComplete="off" onSubmit={event => {
      event.preventDefault();
      if (!session.some(e => e && e.code !== "missing")) {
        setWarning("אין ניסיון תקף במפגש. תעדו מפגש עם משתתף אחר.");
        return;
      }
      if (stopped && !window.confirm("שמירת אירוע עצירה תשהה את הסבב ותשמור את הציונים המקוריים. לשמור?")) return;
      onSave(session);
    }}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2>{old ? "עריכת מפגש" : "תיעוד מפגש"} {index + 1}</h2>
        <button className="link min-h-11" type="button" disabled={busy} onClick={onCancel}>חזרה בלי שמירה</button>
      </div>
      <p>מפגש אחד לכל משתתף. סמנו ״עצמאי״ רק אם כל התנאים התקיימו בזמן, ללא רמז מהצוות. רמזי האתר מותרים.</p>
      <details className="text-soft">
        <summary className="cursor-pointer min-h-11 font-medium text-brand-deep">מתי לסמן רמז, כישלון, חוסר או עצירה?</summary>
        <ul className="grid gap-2 pb-3">
          <li><b>עם רמז</b> · המשימה הושלמה בזמן אחרי הכוונה מהצוות. חזרה אחת על ההוראה מותרת גם בהצלחה עצמאית.</li>
          <li><b>לא עבר</b> · נגמר הזמן, הצוות ביצע שלב, הייתה תקלה באתר, קושי שמנע השלמה או טעות בהסבר.</li>
          <li><b>חסר</b> · ויתור אישי או הפרעה חיצונית. נדרש ניסיון של אדם אחר.</li>
          <li><b>עצירה</b> · חשש להפעלת ציוד, בחירת טיפול, שליחה למרפאה, הזנת פרטים אמיתיים או פעולה לפי ההדגמה. {stopHelp}</li>
        </ul>
      </details>
      {tasks.map((task, i) => {
        if (locked(i)) return null;
        const entry = draft[i];
        const code = entry?.code;
        const over = entry && timedOut(task, entry);
        return (
          <fieldset className="panel min-w-0" key={i} disabled={busy}>
            <legend className="sr-only">{i + 1}. {task.title}</legend>
            <div className="flex flex-wrap justify-between gap-2 items-center">
              <h3 className="text-lg">{i + 1}. {task.title}</h3>
              <span className="tag">עד {task.minutes} דקות</span>
            </div>
            <p className="text-soft mt-1 mb-3">{task.goal}</p>
            <div className="observation-options">
              {(Object.keys(outcomes) as Outcome[]).map(value => (
                <label key={value} className="choice" data-stop={value === "stop"}>
                  <input type="radio" name={"task-" + i} value={value} required={!stopped}
                    checked={code === value} onChange={() => update(i, {
                      code: value, seconds: value === "missing" || value === "stop" ? undefined : entry?.seconds,
                    })} />
                  {outcomes[value]}
                </label>
              ))}
            </div>
            {code === "missing" && <p className="mt-2">המשימה תישאר פתוחה למשתתף אחר.</p>}
            {code === "stop" && <p role="alert" className="mt-3 rounded-xl bg-alert-pale text-alert p-3">{stopHelp} אפשר לשמור גם בלי לסמן את שאר המשימות.</p>}
            {code && code !== "missing" && <div className="mt-3 flex gap-3 items-end flex-wrap">
              {code !== "stop" && <label className="field max-w-44">
                <span>זמן בשניות (רשות)</span>
                <input type="number" min={0} max={3599} inputMode="numeric" value={entry.seconds ?? ""}
                  onChange={e => update(i, { ...entry, seconds: e.target.value === "" ? undefined : e.target.valueAsNumber })} />
              </label>}
              {code !== "pass" && !(code === "hint" && over) && (
                <label className="field min-w-0 grow basis-64">
                  <span>{code === "stop" ? "סיבת העצירה" : "מה היה הקושי העיקרי?"}</span>
                  <select required className="min-w-0" value={entry.issue ?? ""}
                    onChange={e => update(i, { ...entry, issue: e.target.value })}>
                    <option value="">בחרו סיבה</option>
                    {Object.entries(choices(task, code)).map(([key, item]) =>
                      <option value={key} key={key}>{item.label}</option>)}
                  </select>
                </label>
              )}
            </div>}
            {over && <p role="status" className="text-alert mt-2">חריגה ממגבלת הזמן. התוצאה תירשם כ״לא עבר״.</p>}
            {entry?.issue === "time" && entry.seconds !== undefined && entry.seconds < task.minutes * 60 &&
              <p role="alert" className="text-alert mt-2">הזמן קצר מהמגבלה. בדקו את מספר השניות או את הסיבה.</p>}
          </fieldset>
        );
      })}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <span role="status">{stopped ? "נדרשת עצירה" : "הושלמו באופן עצמאי " + independent + " מתוך " + rows.filter((_, i) => !locked(i)).length}</span>
        <button className="btn btn-main" disabled={busy}>{busy ? "שומרים…" : stopped ? "שמירה והשהיית הסבב" : "שמירת המפגש"}</button>
      </div>
      {(error || warning) && <p role="alert" className="text-alert">{error || warning}</p>}
    </form>
  );
}
