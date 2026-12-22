"use client";
import { useEffect, useRef, useState } from "react";
import { SCENES } from "@/lib/lesson";
import { Icon } from "./icon";
import { SceneArt } from "./scene-art";

/** Narrated lesson: one recording per scene, with the spoken text always on screen. */
export function LessonPlayer() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [problem, setProblem] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const scene = SCENES[index]!;

  // Starts the current scene's recording whenever playing begins or the scene changes.
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    if (!playing) return el.pause();
    el.play().catch((e: unknown) => {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setPlaying(false);
      setProblem(true);
    });
  }, [playing, index]);

  function go(next: number) {
    if (next === index || !SCENES[next]) return;
    // A chapter opened without narration should show its completed illustration.
    if (!playing) setStarted(false);
    setIndex(next);
  }
  const last = index === SCENES.length - 1;

  function toggle() {
    setStarted(true);
    setProblem(false);
    if (!playing && last && audio.current?.ended) setIndex(0);
    setPlaying(!playing);
  }

  return (
    <section aria-label="סרטון הסבר" className="lesson panel overflow-hidden !p-0" data-playing={playing} data-started={started}>
      <SceneArt key={scene.id} id={scene.id} />
      <audio ref={audio} src={`/audio/${scene.id}.mp3`} preload="auto" onEnded={() => (last ? setPlaying(false) : go(index + 1))} />
      <div className="grid gap-3 px-4 pb-5 sm:px-6">
        <div role="group" aria-label="מעבר בין חלקי הסרטון" className="flex gap-1">
          {SCENES.map((part, i) => (
            <button type="button" key={part.id} className="group flex h-9 flex-1 items-center"
              title={part.title} aria-label={part.title} aria-current={i === index ? "step" : undefined}
              onClick={() => go(i)}>
              <span className={`h-1.5 w-full rounded-full group-hover:bg-sun ${i <= index ? "bg-brand" : "bg-line"}`} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-main me-auto !px-4" onClick={toggle}>
            <Icon name={playing ? "pause" : "play"}/>
            {playing ? "עצירה" : started ? "המשך" : "הפעלה עם קול"}
          </button>
          <button type="button" className="btn btn-quiet !px-3" onClick={() => go(index - 1)} disabled={index === 0}><Icon name="right" size={17}/><span className="sr-only sm:not-sr-only">הקודם</span></button>
          <button type="button" className="btn btn-quiet !px-3" onClick={() => go(index + 1)} disabled={last}><span className="sr-only sm:not-sr-only">הבא</span><Icon name="left" size={17}/></button>
        </div>
        <div className="min-h-36 sm:min-h-32" aria-live={playing ? "off" : "polite"}>
          <p className="mb-1 text-sm font-medium text-brand">חלק {index + 1} מתוך {SCENES.length}</p>
          <h2>{scene.title}</h2>
          <p className="mt-2 text-soft sm:text-lg">{scene.text}</p>
        </div>
        {problem && <p role="alert" className="text-alert">לא הצלחנו להפעיל את הקול. אפשר לקרוא את הטקסט ולעבור בין החלקים.</p>}
      </div>
    </section>
  );
}
