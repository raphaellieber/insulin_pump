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

/** Links from before the demonstrations used the lesson names. */
const earlier: Record<string, string> = { sport: "activity", meal: "meal", sleep: "sleep", demos: "meal" };

/** One pump at a time: a simulator to play with, and short films of everyday actions. */
export function Simulator({ initial, pumps, voiced }: { initial: PumpId; pumps: Pump[]; voiced: Record<string, string[]> }) {
  const [model, setModel] = useState(initial);
  const [topic, setTopic] = useState<string | null>(null);
  const [devices, setDevices] = useState<Partial<Record<PumpId, Instrument>>>({});
  const pump = pumps.find((p) => p.id === model)!;
  const demos = useMemo(() => demosFor(model), [model]);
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
      setTopic(hash.startsWith("demo-") ? hash.slice(5) : (earlier[hash] ?? null));
    }
    readTopic();
    window.addEventListener("hashchange", readTopic);
    return () => window.removeEventListener("hashchange", readTopic);
  }, []);

  function show(next: string | null, id = model) {
    setTopic(next);
    const hash = next === null ? "#free" : "#demo-" + next;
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
          <div className="demo-topics" role="group" aria-label="בחירת הדגמה">
            {demos.map((d) => {
              const [topic, days] = d.title.split(" · ");
              return (
                <button type="button" key={d.id} className={"btn " + (d === demo ? "btn-main" : "btn-quiet")} aria-pressed={d === demo} onClick={() => show(d.id)}>
                  {days ? <span>{topic} · <span className="demo-days">{days}</span></span> : d.title}
                </button>
              );
            })}
          </div>
          <div className="demo-player">
            {demo.note && <p className="text-sm text-soft">{demo.note}</p>}
            <ScenePlayer
              key={model + demo.id}
              label={demo.title + " · " + pump.short}
              scenes={demo.steps}
              audio={
                demo.steps.some((step) => voiced[model]!.includes(step.id))
                  ? (id) => (voiced[model]!.includes(id) ? `/audio/demos/${model}/${id}.mp3?v=1` : undefined)
                  : undefined
              }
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
        />
      )}
      <p className="text-sm text-soft">ההדמיה נועדה ללימוד בלבד, והנתונים בה בדויים. היא לא מחוברת למשאבה ולא נותנת אינסולין. המסכים כאן מקוצרים.</p>
    </div>
  );
}
