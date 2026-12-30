"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DeviceConsole } from "./console";
import { Icon } from "@/components/icon";
import { InstrumentView } from "@/components/instrument";
import { PumpPortrait } from "@/components/pump-shape";
import { ScaledDevice } from "@/components/screen-story";
import { ScenePlayer } from "@/components/scene-player";
import { demosFor } from "@/lib/demos";
import { meter, type Instrument } from "@/lib/instrument";
import type { Pump, PumpId } from "@/lib/pump-types";

type PracticeMeal = { id: string; title: string; grams: number };
/** Links from before the demonstrations used the lesson names. */
const earlier: Record<string, string> = { sport: "activity", meal: "meal", sleep: "sleep", demos: "meal" };

/** One pump at a time: a simulator to play with, and short films of everyday actions. */
export function Simulator({ initial, pumps, meals }: { initial: PumpId; pumps: Pump[]; meals: PracticeMeal[] }) {
  const [model, setModel] = useState(initial);
  const [topic, setTopic] = useState<string | null>(null);
  const [meal, setMeal] = useState<PracticeMeal>();
  const [devices, setDevices] = useState<Partial<Record<PumpId, Instrument>>>({});
  const pump = pumps.find((p) => p.id === model)!;
  const demos = useMemo(() => demosFor(model, meal?.grams.toString()), [model, meal]);
  const demo = topic === null ? null : (demos.find((d) => d.id === topic) ?? demos[0]!);
  const frames = useMemo(
    () =>
      new Map(
        demo?.steps.map((step) => [step.id, <InstrumentView key={step.id} state={step.state} hint={step.hint} update={() => {}} />]),
      ),
    [demo],
  );

  useEffect(() => {
    function readTopic() {
      const hash = window.location.hash.slice(1);
      const example = meals.find((item) => hash === "meal-" + item.id);
      setMeal(example);
      setTopic(example ? "meal" : hash.startsWith("demo-") ? hash.slice(5) : (earlier[hash] ?? null));
    }
    readTopic();
    window.addEventListener("hashchange", readTopic);
    return () => window.removeEventListener("hashchange", readTopic);
  }, [meals]);

  function show(next: string | null, id = model) {
    setTopic(next);
    if (next !== "meal") setMeal(undefined);
    const hash = next === null ? "#free" : next === "meal" && meal ? "#meal-" + meal.id : "#demo-" + next;
    window.history.replaceState(null, "", "/pumps/" + id + "/practice" + hash);
  }
  const update = (state: Instrument) => setDevices((prev) => ({ ...prev, [model]: state }));

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="!text-xl">
          סימולטור והדגמות · <bdi>{pump.short}</bdi>
        </h1>
        <Link className="action-link" href={"/pumps/" + pump.id}>
          <Icon name="right" size={16} />
          למדריך המשאבה
        </Link>
      </div>
      <div className="practice-models grid grid-cols-2 gap-2 md:grid-cols-4" role="group" aria-label="בחירת משאבה">
        {pumps.map((p) => (
          <button
            type="button"
            key={p.id}
            className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface p-2 font-medium aria-pressed:border-brand aria-pressed:bg-mint"
            aria-pressed={p.id === model}
            onClick={() => {
              setModel(p.id);
              // Not every pump has the same actions.
              show(topic === null ? null : demosFor(p.id).some((d) => d.id === topic) ? topic : "meal", p.id);
            }}
          >
            <PumpPortrait pump={p} className="h-10 w-8" />
            <bdi>{p.short}</bdi>
          </button>
        ))}
      </div>
      <div className="lab-switch mode-picker" role="group" aria-label="סימולטור או הדגמות">
        <button type="button" aria-pressed={!demo} onClick={() => show(null)}>
          <Icon name="pump" size={20} />
          <span>
            סימולטור<small>התנסות חופשית</small>
          </span>
        </button>
        <button type="button" aria-pressed={!!demo} onClick={() => demo || show("meal")}>
          <Icon name="play" size={20} />
          <span>
            הדגמות<small>צעד אחר צעד</small>
          </span>
        </button>
      </div>
      {demo ? (
        <>
          {meal && (
            <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-mint p-3">
              <strong>
                {meal.title} · {meal.grams} גרם פחמימות
              </strong>
              <Link className="link" href={"/carbs/practice#" + meal.id}>
                חזרה לתרגיל
              </Link>
            </div>
          )}
          <div className="demo-topics" role="group" aria-label="בחירת הדגמה">
            {demos.map((d) => (
              <button type="button" key={d.id} className={"btn " + (d === demo ? "btn-main" : "btn-quiet")} aria-pressed={d === demo} onClick={() => show(d.id)}>
                {d.title}
              </button>
            ))}
          </div>
          <div className="demo-player">
            {demo.note && <p className="text-sm text-soft">{demo.note}</p>}
            <ScenePlayer
              key={model + demo.id + (meal?.id ?? "")}
              label={demo.title + " · " + pump.short}
              scenes={demo.steps}
              art={(id) => (
                <div className="demo-film" data-pump={model} aria-hidden="true" inert>
                  <ScaledDevice id={model} className="film-device">
                    {frames.get(id)}
                  </ScaledDevice>
                </div>
              )}
            />
          </div>
        </>
      ) : (
        <DeviceConsole
          compact
          key={model}
          pump={pump}
          state={devices[model] ?? meter(model, true)}
          update={update}
          reset={() => setDevices((prev) => ({ ...prev, [model]: undefined }))}
        />
      )}
      <p className="text-sm text-soft">ההדמיה נועדה ללימוד בלבד, והנתונים בה בדויים. היא לא מחוברת למשאבה ולא נותנת אינסולין. המסכים כאן מקוצרים.</p>
    </div>
  );
}
