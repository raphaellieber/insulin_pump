"use client";
import { DeviceConsole } from "./console";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { Pump, PumpId } from "@/lib/pump-types";
import { practice, tasks, type Task } from "@/lib/practice";
import { Icon } from "@/components/icon";
import { PumpScene } from "@/components/pump-scene";
import { PumpPortrait } from "@/components/pump-shape";

export function Simulator({ initial, pumps }: { initial: PumpId; pumps: Pump[] }) {
  const options = useRef<HTMLDetailsElement>(null);
  function openOptions() {
    if (!options.current) return;
    options.current.open = true;
    options.current.querySelector("summary")?.focus({ preventScroll: true });
    options.current.scrollIntoView({ behavior: "instant" });
  }
  function closeOptions() {
    if (!options.current) return;
    options.current.open = false;
    options.current.querySelector("summary")?.focus({ preventScroll: true });
  }
  const [free, setFree] = useState(false);
  const [model, setModel] = useState(initial);
  const [task, setTask] = useState<Task>("meal");
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState(false);
  const [moving, setMoving] = useState(true);
  const [guided, setGuided] = useState(true);
  useEffect(() => {
    function readTopic() {
      const topic = window.location.hash.slice(1);
      setFree(topic === "free");
      setTask(Object.hasOwn(tasks, topic) ? (topic as Task) : "meal");
      setIndex(0);
      setHint(false);
    }
    readTopic();
    window.addEventListener("hashchange", readTopic);
    return () => window.removeEventListener("hashchange", readTopic);
  }, []);

  function changeMode(explore: boolean) {
    closeOptions();
    setFree(explore);
    window.history.replaceState(null, "", explore ? "#free" : "#" + task);
  }

  const pump = pumps.find((p) => p.id === model)!;
  const { device, scenarios } = practice(pump);
  const { steps, summary } = scenarios[task];
  const current = steps[index];
  function go(i = 0) {
    setHint(false);
    setIndex(i);
  }
  const actions = current ? [current.action, current.other] : [];
  if ((index + task.length) % 2 === 0) actions.reverse();
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="!text-xl">{free ? "תרגול עצמאי" : "תרגול עם הדרכה"}</h1>
        <Link className="action-link" href={"/pumps/" + pump.id}>
          <Icon name="right" size={16} />
          למדריך
        </Link>
      </div>
      <p className="text-sm text-soft">
        הדמיה בלבד עם נתונים בדויים. אין חיבור למכשיר, חישוב מינון או מתן אינסולין. התרגול אינו מחליף הדרכה.
      </p>
      <details ref={options} className="practice-options">
        <summary className="font-medium text-brand-deep">שינוי משאבה או נושא</summary>
        <div className="grid gap-3 pt-3">
          <div className="practice-models grid grid-cols-2 gap-2 md:grid-cols-4">
            {pumps.map((p) => (
              <button
                type="button"
                key={p.id}
                className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface p-2 font-medium aria-pressed:border-brand aria-pressed:bg-mint"
                aria-pressed={p.id === model}
                onClick={() => {
                  setModel(p.id);
                  closeOptions();
                  window.history.replaceState(null, "", "/pumps/" + p.id + "/practice" + (free ? "#free" : "#" + task));
                  go();
                }}
              >
                <PumpPortrait pump={p} className="h-10 w-8" />
                <bdi>{p.short}</bdi>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-mint p-1">
            <button
              className="rounded-xl p-3 font-semibold aria-pressed:bg-brand aria-pressed:text-white"
              aria-pressed={!free}
              onClick={() => changeMode(false)}
            >
              תרגול עם הדרכה
              <span className="block text-sm font-normal">תרגול בשלבים עם הסברים</span>
            </button>
            <button
              className="rounded-xl p-3 font-semibold aria-pressed:bg-brand aria-pressed:text-white"
              aria-pressed={free}
              onClick={() => changeMode(true)}
            >
              תרגול עצמאי
              <span className="block text-sm font-normal">התנסות חופשית ותרחישים</span>
            </button>
          </div>
          {!free && (
            <div className="practice-topics flex flex-wrap gap-2">
              {(Object.keys(tasks) as Task[]).map((k) => (
                <button
                  key={k}
                  aria-pressed={k === task}
                  className={"btn " + (task === k ? "btn-main" : "btn-quiet")}
                  onClick={() => {
                    closeOptions();
                    setTask(k);
                    window.history.replaceState(null, "", "#" + k);
                    go();
                  }}
                >
                  {tasks[k]}
                </button>
              ))}
            </div>
          )}
        </div>
      </details>
      {free ? (
        <DeviceConsole pump={pump} onOptions={openOptions} />
      ) : (
        <>
          {["meal", "auto", "sport", "sleep"].includes(task) ? (
            <DeviceConsole onOptions={openOptions} key={model + task} pump={pump} task={task} onExplore={() => changeMode(true)} />
          ) : (
            <>
              <div className="panel grid items-center gap-5 md:grid-cols-2">
                <div className="grid gap-3">
                  <h2>
                    <bdi>{pump.short}</bdi> · {tasks[task]}
                  </h2>
                  <div className="lesson overflow-hidden rounded-2xl bg-paper" data-started="true" data-playing={moving}>
                    <PumpScene key={task + model} pump={pump} id={task} />
                  </div>
                  <button className="link min-h-11 justify-self-start" onClick={() => setMoving(!moving)}>
                    {moving ? "עצירת ההנפשה" : "המשך ההנפשה"}
                  </button>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={guided} onChange={(e) => setGuided(e.target.checked)} />
                    הצגת רמזים תוך כדי תרגול
                  </label>
                  <Link className="link" href={"/pumps/" + model}>
                    למדריך של <bdi>{pump.short}</bdi>
                  </Link>
                </div>
                <div className="rounded-[2rem] border-[7px] border-[#203849] bg-[#112c3e] p-5 text-white shadow-md">
                  <div className="mb-4 flex items-center justify-between text-sm text-[#aceadc]">
                    <bdi>{device}</bdi>
                    <span>{current ? "שלב " + (index + 1) + " מתוך " + steps.length : "התרגול הושלם"}</span>
                  </div>
                  <div aria-live="polite" aria-atomic className="mb-4">
                    <p className="text-lg font-medium">{current?.cue ?? summary}</p>
                    {current && (hint || guided) && (
                      <p className="mt-3 text-[#ffd585]">
                        {hint ? "נסו שוב. " : ""}
                        {current.hint}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-3">
                    {!current && (
                      <button className="btn btn-quiet" onClick={openOptions}>
                        לבחירת תרגול נוסף
                      </button>
                    )}
                    {actions.map((a) => (
                      <button
                        className="rounded-xl bg-white px-3 py-3 font-medium text-[#142f45] hover:bg-[#c5f2ec]"
                        key={a}
                        onClick={() => (a === current?.action ? go(index + 1) : setHint(true))}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap justify-between gap-2">
                    {index > 0 && (
                      <button className="p-2 underline" onClick={() => go(index - 1)}>
                        חזרה
                      </button>
                    )}
                    {current && !guided && (
                      <button className="p-2 underline" onClick={() => setHint(true)}>
                        רמז
                      </button>
                    )}
                    <button className="p-2 underline" onClick={() => go()}>
                      מהתחלה
                    </button>
                  </div>
                </div>
              </div>
              <details className="panel">
                <summary className="font-semibold">כל שלבי התרגול בטקסט</summary>
                <ol className="my-3 list-decimal space-y-2 ps-5">
                  {steps.map((x) => (
                    <li key={x.action}>
                      {x.cue} <strong>{x.action}</strong>
                    </li>
                  ))}
                </ol>
                <p>{summary}</p>
              </details>
            </>
          )}
        </>
      )}
    </div>
  );
}
