"use client";

import { StaffDesk } from "./staff-desk";
import type { StaffGuide } from "@/lib/staff-knowledge";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Wizard } from "@/app/questionnaire/wizard";
import { cleanAnswer, missingAnswers, withAnswer, type Answers } from "@/lib/questions";
import { makeReport } from "@/lib/report";
import { Results } from "./results";
import { AnswerList } from "./answer-list";
import { PrintButton } from "./print-button";

const example: Answers = {
  dailyBand: "low",
  language: "flexible",
  extended: "flexible",
  control: ["any"],
  phone: "android",
  tubing: "tubeless",
  size: "very",
  planning: "skip",
  cycle: "skip",
  intervention: "any",
  water: "often",
  sensor: "g7",
  keepSensor: "open",
};

type Draft = { answers: Answers; finished?: string };
const storageKey = "pump-pilot-draft-v1";
const listeners = new Set<() => void>();
let draft: Draft | undefined;

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function read() {
  if (!draft) {
    draft = { answers: {} };
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        const answers: Answers = {};
        for (const [key, v] of Object.entries(parsed.answers)) {
          const clean = cleanAnswer(key, v);
          if (clean != null) answers[key] = clean;
        }
        const finished =
          typeof parsed.finished === "string" && Number.isFinite(Date.parse(parsed.finished)) && !missingAnswers(answers).length
            ? parsed.finished
            : undefined;
        draft = { answers, finished };
      }
    } catch {
      /* Storage can be disabled. The in-memory draft still works. */
    }
  }
  return draft;
}
function save(next: Draft) {
  draft = next;
  try {
    if (Object.keys(next.answers).length) sessionStorage.setItem(storageKey, JSON.stringify(next));
    else sessionStorage.removeItem(storageKey);
  } catch {
    /* This tab can still switch views. */
  }
  listeners.forEach((fn) => fn());
}
function DemoReport({
  answers,
  staff,
  finished,
  guide,
}: {
  guide?: StaffGuide;
  answers: Answers;
  staff: boolean;
  finished?: string;
}) {
  const dailyUnits = answers.dailyBand === "high" ? 80 : 42;
  const report = makeReport(
    {
      diabetesType: "type1",
      dailyUnits,
      weightKg: 66,
      pregnancy: "no",
      rapidInsulin6m: true,
      regularCgm: true,
      criteria: ["hba1c"],
    },
    "1990-05-09",
    answers,
    finished ? new Date(finished) : new Date(),
  );
  return (
    <>
      <p className="text-soft">
        לצורך ההדגמה השתמשנו בתיק בדוי של אדם בוגר עם סוכרת מסוג 1, במשקל 66 ק״ג ועם {dailyUnits} יחידות ביום. התוצאה אינה המלצה
        אישית.
      </p>
      <Results report={report} staff={staff} guide={guide} pilot />
      <AnswerList answers={answers} version={2} />
    </>
  );
}

export function PilotSession({ staff, showResults, guide }: { guide?: StaffGuide; staff: boolean; showResults: boolean }) {
  const state = useSyncExternalStore(subscribe, read, () => undefined);
  const [sample, setSample] = useState(false);
  const [generation, setGeneration] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!staff && state?.finished) heading.current?.focus();
  }, [staff, state?.finished]);
  if (!state)
    return (
      <div className="wrap" role="status">
        טוענים את ההדגמה…
      </div>
    );
  const { answers, finished } = state;
  const started = Object.keys(answers).length > 0;
  if (staff)
    return (
      <div className="grid min-w-0 gap-6">
        <header className="grid gap-2">
          <h1>תיקי הדגמה</h1>
          <p className="text-soft">אפשר לעבור בין התשובות בלשונית הזו לבין דוגמה מוכנה. התיקים בדויים ואינם מחוברים למרפאה.</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2">
          {["השאלון בלשונית הזו", "דוגמה מוכנה"].map((label, i) => (
            <button
              key={label}
              aria-pressed={sample === (i === 1)}
              className="panel grid gap-1 text-start aria-pressed:border-brand aria-pressed:bg-mint"
              onClick={() => setSample(i === 1)}
            >
              <strong className="text-lg">{label}</strong>
              <span className="text-soft">
                {i === 1 ? "שחייה והעדפה למשאבה ללא צינורית" : finished ? "השאלון הושלם" : started ? "מילוי בתהליך" : "טרם התחיל"}
              </span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/questionnaire" className="btn btn-main">
            {finished ? "לתוצאות בתצוגת מטופלים" : started ? "להמשך השאלון" : "למילוי השאלון"}
          </Link>
          {guide && (sample || finished || started) && (
            <details className="w-full min-w-0">
              <summary className="font-semibold text-brand-deep py-2">השוואה טכנית ומקרים מהמרפאה</summary>
              <StaffDesk guide={guide} />
            </details>
          )}
        </div>
        {guide && !sample && !finished && !started && <StaffDesk guide={guide} />}
        {sample || finished ? (
          showResults ? (
            <DemoReport staff guide={guide} answers={sample ? example : answers} finished={sample ? undefined : finished} />
          ) : (
            <p>הצגת התוצאות מושהית.</p>
          )
        ) : started ? (
          <AnswerList answers={answers} version={2} />
        ) : (
          <p>לאחר מילוי השאלון תוכלו לראות כאן את הדירוג ואת ההסבר המקצועי לכל משאבה.</p>
        )}
      </div>
    );
  if (finished)
    return (
      <div className="wrap grid max-w-5xl gap-6 receipt">
        <h1 ref={heading} tabIndex={-1}>
          סיכום שאלון ההדגמה
        </h1>
        <p>התשובות נשמרות רק בלשונית הזו. שום מידע לא נשלח למרפאה.</p>
        <div className="flex flex-wrap gap-3 no-print">
          <button className="btn btn-main" onClick={() => save({ answers })}>
            עריכת התשובות
          </button>
          <button className="btn btn-quiet" onClick={() => save({ answers: {} })}>
            התחלה מחדש
          </button>
          <PrintButton label="הדפסת הסיכום" />
        </div>
        {showResults ? <DemoReport staff={false} answers={answers} finished={finished} /> : <p>הצגת התוצאות מושהית.</p>}
      </div>
    );
  return (
    <Wizard
      pilot
      key={generation}
      onReset={() => {
        save({ answers: {} });
        setGeneration((n) => n + 1);
      }}
      revision={0}
      saved={answers}
      save={async (_, id, value) => {
        save({ answers: withAnswer(read().answers, id, value) });
        return { ok: true };
      }}
      submit={async (_, all) => {
        const missing = missingAnswers(all).map((q) => q.id);
        if (!missing.length) {
          save({ answers: all, finished: new Date().toISOString() });
          window.scrollTo({ top: 0, behavior: "instant" });
        }
        return { missing };
      }}
    />
  );
}
