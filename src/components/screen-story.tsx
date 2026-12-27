"use client";
import { useEffect, useRef, useState } from "react";
import type { Pump } from "@/lib/pump-types";
import { go, meter, miniPress, route, type Instrument } from "@/lib/instrument";
import { systems } from "@/lib/systems";
import { InstrumentView } from "./instrument";
import { PumpPortrait } from "./pump-shape";

// Reuse the rehearsal screens. Progress comes from the actual recording so a pause,
// chapter jump or change in playback speed leaves the display at the matching cue.
function mealFrames(s: Instrument) {
  if (s.id === "minimed-780g") {
    const frames = [s];
    for (const key of ["select", "select", "select", "select", "up", "up", "up", "select", "select"] as const)
      frames.push(miniPress(frames.at(-1)!, key));
    return frames;
  }
  const filled = { ...s, digits: "36" };
  return [
    s,
    go(s, "bolus"),
    go(s, "carbs"),
    go({ ...s, digits: "3" }, "carbs"),
    go(filled, "carbs"),
    go(filled, "bolus"),
    go(filled, "review"),
  ];
}
export function ScreenStory({ pump, meal, time }: { pump: Pump; meal: boolean; time: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, resize] = useState(0.55);
  const slim = pump.id === "tandem-tslim",
    mini = pump.id === "minimed-780g";
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => {
      if (entry)
        resize(
          Math.min(entry.contentRect.width / (slim ? 460 : 280), entry.contentRect.height / (slim ? 310 : mini ? 466 : 520)),
        );
    });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [slim, mini]);
  const s = meter(pump.id);
  const frames = mealFrames(s);
  const i = Math.min(frames.length - 1, Math.floor(time * frames.length * 1.46));
  const state = meal
    ? frames[i]!
    : time < 0.24
      ? s
      : time > 0.74 && pump.tubeless
        ? go(s, "bolus")
        : time > 0.72 && mini
          ? { ...s, mode: "exercise" as const }
          : go({ ...s, signal: slim && time > 0.73 ? ("missing" as const) : ("online" as const) }, "graph");
  const label = meal
    ? state.screen === "review"
      ? "בדיקת ההצעה"
      : state.screen === "carbs" || state.digits
        ? "פחמימות לדוגמה"
        : "מחשבון הארוחה"
    : slim && state.signal === "missing"
      ? "הפסקה בנתונים"
      : mini && state.mode === "exercise"
        ? "יעד זמני"
        : state.screen === "bolus"
          ? "פתיחת מחשבון"
          : "נתוני החיישן";
  return (
    <div className="screen-film" aria-hidden="true" inert>
      <div className="film-caption">
        <PumpPortrait pump={pump} className="film-model" />
        <bdi>{meal ? pump.short : systems[pump.id].name}</bdi>
        <strong key={label}>{label}</strong>
        <span>הדגמה בלבד</span>
      </div>
      <div ref={ref} className="film-device">
        <div style={{ width: slim ? 430 : 255, transform: "translate(-50%,-50%) scale(" + scale + ")" }}>
          <InstrumentView state={state} hint={meal ? route(state, "meal") : ""} update={() => {}} />
        </div>
      </div>
    </div>
  );
}
