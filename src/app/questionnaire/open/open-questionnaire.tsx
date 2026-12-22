"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnswerList } from "@/components/answer-list";
import { answersText, cleanAnswer, missingAnswers, QUESTIONS, type Answers } from "@/lib/questions";
import { Wizard } from "../wizard";

const KEY = "open-questionnaire";

/** Browsers can block storage; the answers then live only as long as the page. */
function read(): Answers {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    const answers: Answers = {};
    for (const q of QUESTIONS) {
      const clean = cleanAnswer(q.id, (saved as Answers | null)?.[q.id]);
      if (clean != null) answers[q.id] = clean;
    }
    return answers;
  } catch { return {}; }
}
function write(answers: Answers) {
  try { sessionStorage.setItem(KEY, JSON.stringify(answers)); } catch { /* see read() */ }
}

/** For people without a personal link: nothing is sent to the server, and no identifying details are asked for. */
export function OpenQuestionnaire() {
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => setAnswers(read()), []);

  if (!answers) return null;
  if (done) return <Finished answers={answers} change={() => setDone(false)} clear={() => { write({}); setAnswers({}); setDone(false); }} />;
  return (
    <Wizard
      open
      saved={answers}
      save={async (id, value) => {
        const clean = cleanAnswer(id, value);
        if (clean == null) return { ok: false };
        const next = { ...answers, [id]: clean };
        write(next);
        setAnswers(next);
        return { ok: true };
      }}
      submit={async () => {
        const missing = missingAnswers(answers).map((q) => q.id);
        if (!missing.length) setDone(true);
        return { missing };
      }}
    />
  );
}

function Finished({ answers, change, clear }: { answers: Answers; change: () => void; clear: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [note, setNote] = useState("");
  useEffect(() => heading.current?.focus(), []);

  async function share() {
    const text = answersText(answers);
    try {
      if (navigator.share) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      setNote("התשובות הועתקו, אבל עוד לא נשלחו. הדביקו אותן בהודעה לצוות המרפאה.");
    } catch (error) {
      if ((error as Error).name !== "AbortError") setNote("התשובות לא נשלחו. נסו שוב, או הדפיסו אותן והביאו לפגישה.");
    }
  }

  return (
    <div className="wrap grid max-w-xl gap-6">
      <div className="grid gap-3">
        <h1 ref={heading} tabIndex={-1} className="outline-none">סיימתם למלא. נשאר להעביר את התשובות לצוות</h1>
        <p className="text-lg">התשובות לא מגיעות למרפאה מעצמן. שלחו אותן לצוות, או הדפיסו אותן והביאו לפגישה. עד אז הצוות לא יידע שמילאתם את השאלון.</p>
        <p>הוסיפו להודעה או לדף המודפס את השם שלכם, כדי שהצוות יידע ממי התשובות.</p>
      </div>
      <div className="no-print flex flex-wrap gap-3">
        <button type="button" className="btn btn-main" onClick={share}>שליחת התשובות</button>
        <button type="button" className="btn btn-quiet" onClick={() => window.print()}>הדפסת התשובות</button>
      </div>
      <p role="status" className="no-print empty:hidden">{note}</p>
      <AnswerList answers={answers} />
      <div className="no-print flex flex-wrap gap-3">
        <Link href="/compare" className="btn btn-quiet">להשוואה בין המשאבות</Link>
        <button type="button" className="btn btn-quiet" onClick={change}>שינוי התשובות</button>
        <button type="button" className="btn btn-quiet" onClick={clear}>מחיקת התשובות</button>
      </div>
    </div>
  );
}
