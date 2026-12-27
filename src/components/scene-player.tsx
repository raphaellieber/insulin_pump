"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "./icon";

export type Scene = { id: string; title: string; text: string };

/** Comfortable silent reading time, for scenes without a recording. */
const readingTime = (text: string) => Math.max(5000, text.split(/\s+/).length * 430);

/** An illustrated story in short parts. The text is always on screen; the voice is optional. */
export function ScenePlayer({
  label,
  scenes,
  art,
  audio: recording,
  practicePath,
}: {
  label: string;
  scenes: readonly Scene[];
  art: (id: string, progress: number) => ReactNode;
  practicePath?: string;
  audio?: (id: string) => string;
}) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [problem, setProblem] = useState(false);
  const [muted, setMuted] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const scene = scenes[index]!;
  const last = index === scenes.length - 1;

  function go(next: number) {
    if (!scenes[next]) return;
    setProgress(0);
    if (next === index) {
      if (audio.current) audio.current.currentTime = 0;
      return;
    }
    // A chapter opened while stopped should show its completed illustration.
    if (!playing) setStarted(false);
    setFinished(false);
    setIndex(next);
  }
  function ended() {
    if (!last) return go(index + 1);
    setPlaying(false);
    setFinished(true);
  }

  // Starts the scene's recording, or its reading time, whenever playing begins or the scene changes.
  useEffect(() => {
    const el = audio.current;
    if (!playing) return el?.pause();
    if (!el) {
      const timer = setTimeout(ended, readingTime(scene.text));
      return () => clearTimeout(timer);
    }
    el.play().catch((e: unknown) => {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setPlaying(false);
      setProblem(true);
    });
  }, [playing, index]);

  function toggle() {
    setStarted(true);
    setProblem(false);
    if (!playing && finished) {
      setIndex(0);
      setProgress(0);
    }
    setFinished(false);
    setPlaying(!playing);
  }

  return (
    <section aria-label={label} className="lesson panel overflow-hidden !p-0" data-playing={playing} data-started={started}>
      <div key={scene.id}>{art(scene.id, progress)}</div>
      {recording && (
        <audio
          ref={audio}
          muted={muted}
          onError={() => {
            setProblem(true);
            setPlaying(false);
          }}
          src={recording(scene.id)}
          preload="auto"
          onTimeUpdate={(e) => {
            const { currentTime, duration } = e.currentTarget;
            if (duration > 0) setProgress(currentTime / duration);
          }}
          onEnded={ended}
        />
      )}
      <div className="grid gap-3 px-4 pb-5 sm:px-6">
        <div role="group" aria-label="מעבר בין חלקי הסרטון" className="flex gap-1">
          {scenes.map((part, i) => (
            <button
              type="button"
              key={part.id}
              className="group flex h-11 flex-1 items-center"
              title={part.title}
              aria-label={part.title}
              aria-current={i === index ? "step" : undefined}
              onClick={() => go(i)}
            >
              <span
                className={`h-1.5 w-full rounded-full group-hover:bg-sun ${i <= index ? "bg-brand" : "bg-line"}`}
                style={
                  i === index && recording && started
                    ? {
                        background: `linear-gradient(to left,var(--color-brand) ${progress * 100}%,var(--color-line) ${progress * 100}%)`,
                      }
                    : undefined
                }
              />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-main me-auto !px-4" onClick={toggle}>
            <Icon name={playing ? "pause" : "play"} />
            {playing ? "עצירה" : finished ? "שוב" : started ? "המשך" : recording ? "הפעלה עם קול" : "הפעלה"}
          </button>
          <button type="button" className="btn btn-quiet !px-3" onClick={() => go(index - 1)} disabled={index === 0}>
            <Icon name="right" size={17} />
            <span className="sr-only sm:not-sr-only">הקודם</span>
          </button>
          <button type="button" className="btn btn-quiet !px-3" onClick={() => go(index + 1)} disabled={last}>
            <span className="sr-only sm:not-sr-only">הבא</span>
            <Icon name="left" size={17} />
          </button>
        </div>
        <div className="min-h-36 sm:min-h-32" aria-live={playing ? "off" : "polite"}>
          <p className="mb-1 text-sm font-medium text-brand">
            חלק {index + 1} מתוך {scenes.length}
          </p>
          <h2>{scene.title}</h2>
          <p className="mt-2 text-soft sm:text-lg">{scene.text}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {recording && (
            <button
              type="button"
              className="link min-h-11 justify-self-start"
              aria-pressed={muted}
              onClick={() => setMuted(!muted)}
            >
              {muted ? "הפעלת קול" : "השתקה"}
            </button>
          )}
          {practicePath && (
            <Link className="action-link" href={practicePath + "#" + scene.id}>
              לתרגול הפרק <Icon name="left" size={17} />
            </Link>
          )}
        </div>
        <details className="border-t border-line pt-3">
          <summary className="font-medium text-brand-deep">התמליל המלא</summary>
          {scenes.map((part, i) => (
            <div key={part.id} className="mt-3">
              <button className="link" onClick={() => go(i)} type="button">
                {part.title}
              </button>
              <p>{part.text}</p>
            </div>
          ))}
        </details>
        {problem && (
          <p role="alert" className="text-alert">
            לא הצלחנו להפעיל את הקול. אפשר לקרוא את הטקסט ולעבור בין החלקים.
          </p>
        )}
      </div>
    </section>
  );
}
