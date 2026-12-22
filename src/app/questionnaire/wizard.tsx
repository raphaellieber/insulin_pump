"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { QUESTIONS, answerLabel, type Answers, type Question } from "@/lib/questions";
import { saveAnswer, submitAnswers } from "./actions";

const START = -1;
const REVIEW = QUESTIONS.length;

export function Wizard({ firstName, saved }: { firstName: string; saved: Answers }) {
  const [answers, setAnswers] = useState<Answers>(saved);
  const [step, setStep] = useState(START);
  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const resume = Object.keys(saved).length > 0;

  // Move focus to the new heading so keyboard and screen reader users follow the change of screen.
  useEffect(() => { if (step !== START) heading.current?.focus(); }, [step]);

  const q = QUESTIONS[step];

  function next() {
    if (!q) return;
    const value = answers[q.id];
    if (value == null) return setStep(step + 1);
    start(async () => {
      const { ok } = await saveAnswer(q.id, value).catch(() => ({ ok: false }));
      setFailed(!ok);
      if (ok) setStep(step + 1);
    });
  }

  function submit() {
    start(async () => {
      const result = await submitAnswers();
      setMissing(result?.missing ?? []);
    });
  }

  if (step === START) {
    const first = QUESTIONS.findIndex((item) => !answers[item.id]);
    return (
      <div className="wrap grid max-w-xl gap-6">
        <span className="spot block spot-clipboard" aria-hidden="true" />
        <h1>שלום {firstName}</h1>
        <div className="grid gap-3 text-lg">
          <p>השאלון יעזור לצוות להבין מה חשוב לכם במשאבה. אין תשובות נכונות או לא נכונות, ואפשר לשנות כל תשובה עד השליחה.</p>
          <p>יש בו 13 שאלות קצרות. התשובות נשמרות תוך כדי המילוי, כך שאפשר לעצור ולהמשיך אחר כך.</p>
        </div>
        <div className="panel grid gap-2">
          <p className="font-medium">עוד לא ראיתם איך משאבה עובדת?</p>
          <p>כדאי לצפות קודם בסרטון קצר, של כדקה. אחריו יהיה לכם קל יותר לענות.</p>
          <Link href="/learn" className="link justify-self-start py-1">לסרטון (ואחר כך חזרו לכאן)</Link>
        </div>
        <button type="button" className="btn btn-main justify-self-start" onClick={() => setStep(first === -1 ? REVIEW : first)}>
          {resume ? "המשך מהמקום שבו עצרתי" : "מתחילים"}
        </button>
      </div>
    );
  }

  if (!q) {
    return (
      <div className="wrap grid max-w-xl gap-6">
        <h1 ref={heading} tabIndex={-1} className="outline-none">רגע לפני ששולחים</h1>
        <ul className="panel divide-y divide-line !py-0">
          {QUESTIONS.map((item, i) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="text-sm text-soft">{item.title}</p>
                <p className={missing.includes(item.id) ? "font-medium text-alert" : "font-medium"}>{answerLabel(item, answers[item.id])}</p>
              </div>
              <button type="button" className="link shrink-0 py-1" onClick={() => setStep(i)}>שינוי<span className="sr-only">: {item.title}</span></button>
            </li>
          ))}
        </ul>
        {missing.length > 0 && <p role="alert" className="text-alert">יש שאלות שעוד לא עניתם עליהן ({missing.length}). הן מסומנות באדום.</p>}
        <button type="button" className="btn btn-main" onClick={submit} disabled={pending}>{pending ? "שולחים…" : "שליחה לצוות המרפאה"}</button>
      </div>
    );
  }

  return (
    <div className="wrap grid max-w-xl gap-6">
      <div className="grid gap-2">
        <p className="text-base font-medium text-brand">שאלה {step + 1} מתוך {QUESTIONS.length}</p>
        <progress value={step + 1} max={QUESTIONS.length} className="bar" aria-label="התקדמות בשאלון" />
      </div>
      <div className="grid gap-2">
        <h1 ref={heading} tabIndex={-1} id="question" className="!text-2xl outline-none sm:!text-3xl">{q.title}</h1>
        {q.help && <p className="text-soft">{q.help}</p>}
      </div>
      <Field q={q} value={answers[q.id]} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} />
      {failed && <p role="alert" className="text-alert">התשובה לא נשמרה. בדקו את החיבור לאינטרנט ונסו שוב. אם זה קורה שוב, פתחו מחדש את הקישור.</p>}
      <div className="flex gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => setStep(step - 1)}>חזרה</button>
        <button type="button" className="btn btn-main flex-1" onClick={next} disabled={pending || (!q.text && !answers[q.id]?.length)}>{pending ? "שומרים…" : "המשך"}</button>
      </div>
    </div>
  );
}

function Field({ q, value, onChange }: { q: Question; value: string | string[] | undefined; onChange: (v: string | string[]) => void }) {
  if (q.text) {
    return <textarea aria-labelledby="question" rows={5} maxLength={1000} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
  const picked = Array.isArray(value) ? value : [];
  // "None of these" and the other choices rule each other out.
  const flip = (v: string) =>
    onChange(picked.includes(v) ? picked.filter((x) => x !== v) : v === "none" ? ["none"] : [...picked.filter((x) => x !== "none"), v]);
  return (
    <div role={q.multiple ? "group" : "radiogroup"} aria-labelledby="question" className="grid gap-3">
      {q.options.map((o) => (
        <label key={o.value} className="choice">
          {q.multiple
            ? <input type="checkbox" checked={picked.includes(o.value)} onChange={() => flip(o.value)} />
            : <input type="radio" name={q.id} checked={value === o.value} onChange={() => onChange(o.value)} />}
          <span><span className="text-lg">{o.label}</span>{o.hint && <span className="block text-sm text-soft">{o.hint}</span>}</span>
        </label>
      ))}
    </div>
  );
}
