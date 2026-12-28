"use client";
import type { PendingChoice } from "@/components/pilot-store";
import { PUMPS } from "@/lib/pumps";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { DEMO_EXTRAS, EXTRAS, visibleQuestions, withAnswer, answerLabel, type Answers, type Question } from "@/lib/questions";

const START = -1;

type Props = {
  saved: Answers;
  revision: number;
  firstName?: string;
  migrated?: boolean;
  pilot?: boolean;
  onReset?: () => void;
  onExample?: () => void;
  reviewFirst?: boolean;
  pendingChoice?: PendingChoice;
  onPendingChoice?: (choice?: PendingChoice) => void;
} & (
  | { preview: true; save?: never; submit?: never }
  | {
      preview?: false;
      save: (revision: number, id: string, value: string | string[]) => Promise<{ ok: boolean }>;
      submit: (revision: number, extras: Answers) => Promise<{ missing: string[]; failed?: boolean }>;
    }
);

export function Wizard({
  revision,
  saved,
  save,
  submit,
  firstName,
  migrated,
  preview,
  pilot,
  onReset,
  onExample,
  reviewFirst,
  pendingChoice,
  onPendingChoice,
}: Props) {
  const current = useRef(revision);
  const [answers, setAnswers] = useState<Answers>(() =>
    pendingChoice ? withAnswer(saved, pendingChoice.id, pendingChoice.value) : saved,
  );
  const [step, setStep] = useState(reviewFirst ? visibleQuestions(saved).length : START);
  const extraQuestions = pilot ? DEMO_EXTRAS : EXTRAS;
  const returnTo = useRef<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const [stored, setStored] = useState(saved);
  const resume = !!pendingChoice || Object.keys(stored).length > 0;

  // Move focus to the new heading so keyboard and screen reader users follow the change of screen.
  useEffect(() => {
    if (pending || failed) return;
    const row = returnTo.current;
    const editButton = row !== null && document.getElementById("edit-answer-" + row);
    if (editButton) {
      editButton.focus();
      returnTo.current = null;
    } else {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [step, pending, failed]);

  const QUESTIONS = visibleQuestions(answers);
  const REVIEW = QUESTIONS.length;
  const q = QUESTIONS[step];
  const [extras, setExtras] = useState(false);
  const [editing, setEditing] = useState(false);

  function next(skip = false) {
    if (!q) return;
    const value = skip ? "skip" : answers[q.id];
    if (value == null) return setStep(step + 1);
    start(async () => {
      const { ok } = preview ? { ok: true } : await save(current.current, q.id, value).catch(() => ({ ok: false }));
      setFailed(!ok);
      if (ok) {
        current.current++;
        if (skip) setAnswers(withAnswer(answers, q.id, value));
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
      <div className="wrap grid max-w-xl gap-5 welcome !pt-6">
        <h1 ref={heading} tabIndex={-1} className="outline-none">
          {pilot ? "שאלון לדוגמה למבוגרים" : <>שלום {firstName}</>}
        </h1>
        <div className="grid gap-3 text-lg">
          <p>
            עד 13 שאלות יעזרו לכם להתכונן לפגישה במרפאה. {pilot ? "אפשר לערוך את התשובות גם בסוף." : "אפשר לשנות כל תשובה עד השליחה."}
          </p>
          {pilot ? (
            <>
              <p>הדוגמה מתארת אדם בוגר עם סוכרת מסוג 1. השתמשו בפרטים בדויים בלבד.</p>
              <p className="text-base text-soft">
                כל מי שמשתמש בלשונית הזו יכול לראות את הבחירות שנשמרו בה. אחרי לחיצה על ״המשך״ התשובה גלויה גם בתצוגת צוות. דבר לא נשלח
                למרפאה ואיש לא יחזור אליכם בעקבות ההדגמה.
              </p>
            </>
          ) : (
            !preview && <p>בכל לחיצה על ״המשך״ התשובה נשמרת, ואפשר לחזור לכאן מאוחר יותר.</p>
          )}
          {migrated && <p className="tag tag-warn">השאלון התעדכן. התשובות הקודמות שמורות במרפאה. אנא מלאו את הגרסה החדשה.</p>}
        </div>

        {resume && (
          <p className="font-medium text-brand-deep">
            {first === -1 ? "כל השאלות מולאו. אפשר לבדוק את התשובות." : `ממשיכים משאלה ${first + 1} מתוך ${QUESTIONS.length}.`}
            {pendingChoice && " הבחירה האחרונה ממתינה לאישור."}
          </p>
        )}
        <button type="button" className="btn btn-main justify-self-start" onClick={() => setStep(first === -1 ? REVIEW : first)}>
          {resume ? "המשך מהמקום שבו עצרתי" : "מתחילים"}
        </button>
        {onExample && !resume && (
          <button type="button" className="btn btn-quiet justify-self-start" onClick={onExample}>
            הצגת סיכום לדוגמה בלי למלא שאלון
          </button>
        )}
        <Link href={preview ? "/learn" : "/learn?from=questionnaire"} className="link justify-self-start py-1">
          איך משאבה עובדת? סרטון של כדקה
        </Link>
        {pilot && (
          <details className="panel">
            <summary className="font-semibold">מחפשים מידע לילדים ולמשפחה?</summary>
            <p className="my-3">הדוגמה מיועדת למבוגרים בלבד. במדריכים אפשר לקרוא על השימוש של ילדים בכל דגם.</p>
            <div className="grid grid-cols-2 gap-2">
              {PUMPS.map((p) => (
                <Link key={p.id} className="action-link" href={"/pumps/" + p.id + "#kids"}>
                  <bdi>{p.short}</bdi>
                </Link>
              ))}
            </div>
            <h2 className="mt-4 !text-lg">מה כדאי לשאול במרפאה?</h2>
            <ul className="list-disc ps-5">
              <li>מי יוכל לעזור לילדים בזמן הלימודים?</li>
              <li>איך מקבלים התראות גם כשהילדים רחוקים מהבית?</li>
            </ul>
          </details>
        )}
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
        <p>
          אפשר לשנות כל תשובה. בסוף הרשימה אפשר להוסיף העדפות {pilot ? "ולראות סיכום עם שאלות לפגישה." : "ולשלוח את השאלון למרפאה."}{" "}
          <a className="link inline-flex min-h-11 items-center" href="#review-end">
            לסוף הרשימה
          </a>
        </p>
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
                id={"edit-answer-" + i}
                className="link min-h-11 shrink-0 px-2"
                disabled={pending}
                onClick={() => {
                  returnTo.current = i;
                  setEditing(true);
                  setStep(i);
                }}
              >
                שינוי<span className="sr-only">: {item.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <details id="review-end" className="panel" open={extras} onToggle={(e) => setExtras(e.currentTarget.open)}>
          <summary className="cursor-pointer font-semibold">
            {pilot ? "עוד העדפות לדוגמה (לא חובה)" : "עוד דברים שחשוב לספר לצוות (לא חובה)"}
          </summary>
          {!preview && !pilot && <p>הפרטים האלה יישלחו רק כשתשלחו את השאלון.</p>}
          {extraQuestions.map((item) => (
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
        {pilot && <p>זו דוגמה למבוגרים. התשובות נשארות בלשונית הזו וגלויות גם בתצוגת צוות. הן לא נשלחות למרפאה.</p>}
        <button type="button" className="btn btn-main" onClick={finish} disabled={pending || preview}>
          {pilot ? "הצגת התוצאות" : preview ? "השליחה מושבתת בהדגמה" : pending ? "שולחים…" : "שליחה לצוות המרפאה"}
        </button>
        {onReset && (
          <button className="link min-h-11" onClick={onReset}>
            התחלה מחדש
          </button>
        )}
      </div>
    );
  }

  const optional = q.options.some((option) => option.value === "skip");
  const skip = optional && (!answers[q.id] || answers[q.id] === "skip");
  return (
    <div className="wrap grid max-w-xl gap-6 survey">
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <p className="text-base font-medium text-brand">
            שאלה {step + 1} מתוך {QUESTIONS.length}
          </p>
          {onReset && (
            <button className="link min-h-11 text-sm" disabled={pending} onClick={onReset}>
              התחלה מחדש
            </button>
          )}
        </div>
        {pilot && <p className="text-sm font-medium text-brand-deep">הדגמה · השתמשו בפרטים בדויים בלבד</p>}
        <progress value={step + 1} max={QUESTIONS.length} className="bar" aria-label="התקדמות בשאלון" />
      </div>
      <div className="grid gap-2">
        <h1 ref={heading} tabIndex={-1} id={"question-" + q.id} className="!text-2xl outline-none sm:!text-3xl">
          {q.title}
        </h1>
        {q.help && <p className="text-soft">{q.help}</p>}
      </div>
      <fieldset disabled={pending}>
        <Field
          q={optional ? { ...q, options: q.options.filter((o) => o.value !== "skip") } : q}
          value={answers[q.id]}
          onChange={(v) => {
            setAnswers(withAnswer(answers, q.id, v));
            if (!editing && !stored[q.id]) onPendingChoice?.(v.length ? { id: q.id, value: v } : undefined);
          }}
        />
      </fieldset>
      {failed && (
        <p role="alert" className="text-alert">
          התשובה לא נשמרה. בדקו את החיבור לאינטרנט ונסו שוב. אם זה קורה שוב, רעננו את העמוד והיכנסו שוב לחשבון.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-quiet"
          disabled={pending}
          onClick={() => {
            if (pendingChoice) onPendingChoice?.();
            setAnswers({
              ...stored,
              ...Object.fromEntries(extraQuestions.map((x) => [x.id, answers[x.id]!])),
            });
            setFailed(false);
            setEditing(false);
            setStep(editing ? visibleQuestions(stored).length : step - 1);
          }}
        >
          {editing ? "ביטול וחזרה לסיכום" : "חזרה"}
        </button>
        <button
          type="button"
          className="btn btn-main flex-1"
          onClick={() => next(skip)}
          disabled={pending || (!skip && !q.text && !answers[q.id]?.length)}
        >
          {pending ? "שומרים…" : skip ? "דילוג על השאלה" : editing ? "שמירת השינוי" : "המשך"}
        </button>
        {optional && !skip && (
          <button className="link min-h-11" type="button" disabled={pending} onClick={() => next(true)}>
            דילוג על השאלה
          </button>
        )}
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
