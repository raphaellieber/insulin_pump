"use client";
import { ChoiceGroup } from "./choices";
import Link from "next/link";
import { useState, useEffect } from "react";
import { queues, pageSize, type Queue } from "@/lib/follow-up";
import { searchRegistry } from "../actions";
import type { Registry } from "@/lib/db/registry";
import { STEPS, stepLabel } from "@/lib/progress";

export function PatientList({ initial, clinics }: { initial: Registry; clinics: { id: string; name: string }[] }) {
  const [text, setText] = useState("");
  const [clinic, setClinic] = useState("");
  const [step, setStep] = useState("");
  const [mine, setMine] = useState(false);
  const [queue, pick] = useState<Queue | "">("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(initial);
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!text && !clinic && !step && !mine && !queue && page === 1) {
      setData(initial);
      setStatus("");
      return;
    }
    let live = true;
    setStatus("טוענים…");
    const timer = setTimeout(async () => {
      const next = await searchRegistry({ text, clinic, step, mine, queue, page }).catch(() => null);
      if (!live) return;
      if (next) setData(next);
      setStatus(next ? "" : "טעינת התיקים נכשלה. נסו שוב.");
    }, 200);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [initial, text, clinic, step, mine, queue, page]);
  const shown = status ? [] : data.rows;
  if (!initial.total) return <p className="panel">עדיין אין כאן מטופלים. אפשר להתחיל בפתיחת תיק חדש.</p>;
  return (
    <div className="grid gap-4 registry">
      <section className="panel grid gap-3">
        <h2>משימות הצוות</h2>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(queues) as Queue[]).map((q) => (
            <button
              key={q}
              className={q === queue ? "btn btn-main" : "btn btn-quiet"}
              aria-pressed={queue === q}
              onClick={() => {
                setPage(1);
                pick(q === queue ? "" : q);
              }}
            >
              {queues[q]} · {data.counts[q]}
            </button>
          ))}
        </div>
        <small>המספרים מתייחסים לכל התיקים שבאחריות הצוות לפני הסינון. לחיצה חוזרת מבטלת את הבחירה.</small>
      </section>
      <div className="panel grid gap-4">
        <label className="field">
          <span>חיפוש לפי שם</span>
          <input
            value={text}
            maxLength={140}
            onChange={(e) => {
              setPage(1);
              setText(e.target.value);
            }}
            type="search"
          />
        </label>
        {clinics.length > 1 && (
          <ChoiceGroup
            label="מרפאה"
            name="clinic"
            value={clinic}
            choose={(v) => {
              setPage(1);
              setClinic(v);
            }}
            options={[{ id: "", name: "כל המרפאות" }, ...clinics]}
          />
        )}
        <ChoiceGroup
          label="שלב"
          name="step"
          value={step}
          choose={(v) => {
            setPage(1);
            setStep(v);
          }}
          options={[{ id: "", name: "כל השלבים" }, ...STEPS.map((s) => ({ id: s.type, name: s.label }))]}
        />
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={mine}
            onChange={(e) => {
              setPage(1);
              setMine(e.target.checked);
            }}
          />
          רק באחריותי
        </label>
      </div>
      <p role="status" className="text-sm text-soft">
        {status || (
          <>
            מוצגים {shown.length} מתוך {data.matched} · עמוד {page}
          </>
        )}
      </p>
      <ul className="panel divide-y divide-line !p-0">
        {shown.map((r) => (
          <li key={r.id}>
            <Link
              href={`/staff/patients/${r.id}`}
              className="grid gap-x-6 gap-y-2 p-5 hover:bg-paper md:grid-cols-[1.3fr_1.5fr_15rem] md:items-center"
            >
              <span>
                <span className="block text-lg font-medium">{r.name}</span>
                <span className="text-sm text-soft">
                  {r.clinic}, באחריות {r.responsible}
                </span>
              </span>
              <span>
                <Steps completed={r.completed} />
                <span className="mt-1 block text-sm">
                  {stepLabel(r.step)}
                  {r.pump && (
                    <>
                      : <bdi>{r.pump}</bdi>
                    </>
                  )}
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-2 md:grid md:justify-items-end">
                {r.tasks.map((q) => (
                  <span key={q} className="tag">
                    {queues[q]}
                  </span>
                ))}

                <span className="text-sm text-soft">עודכן ב־{r.updated}</span>
              </span>
            </Link>
          </li>
        ))}
        {!status && !shown.length && <li className="p-4">לא נמצאו מטופלים שמתאימים לסינון.</li>}
      </ul>
      <div className="flex gap-3">
        <button className="btn btn-quiet" disabled={!!status || page === 1} onClick={() => setPage(page - 1)}>
          הקודם
        </button>
        <button
          className="btn btn-quiet"
          disabled={!!status || page * pageSize >= data.matched}
          onClick={() => setPage(page + 1)}
        >
          הבא
        </button>
      </div>
    </div>
  );
}

function Steps({ completed }: { completed: string[] }) {
  return (
    <span aria-hidden="true" className="flex gap-1">
      {STEPS.map((s) => (
        <span
          key={s.type}
          className={`h-2 flex-1 rounded-full ${completed.includes(s.type) ? "bg-brand" : "bg-line"}`}
        />
      ))}
    </span>
  );
}
