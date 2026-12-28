"use client";
import { JourneyArt } from "@/components/journey-art";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { EXTRAS, visibleQuestions, withAnswer, answerLabel, type Answers, type Question } from "@/lib/questions";

const START = -1;

type Props = {
  saved: Answers;
  revision: number;
  firstName?: string;
  migrated?: boolean;
  pilot?: boolean;
  onReset?: () => void;
} & (
  | { preview: true; save?: never; submit?: never }
  | {
      preview?: false;
      save: (revision: number, id: string, value: string | string[]) => Promise<{ ok: boolean }>;
      submit: (revision: number, extras: Answers) => Promise<{ missing: string[]; failed?: boolean }>;
    }
);

export function Wizard({ revision, saved, save, submit, firstName, migrated, preview, pilot, onReset }: Props) {
  const current = useRef(revision);
  const [answers, setAnswers] = useState<Answers>(saved);
  const [step, setStep] = useState(START);
  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const [stored, setStored] = useState(saved);
  const resume = Object.keys(stored).length > 0;

  // Move focus to the new heading so keyboard and screen reader users follow the change of screen.
  useEffect(() => {
    if (step !== START) heading.current?.focus();
  }, [step]);

  const QUESTIONS = visibleQuestions(answers);
  const REVIEW = QUESTIONS.length;
  const q = QUESTIONS[step];
  const [extras, setExtras] = useState(false);
  const [editing, setEditing] = useState(false);

  function next() {
    if (!q) return;
    const value = answers[q.id];
    if (value == null) return setStep(step + 1);
    start(async () => {
      const { ok } = preview ? { ok: true } : await save(current.current, q.id, value).catch(() => ({ ok: false }));
      setFailed(!ok);
      if (ok) {
        current.current++;
        const savedNow = withAnswer(stored, q.id, value);
        setStored(savedNow);
        const missingIndex = visibleQuestions(savedNow).findIndex((item) => !savedNow[item.id]);
        setStep(editing ? (missingIndex < 0 ? visibleQuestions(savedNow).length : missingIndex) : step + 1);
        setEditing(false);
      }
    });
  }

  function finish() {
    if (preview) return;
    start(async () => {
      const result = await submit(current.current, answers).catch(() => ({ missing: [], failed: true }));
      setFailed(result?.failed ?? false);
      setMissing(result?.missing ?? []);
    });
  }

  if (step === START) {
    const first = QUESTIONS.findIndex((item) => !stored[item.id]);
    return (
      <div className="wrap grid max-w-xl gap-6 welcome">
        <JourneyArt art="clipboard" className="block" />
        <h1>{pilot ? "שאלון התאמה לדוגמה" : <>שלום {firstName}</>}</h1>
        <div className="grid gap-3 text-lg">
          <p>
            עד 13 שאלות יעזרו לכם להשוות בין המשאבות לפי מה שחשוב לכם.{" "}
            {pilot ? "אפשר לערוך את התשובות גם אחרי הצגת התוצאות." : "אפשר לשנות כל תשובה עד השליחה."}
          </p>
          {pilot ? (
            <p>השתמשו בפרטים בדויים בלבד. התשובות נשמרות בלשונית הזו ואינן נשלחות למרפאה.</p>
          ) : (
            !preview && <p>בכל לחיצה על ״המשך״ התשובה נשמרת, ואפשר לחזור לכאן מאוחר יותר.</p>
          )}
          {migrated && <p className="tag tag-warn">השאלון התעדכן. התשובות הקודמות שמורות במרפאה. אנא מלאו את הגרסה החדשה.</p>}
        </div>
        <div className="panel grid gap-2">
          <p className="font-medium">עוד לא ראיתם איך משאבה עובדת?</p>
          <p>כדאי לצפות קודם בסרטון קצר, של כדקה. אחריו יהיה לכם קל יותר לענות.</p>
          <Link href="/learn" className="link justify-self-start py-1">
            לסרטון (ואחר כך חזרו לכאן)
          </Link>
        </div>
        <button type="button" className="btn btn-main justify-self-start" onClick={() => setStep(first === -1 ? REVIEW : first)}>
          {resume ? "המשך מהמקום שבו עצרתי" : "מתחילים"}
        </button>
        {resume && onReset && (
          <button className="link justify-self-start" onClick={onReset}>
            התחלה מחדש
          </button>
        )}
      </div>
    );
  }

  if (!q) {
    return (
      <div className="wrap grid max-w-xl gap-6 review">
        <h1 ref={heading} tabIndex={-1} className="outline-none">
          {pilot ? "בדיקת התשובות" : "רגע לפני ששולחים"}
        </h1>
        <ul className="panel divide-y divide-line !py-0">
          {QUESTIONS.map((item, i) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="text-sm text-soft">{item.title}</p>
                <p className={missing.includes(item.id) ? "font-medium text-alert" : "font-medium"}>
                  {answerLabel(item, answers[item.id])}
                </p>
              </div>
              <button
                type="button"
                className="link min-h-11 shrink-0 px-2"
                disabled={pending}
                onClick={() => {
                  setEditing(true);
                  setStep(i);
                }}
              >
                שינוי<span className="sr-only">: {item.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <details className="panel" open={extras} onToggle={(e) => setExtras(e.currentTarget.open)}>
          <summary className="cursor-pointer font-semibold">עוד דברים שחשוב לספר לצוות (לא חובה)</summary>
          {!preview && !pilot && <p>הפרטים האלה יישלחו רק כשתשלחו את השאלון.</p>}
          {EXTRAS.map((item) => (
            <section key={item.id} className="mt-5 grid gap-2">
              <h2 id={"question-" + item.id} className="!text-lg">
                {item.title}
              </h2>
              <p>{item.help}</p>
              <Field q={item} value={answers[item.id]} onChange={(v) => setAnswers({ ...answers, [item.id]: v })} />
            </section>
          ))}
        </details>
        {failed && <p role="alert">השאלון לא נשלח. רעננו את העמוד ונסו שוב.</p>}
        {missing.length > 0 && (
          <p role="alert" className="text-alert">
            יש שאלות שעוד לא עניתם עליהן ({missing.length}). הן מסומנות באדום.
          </p>
        )}
        <button type="button" className="btn btn-main" onClick={finish} disabled={pending || preview}>
          {pilot ? "הצגת התוצאות" : preview ? "השליחה מושבתת בהדגמה" : pending ? "שולחים…" : "שליחה לצוות המרפאה"}
        </button>
      </div>
    );
  }

  const help = q.help;
  return (
    <div className="wrap grid max-w-xl gap-6 survey">
      <div className="grid gap-2">
        <p className="text-base font-medium text-brand">
          שאלה {step + 1} מתוך {QUESTIONS.length}
        </p>
        <progress value={step + 1} max={QUESTIONS.length} className="bar" aria-label="התקדמות בשאלון" />
      </div>
      <div className="grid gap-2">
        <h1 ref={heading} tabIndex={-1} id={"question-" + q.id} className="!text-2xl outline-none sm:!text-3xl">
          {q.title}
        </h1>
        {help && <p className="text-soft">{help}</p>}
      </div>
      <fieldset disabled={pending}>
        <Field q={q} value={answers[q.id]} onChange={(v) => setAnswers(withAnswer(answers, q.id, v))} />
      </fieldset>
      {failed && (
        <p role="alert" className="text-alert">
          התשובה לא נשמרה. בדקו את החיבור לאינטרנט ונסו שוב. אם זה קורה שוב, רעננו את העמוד והיכנסו שוב לחשבון.
        </p>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          className="btn btn-quiet"
          disabled={pending}
          onClick={() => {
            setAnswers({
              ...stored,
              ...Object.fromEntries(EXTRAS.filter((x) => answers[x.id]).map((x) => [x.id, answers[x.id]!])),
            });
            setEditing(false);
            setStep(step - 1);
          }}
        >
          חזרה
        </button>
        <button
          type="button"
          className="btn btn-main flex-1"
          onClick={next}
          disabled={pending || (!q.text && !answers[q.id]?.length)}
        >
          {pending ? "שומרים…" : "המשך"}
        </button>
      </div>
    </div>
  );
}

function Field({
  q,
  value,
  onChange,
}: {
  q: Question;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
}) {
  if (q.text) {
    return (
      <textarea
        aria-labelledby={"question-" + q.id}
        rows={5}
        maxLength={1000}
        value={(value as string) ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  const picked = Array.isArray(value) ? value : [];
  // "None of these" and the other choices rule each other out.
  const flip = (v: string) =>
    onChange(
      picked.includes(v)
        ? picked.filter((x) => x !== v)
        : ["none", "any"].includes(v)
          ? [v]
          : [...picked.filter((x) => !["none", "any"].includes(x)), v],
    );
  return (
    <div role={q.multiple ? "group" : "radiogroup"} aria-labelledby={"question-" + q.id} className="grid gap-3">
      {q.options.map((o) => (
        <label key={o.value} className="choice">
          {q.multiple ? (
            <input type="checkbox" value={o.value} checked={picked.includes(o.value)} onChange={() => flip(o.value)} />
          ) : (
            <input type="radio" value={o.value} name={q.id} checked={value === o.value} onChange={() => onChange(o.value)} />
          )}
          <span>
            <span className="text-lg">{o.label}</span>
            {o.hint && <span className="block text-sm text-soft">{o.hint}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}
