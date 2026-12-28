"use client";

import { read, save, usePilotState, usePilotRecords } from "./pilot-store";
import dynamic from "next/dynamic";
import type { StaffGuide } from "@/lib/staff-knowledge";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Wizard } from "@/app/questionnaire/wizard";
import { missingAnswers, withAnswer, type Answers } from "@/lib/questions";
import { makeReport } from "@/lib/report";
import { Results } from "./results";
import { AnswerList } from "./answer-list";
import { VisitSummary, PrintSummary } from "./visit-summary";

const StaffDesk = dynamic(() => import("./staff-desk").then((mod) => mod.StaffDesk));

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

function DemoReport({ answers, staff, finished, guide }: { guide?: StaffGuide; answers: Answers; staff: boolean; finished?: string }) {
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
      {staff && (
        <aside className="example-profile text-sm text-soft">
          <strong>נתוני הדמות הבדויה בלבד</strong> · אדם בוגר עם סוכרת מסוג 1, במשקל 66 ק״ג. בדוגמה השתמשנו ב־{dailyUnits} יחידות ביום.
          המספר בדוי ואינו המלצה.
        </aside>
      )}
      <Results report={report} staff={staff} guide={guide} pilot />
      <AnswerList answers={answers} version={2} sample={!finished} />
      {!staff && (
        <details className="example-profile text-soft">
          <summary className="cursor-pointer py-3 font-medium">אילו נתונים בדויים נוספו לדוגמה?</summary>
          <p>
            לצורך ההדגמה בלבד השתמשנו במשקל של 66 ק״ג וב־{dailyUnits} יחידות אינסולין ביום. אלה נתונים בדויים, גם אם סימנתם שהכמות לא
            ידועה. אין כאן המלצה למינון.
          </p>
        </details>
      )}
    </>
  );
}

export function PilotSession({ staff, showResults, guide }: { guide?: StaffGuide; staff: boolean; showResults: boolean }) {
  const state = usePilotState();
  const showRecords = usePilotRecords();
  const [sample, setSample] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [reviewFirst, setReviewFirst] = useState(false);
  function reset() {
    if (!window.confirm("למחוק את כל תשובות ההדגמה בלשונית הזו ולהתחיל מחדש?")) return;
    setReviewFirst(false);
    save({ answers: {} });
    setGeneration((n) => n + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!staff && (state?.finished || sample)) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [staff, state?.finished, sample]);
  if (!state)
    return (
      <div className="wrap" role="status">
        טוענים את ההדגמה…
      </div>
    );
  const { answers, finished } = state;
  const started = Object.keys(answers).length > 0;
  if (staff && guide && !showRecords) return <StaffDesk guide={guide} />;
  if (staff)
    return (
      <div className="grid min-w-0 gap-6 demo-records">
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
          {started && !sample && (
            <button className="link min-h-11" onClick={reset}>
              מחיקת תשובות ההדגמה
            </button>
          )}
          {guide && (
            <Link className="btn btn-quiet" href="/staff/knowledge">
              מרכז ידע לצוות
            </Link>
          )}
        </div>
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
  if (sample && !started && showResults)
    return (
      <div className="wrap grid max-w-5xl gap-5 receipt">
        <h1 ref={heading} tabIndex={-1}>
          סיכום לדוגמה
        </h1>
        <p>זו דוגמה מוכנה לאדם בוגר ששוחה לעיתים קרובות ומעדיף משאבה בלי צינורית. התשובות בדויות ולא יישמרו בשאלון.</p>
        <button className="btn btn-quiet justify-self-start no-print" onClick={() => setSample(false)}>
          חזרה לשאלון
        </button>
        <VisitSummary answers={example} sample />
        <DemoReport staff={false} answers={example} />
        <button className="btn btn-main no-print" onClick={() => setSample(false)}>
          חזרה לשאלון
        </button>
      </div>
    );
  if (finished)
    return (
      <div className="wrap grid max-w-5xl gap-6 receipt">
        <h1 ref={heading} tabIndex={-1}>
          סיכום שאלון ההדגמה
        </h1>
        <p>זו דוגמה למבוגרים בלבד. התשובות גלויות גם בתצוגת צוות בלשונית הזו. שום מידע לא נשלח למרפאה.</p>
        <button
          className="link min-h-11 no-print justify-self-start"
          onClick={() => {
            setReviewFirst(true);
            save({ answers });
          }}
        >
          עריכת התשובות
        </button>
        <VisitSummary answers={answers} />
        {showResults ? <DemoReport staff={false} answers={answers} finished={finished} /> : <p>הצגת התוצאות מושהית.</p>}
        <PrintSummary />
        <div className="flex flex-wrap gap-3 no-print">
          <button className="btn btn-quiet" onClick={reset}>
            התחלה מחדש
          </button>
        </div>
      </div>
    );
  return (
    <Wizard
      pilot
      onExample={showResults ? () => setSample(true) : undefined}
      key={generation}
      onReset={reset}
      reviewFirst={reviewFirst}
      revision={0}
      saved={answers}
      pendingChoice={state.pendingChoice}
      onPendingChoice={(pendingChoice) => save({ answers: read().answers, pendingChoice })}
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
