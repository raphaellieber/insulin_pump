"use client";
import { withPatient } from "@/lib/simulation";
import { PracticeMode, FinishLesson } from "@/components/practice-mode";
import { meter, achieved, type Instrument } from "@/lib/instrument";
import { curriculum, nextLesson } from "@/lib/training";
import { DeviceConsole } from "./console";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import type { Pump, PumpId } from "@/lib/pump-types";
import { practice, tasks, type Task } from "@/lib/practice";
import { Icon } from "@/components/icon";
import { PumpScene } from "@/components/pump-scene";
import { PumpPortrait } from "@/components/pump-shape";

type PracticeMeal = { id: string; title: string; grams: number };
export function Simulator({ initial, pumps, meals }: { initial: PumpId; pumps: Pump[]; meals: PracticeMeal[] }) {
  const options = useRef<HTMLDetailsElement>(null);
  function openOptions() {
    if (!options.current) return;
    options.current.open = true;
    options.current.querySelector("summary")?.focus({ preventScroll: true });
    options.current.scrollIntoView({ behavior: "instant" });
  }
  function closeOptions() {
    if (!options.current?.open) return;
    options.current.open = false;
    options.current.querySelector("summary")?.focus({ preventScroll: true });
  }
  const [compact,setCompact]=useState(false);
  const [free, setFree] = useState(false);
  const [model, setModel] = useState(initial);
  const [task, setTask] = useState<Task>("meal");
  const [example, setExample] = useState<PracticeMeal>();
  const meal = !free && task === "meal" ? example : undefined;
  const [lessons, setLessons] = useState<Record<string, Instrument[]>>({});
  const [completed, setCompleted] = useState<Record<string, Task[]>>({});
  const [equipment, setEquipment] = useState<Record<string, number>>({});
  const sessionKey = model + (free ? compact ? "simple" : "free" : task) + (meal?.id ?? "");
  const stack = lessons[sessionKey] ?? [];
  const s = stack.at(-1) ?? (free ? compact ? meter(model,true) : withPatient(meter(model, true)) :
    { ...meter(model, true), learning: true, mealTarget: meal?.grams.toString() });
  const index = equipment[model + task] ?? 0;
  const done = completed[model] ?? [];
  const next = nextLesson(done, task);
  function finish() {
    setCompleted((prev) => ({ ...prev, [model]: [...new Set([...(prev[model] ?? []), task])] }));
  }
  function update(state: Instrument) {
    setLessons((prev) => ({ ...prev, [sessionKey]: free ? [state] : [...stack.slice(-29), state] }));
    if (!free && achieved(state, task) && !done.includes(task)) finish();
  }
  function reset() {
    setLessons((prev) => ({ ...prev, [sessionKey]: [] }));
    if (!free) setEquipment((prev) => ({ ...prev, [model + task]: 0 }));
    setHint(false);
  }
  function choose(topic: Task) {
    setExample(undefined);
    setFree(false);
    setTask(topic);
    setHint(false);
    closeOptions();
    options.current?.scrollIntoView({ block: "nearest" });
    window.history.replaceState(null, "", "#" + topic);
  }
  const [hint, setHint] = useState(false);
  const [moving, setMoving] = useState(true);
  const [guided, setGuided] = useState(true);
  useEffect(() => {
    function readTopic() {
      const topic = window.location.hash.slice(1);
      setExample(meals.find(item => topic === "meal-" + item.id));
      setFree(topic === "free" || topic === "simple");
      setCompact(topic === "simple");
      if (topic !== "free") setTask(Object.hasOwn(tasks, topic) ? (topic as Task) : "meal");
      setHint(false);
    }
    readTopic();
    window.addEventListener("hashchange", readTopic);
    return () => window.removeEventListener("hashchange", readTopic);
  }, [meals]);

  function changeMode(explore: boolean, simple = false) {
    setCompact(simple);
    closeOptions();
    setFree(explore);
    options.current?.scrollIntoView({ block: "nearest" });
    window.history.replaceState(null, "", explore ? simple ? "#simple" : "#free" : example ? "#meal-" + example.id : "#" + task);
  }

  const pump = pumps.find((p) => p.id === model)!;
  const { device, scenarios } = practice(pump);
  const { steps, summary } = scenarios[task];
  const current = steps[index];
  function go(i = 0) {
    setHint(false);
    setEquipment((prev) => ({ ...prev, [model + task]: i }));
    if (i === steps.length) finish();
  }
  const finishPanel = <FinishLesson task={task} next={next} choose={choose} retry={reset} explore={() => changeMode(true)} />;
  const actions = current ? [current.action, current.other] : [];
  if ((index + task.length) % 2 === 0) actions.reverse();
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="!text-xl">
          התנסות ב־<bdi>{pump.short}</bdi>
        </h1>
        <Link className="action-link" href={"/pumps/" + pump.id}>
          <Icon name="right" size={16} />
          למדריך
        </Link>
      </div>
      <PracticeMode free={free} compact={compact} simple={()=>changeMode(true,true)} change={changeMode} />
      {free && <p className="text-sm">{compact?"בתרגול העצמאי הגרף מוכן מראש. במעבדה אפשר להתנסות גם עם דמות מדומה.":"הגרף מבוסס על מודל לימודי משותף לכל הדגמים. הוא אינו מדמה את אלגוריתם היצרן ואינו חוזה תגובה אישית."}</p>}
      {meal && <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-mint p-3">
        <strong>{meal.title} · {meal.grams} גרם פחמימות בתרגיל</strong>
        <Link className="link" href={"/carbs/practice#" + meal.id}>חזרה לתרגיל</Link>
      </div>}
      <p className="text-sm text-soft">
        הדמיה לימודית עם נתונים בדויים. אין חיבור למכשיר, חישוב מינון או מתן אינסולין. המסכים מקוצרים.
      </p>
      <details ref={options} className="practice-options">
        <summary className="font-medium text-brand-deep">
          {free ? "בחירת משאבה" : "בחירת שיעור ומשאבה"}
          {!free && (
            <span className="course-count">
              הושלמו {done.length} מתוך {curriculum.length}
            </span>
          )}
        </summary>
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
                  window.history.replaceState(null, "", "/pumps/" + p.id + "/practice" + (free ? compact ? "#simple" : "#free" : meal ? "#meal-" + meal.id : "#" + task));
                  setHint(false);
                }}
              >
                <PumpPortrait pump={p} className="h-10 w-8" />
                <bdi>{p.short}</bdi>
              </button>
            ))}
          </div>
          {!free && (
            <div className="practice-topics flex flex-wrap gap-2">
              {curriculum.map((k) => (
                <button
                  key={k}
                  aria-pressed={k === task}
                  className={"btn " + (task === k ? "btn-main" : "btn-quiet")}
                  onClick={() => choose(k)}
                  aria-label={tasks[k]}
                >
                  {done.includes(k) && <Icon name="check" size={16} />}
                  {tasks[k]}
                </button>
              ))}
            </div>
          )}
        </div>
      </details>
      {free ? (
        <DeviceConsole compact={compact} key={sessionKey} pump={pump} onOptions={openOptions} state={s} update={update} reset={reset} />
      ) : (
        <>
          {["meal", "auto", "sport", "sleep"].includes(task) ? (
            <DeviceConsole
              onOptions={openOptions}
              key={sessionKey}
              pump={pump}
              task={task}
              state={s}
              update={update}
              reset={reset}
              finish={finishPanel}
              coach={guided}
              toggleCoach={() => setGuided(!guided)}
              undo={stack.length ? () => setLessons((prev) => ({ ...prev, [sessionKey]: stack.slice(0, -1) })) : undefined}
            />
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
                    {!current && finishPanel}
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
                    {current && (
                      <button className="p-2 underline" onClick={reset}>
                        מהתחלה
                      </button>
                    )}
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
