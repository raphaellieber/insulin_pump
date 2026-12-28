"use client";
import { ChoiceGroup } from "./choices";
import Link from "next/link";
import { useState } from "react";
import { queues,type Queue } from "@/lib/follow-up";
import { STEPS, stepIndex, stepLabel } from "@/lib/progress";

export type Row = {
  id: string; name: string; clinicId: string; clinic: string; responsible: string; mine: boolean;
  tasks:Queue[]; step: string; updated: string; pump: string | null; flag: string | null;
};

export function PatientList({ rows, clinics }: { rows: Row[]; clinics: { id: string; name: string }[] }) {
  const [text, setText] = useState("");
  const [clinic, setClinic] = useState("");
  const [step, setStep] = useState("");
  const [mine, setMine] = useState(false);
  const [queue,pick]=useState<Queue | "">("");
  const shown = rows
    .filter(r=>!queue||r.tasks.includes(queue))
    .filter((r) => (!text || r.name.includes(text.trim())) && (!clinic || r.clinicId === clinic) && (!step || r.step === step) && (!mine || r.mine))
    .sort((a, b) => Number(!!b.flag) - Number(!!a.flag));

  if (!rows.length) return <p className="panel">עדיין אין כאן מטופלים. אפשר להתחיל בפתיחת תיק חדש.</p>;
  return (
    <div className="grid gap-4 registry">
      <section className="panel grid gap-3"><h2>משימות הצוות</h2>
        <div className="flex flex-wrap gap-2">{(Object.keys(queues) as Queue[]).map(q=><button key={q}
          className={q===queue?"btn btn-main":"btn btn-quiet"} aria-pressed={queue===q} onClick={()=>pick(q===queue?"":q)}>
          {queues[q]} · {rows.filter(r=>r.tasks.includes(q)).length}
        </button>)}</div>
        <small>המספרים מתייחסים לכל התיקים שבאחריות הצוות לפני הסינון. לחיצה חוזרת מבטלת את הבחירה.</small>
      </section>
      <div className="panel grid gap-4">
        <label className="field"><span>חיפוש לפי שם</span><input value={text} onChange={(e) => setText(e.target.value)} type="search" /></label>
        {clinics.length > 1 && (
          <ChoiceGroup label="מרפאה" name="clinic" value={clinic} choose={setClinic} options={[{id:"",name:"כל המרפאות"},...clinics]}/>
        )}
        <ChoiceGroup label="שלב" name="step" value={step} choose={setStep} options={[{id:"",name:"כל השלבים"},...STEPS.map(s=>({id:s.type,name:s.label}))]}/>
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />רק באחריותי</label>
      </div>
      <p role="status" className="text-sm text-soft">מוצגים {shown.length} מתוך {rows.length}</p>
      <ul className="panel divide-y divide-line !p-0">
        {shown.map((r) => (
          <li key={r.id}>
            <Link href={`/staff/patients/${r.id}`} className="grid gap-x-6 gap-y-2 p-5 hover:bg-paper md:grid-cols-[1.3fr_1.5fr_15rem] md:items-center">
              <span>
                <span className="block text-lg font-medium">{r.name}</span>
                <span className="text-sm text-soft">{r.clinic}, באחריות {r.responsible}</span>
              </span>
              <span>
                <Steps at={stepIndex(r.step)} />
                <span className="mt-1 block text-sm">{stepLabel(r.step)}{r.pump && <>: <bdi>{r.pump}</bdi></>}</span>
              </span>
              <span className="flex flex-wrap items-center gap-2 md:grid md:justify-items-end">
                {r.tasks.map(q=><span key={q} className="tag">{queues[q]}</span>)}
                {r.flag && <span className="tag tag-warn">{r.flag}</span>}
                <span className="text-sm text-soft">עודכן ב־{r.updated}</span>
              </span>
            </Link>
          </li>
        ))}
        {!shown.length && <li className="p-4">לא נמצאו מטופלים שמתאימים לסינון.</li>}
      </ul>
    </div>
  );
}

function Steps({ at }: { at: number }) {
  return (
    <span aria-hidden="true" className="flex gap-1">
      {STEPS.map((s, i) => <span key={s.type} className={`h-2 flex-1 rounded-full ${i <= at ? "bg-brand" : "bg-line"}`} />)}
    </span>
  );
}
