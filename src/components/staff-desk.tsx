"use client";
import Link from "next/link";
import { useState } from "react";
import type { StaffGuide, Topic } from "@/lib/staff-knowledge";
import { PumpPortrait } from "./pump-shape";
import { findPump } from "@/lib/pumps";

export function StaffDesk({ guide }: { guide: StaffGuide }) {
  const { topics, cases, reviewPrompts, models } = guide;
  const [selection, select] = useState("all");
  const [topic, setTopic] = useState<Topic>("correction");
  const [scenario, choose] = useState("");
  const example = cases.find(([title]) => title === scenario);
  const visible = models.filter((m) => selection === "all" || m.id === selection);
  const keys = Object.keys(topics) as Topic[];
  return (
    <section className="staff-desk panel grid min-w-0 gap-4" aria-label="עיון מקצועי">
      <div>
        <h2>איך המערכת מגיבה?</h2>
        <p className="text-sm text-soft">
          טיוטה לדיון מקצועי. יש לאמת את גרסת המכשיר והחיישן המקומיים. הדוגמאות אינן הנחיות לשינוי טיפול.
        </p>
      </div>
      <div className="grid min-w-0 gap-3 md:grid-cols-3">
        <label className="field min-w-0">
          <span>משאבה</span>
          <select value={selection} onChange={(e) => select(e.target.value)}>
            <option value="all">השוואת כל המשאבות</option>
            {models.map((m) => (
              <option value={m.id} key={m.id}>
                {m.short}
              </option>
            ))}
          </select>
        </label>
        <label className="field min-w-0">
          <span>נושא מקצועי</span>
          <select
            value={topic}
            onChange={(e) => {
              choose("");
              setTopic(e.target.value as Topic);
            }}
          >
            {keys.map((k) => (
              <option key={k} value={k}>
                {topics[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="field min-w-0">
          <span>מקרה מהמרפאה</span>
          <select
            value={scenario}
            onChange={(e) => {
              choose(e.target.value);
              const c = cases.find(([name]) => name === e.target.value);
              if (c) setTopic(c[1]);
            }}
          >
            <option value="">ללא מקרה</option>
            {cases.map(([title]) => (
              <option key={title}>{title}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-2 rounded-2xl bg-mint p-4" role="status">
        <strong>{example?.[0] ?? topics[topic]}</strong>
        <p>{example?.[2] ?? reviewPrompts[topic]}</p>
        {example && (
          <details key={scenario}>
            <summary className="font-semibold">איך מפרשים את הממצאים?</summary>
            <p className="mt-2">{example[3]}</p>
          </details>
        )}
      </div>
      <div className={"grid min-w-0 items-start gap-4 " + (visible.length > 1 ? "lg:grid-cols-2" : "")}>
        {visible.map((m) => (
          <div className="desk-model grid min-w-0 gap-3 rounded-2xl border border-line p-4" key={m.id} data-model={m.id}>
            <div className="flex items-center gap-3">
              <PumpPortrait pump={findPump(m.id)!} className="size-14 shrink-0" />
              <div>
                <h3>
                  <bdi>{m.short}</bdi>
                </h3>
                <bdi className="font-medium text-brand-deep">{m.system.name}</bdi>
              </div>
            </div>
            <p className="text-sm text-soft">{m.system.regular}</p>
            <div>
              <strong>{topics[topic]}</strong>
              <p>{m.data[topic]}</p>
            </div>
            {topic === "lost" && (
              <p>
                <strong>{topics.recovery} · </strong>
                {m.data.recovery}
              </p>
            )}
            {topic === "correction" && (
              <div className="grid gap-2 border-s-2 border-brand ps-3 text-sm">
                <p>{m.data.sleep}</p>
                <p>{m.data.activity}</p>
              </div>
            )}
            <details className="border-t border-line pt-2">
              <summary className="font-semibold text-brand-deep">כל הנושאים בדגם הזה</summary>
              <Link className="link block py-2" href={"/staff/knowledge/" + m.id}>
                לגרסה המלאה להדפסה
              </Link>
              {keys
                .filter((k) => k !== topic)
                .map((k) => (
                  <details className="py-2" key={k}>
                    <summary>{topics[k]}</summary>
                    <p className="py-2">{m.data[k]}</p>
                    <p className="text-sm text-soft">{reviewPrompts[k]}</p>
                  </details>
                ))}
            </details>
            <details className="text-sm text-soft">
              <summary>
                מקורות · <bdi>{m.system.edition}</bdi>
              </summary>
              <div className="grid gap-2 pt-2">
                {m.refs.map(([label, url]) => (
                  <a key={url} className="link" href={url} target="_blank" rel="noreferrer">
                    {label}
                  </a>
                ))}
              </div>
            </details>
          </div>
        ))}
      </div>
    </section>
  );
}
