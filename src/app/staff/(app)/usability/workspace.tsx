"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  applyChange, boardSchema, choices, outcomes, score, stopHelp, tasks,
  type Board, type Change, type Entry,
} from "@/lib/usability";
import { saveObservation } from "./actions";
import { SessionForm } from "./session-form";
import "./usability.css";

const storageKey = "pump-usability-demo-v1";
const titles = { stop: "הסבב נעצר", pending: "טרם הושלם", fail: "לא עבר", pass: "עבר" };

function Badge({ status }: { status: keyof typeof titles }) {
  const color = status === "pass" ? "" : status === "pending" ? "tag-warn" : "tag-stop";
  return <span className={"tag " + color}>{titles[status]}</span>;
}

function describe(entry: Entry | null, i: number) {
  if (!entry) return "לא נבדק";
  return [
    outcomes[entry.code],
    entry.seconds !== undefined && entry.seconds + " שניות",
    entry.issue && choices(tasks[i]!, entry.code)[entry.issue]?.label,
  ].filter(Boolean).join(" · ");
}

type Props = { initial: Board; clinic?: { id: string; name: string; switchable: boolean } };

export function Workspace({ initial, clinic }: Props) {
  const [board, setBoard] = useState(initial);
  const [ready, setReady] = useState(!!clinic);
  const [view, setView] = useState<number | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const top = useRef<HTMLHeadingElement>(null);
  const number = view ?? board.rounds.length - 1;
  const round = board.rounds[number]!;
  const current = number === board.rounds.length - 1;
  const { rows, fixes, status } = score(round);
  const completed = rows.filter(row => row.valid === 5).length;

  useEffect(() => {
    if (clinic) return;
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) setBoard(boardSchema.parse(JSON.parse(saved)));
      setReady(true);
    } catch {
      setError("לא ניתן לקרוא את נתוני ההדגמה. פתחו לשונית חדשה עם אפשרות שמירה בדפדפן.");
    }
  }, [clinic]);

  function show(index: number | null) {
    setEditing(index);
    setError("");
    setNotice("");
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  async function save(change: Change) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      let next: Board;
      if (clinic) {
        const result = await saveObservation(clinic.id, board.revision, change);
        if (!result.board) return setError(result.error);
        next = result.board;
      } else {
        const updated = applyChange(board, change);
        if (!updated) return setError("בדקו שהזמן מתאים לסיבה שנבחרה ושיש לפחות ניסיון תקף אחד.");
        sessionStorage.setItem(storageKey, JSON.stringify(updated));
        next = updated;
      }
      setBoard(next);
      setView(null);
      show(null);
      setNotice("restart" in change ? "נפתח סבב חדש. הסבב הקודם זמין לצפייה." : "מפגש " + (change.index + 1) + " נשמר.");
    } catch {
      setError(clinic ? "השמירה נכשלה. בדקו את החיבור ונסו שוב." : "השמירה נכשלה. ודאו שהדפדפן מאפשר שמירה בלשונית.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="usability grid gap-5 min-w-0 mx-auto w-full max-w-4xl">
      <header className="grid gap-2">
        <h1 ref={top} tabIndex={-1}>בדיקת שימושיות</h1>
        <p>{clinic ? <>התוצאות משותפות לצוות {clinic.name}. {clinic.switchable && <Link className="link" href="/staff/usability">החלפת מרפאה</Link>}</>
          : <b className="text-sun-ink">הדגמה בלבד · התוצאות נשמרות בלשונית זו עד סגירתה. אין שיתוף עם המרפאה.</b>}</p>
        <p className="text-soft">מתעדים מפגשים לפי מספר בלבד, ללא פרטים מזהים או קישור לתיק. הציון מתייחס לאתר.</p>
      </header>
      {!ready ? <p role="status">{error || "טוענים…"}</p> : editing !== null ?
        <SessionForm round={round} index={editing} busy={busy} error={error}
          onCancel={() => { if (window.confirm("לחזור לסיכום בלי לשמור את השינויים?")) show(null); }}
          onSave={session => save({ index: editing, session })} /> : <>
        {notice && <p role="status" className="no-print text-brand-deep font-medium">{notice}</p>}
        {error && <p role="alert" className="text-alert">{error}</p>}
        <section className="panel grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>סבב {number + 1} <Badge status={status}/></h2>
            {board.rounds.length > 1 && <label className="field no-print">
              <span className="sr-only">בחירת סבב</span>
              <select value={number} disabled={busy} onChange={e => { setView(Number(e.target.value)); setNotice(""); setError(""); }}>
                {board.rounds.map((_, i) => <option key={i} value={i}>סבב {i+1} · {i === board.rounds.length-1 ? "נוכחי" : "לצפייה"}</option>)}
              </select>
            </label>}
          </div>
          {status === "stop" && <p className="rounded-xl bg-alert-pale text-alert p-3">{stopHelp} יש לברר ולתקן לפני סבב נוסף.</p>}
          <p>כל אחת מ־6 המשימות דורשת לפחות 4 הצלחות עצמאיות בזמן מתוך 5 ניסיונות תקפים של אנשים שונים. אירוע עצירה אחד פוסל את הסבב.</p>
          {round.length > 0 && <p className="font-medium">מספר המפגשים בסבב הוא {round.length} · {completed} מתוך 6 משימות נבדקו עם חמישה משתתפים</p>}
          {round.length >= 5 && status === "pending" && <p>תעדו משתתף חדש רק במשימות שבהן חסרים ניסיונות.</p>}
          {status === "fail" && <p>תקנו את המשימות שלא עברו ובדקו שוב עם חמישה משתתפים חדשים.</p>}
          <div className="flex gap-3 flex-wrap no-print">
            {current && status === "pending" && <button className="btn btn-main" onClick={() => show(round.length)}>תיעוד מפגש {round.length + 1}</button>}
            {current && status !== "pending" && <button className="btn btn-main" disabled={busy} onClick={() => {
              if (window.confirm("האם הסתיימו הבירור והתיקונים ואפשר לפתוח סבב חדש? הסבב הנוכחי יישמר לצפייה בלבד.")) void save({ restart: true });
            }}>סבב חדש</button>}
            {round.length > 0 && <button className="btn btn-quiet" onClick={() => window.print()}>הדפסת סיכום</button>}
          </div>
        </section>

        {fixes.length > 0 && <section className="grid gap-3">
          <h2>מה לתקן קודם?</h2>
          <ol className="panel divide-y divide-line">
            {fixes.map((issue, n) => <li className="py-3 first:pt-0 last:pb-0" key={n}>
              <div className="flex flex-wrap gap-2 items-center">
                <span className={"tag " + (issue.priority === 0 ? "tag-stop" : "tag-warn")}>{["עצירה", "חסימה", "נדרש רמז"][issue.priority]}</span>
                <b>{issue.task}. {issue.title} · {issue.count} מתוך {rows[issue.task-1]!.valid} ניסיונות</b>
              </div>
              <p className="mt-1">{issue.label}</p>
              <p className="text-brand-deep font-medium">{issue.fix}</p>
            </li>)}
          </ol>
        </section>}
        <section className="grid gap-3">
          <h2>תוצאות לפי משימה</h2>
          <ol className="panel divide-y divide-line">
            {rows.map((row, i) => <li key={row.title} className="py-3 first:pt-0 last:pb-0">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h3>{i+1}. {row.title}</h3>
                {row.stop ? <span className="tag tag-stop">עצירה</span> : <Badge status={row.status}/>}
              </div>
              <p className="text-soft mt-1">{row.valid ? <>עצמאי {row.pass} · עם רמז {row.hint} · לא עבר {row.fail + row.stop} · חסרים {5 - row.valid}</> : "טרם נבדק"} · עד {row.minutes} דקות</p>
            </li>)}
          </ol>
        </section>
        {!!round.length && <section className="grid gap-3 no-print">
          <h2>מפגשים שנשמרו</h2>
          {round.map((session, index) => <details key={number + "-" + index} className="panel">
            <summary className="cursor-pointer min-h-11 font-medium">מפגש {index+1} · {session.filter(e => e?.code === "pass").length} הצלחות עצמאיות</summary>
            <ul className="grid gap-2 mb-3">
              {session.map((entry, i) => <li key={i}><b>{tasks[i]!.title}</b> · {describe(entry, i)}</li>)}
            </ul>
            {current && status !== "stop" && <button className="btn btn-quiet" onClick={() => show(index)}>עריכת מפגש {index+1}</button>}
          </details>)}
        </section>}
      </>}
    </div>
  );
}
