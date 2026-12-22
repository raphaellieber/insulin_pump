"use client";
import { useEffect, useRef, useState } from "react";
import { SCENES } from "@/lib/lesson";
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

  const go = (next: number) => setIndex(Math.min(SCENES.length - 1, Math.max(0, next)));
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
      <div className="grid gap-4 p-5">
        <div className="min-h-36 sm:min-h-28" aria-live={playing ? "off" : "polite"}>
          <h2>{scene.title}</h2>
          <p className="mt-2 text-lg">{scene.text}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-main min-w-32" onClick={toggle}>{playing ? "עצירה" : started ? "המשך" : "הפעלה עם קול"}</button>
          <button type="button" className="btn btn-quiet" onClick={() => go(index - 1)} disabled={index === 0}>הקודם</button>
          <button type="button" className="btn btn-quiet" onClick={() => go(index + 1)} disabled={last}>הבא</button>
          <span className="ms-auto text-sm text-soft">חלק {index + 1} מתוך {SCENES.length}</span>
        </div>
        {problem && <p role="alert" className="text-alert">לא הצלחנו להפעיל את הקול. אפשר לקרוא את הטקסט ולעבור בין החלקים.</p>}
      </div>
    </section>
  );
}
