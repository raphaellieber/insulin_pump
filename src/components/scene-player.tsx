"use client";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icon";

export type Scene = { id: string; title: string; text: string; note?: string };

/** Comfortable silent reading time, for scenes without a recording. */
const readingTime = (text: string) => Math.max(5000, text.split(/\s+/).length * 430);

/** An illustrated story in short parts. The text is always on screen; the voice is optional. */
export function ScenePlayer({
  label,
  scenes,
  art,
  audio: recording,
  nextAction,
}: {
  label: string;
  scenes: readonly Scene[];
  art: (id: string, progress: number) => ReactNode;
  nextAction?: ReactNode;
  /** A scene without a matching recording returns undefined and plays silently at reading speed. */
  audio?: (id: string) => string | undefined;
}) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [problem, setProblem] = useState(false);
  const [muted, setMuted] = useState(false);
  const player = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const elapsed = useRef(0);
  const scene = scenes[index]!;
  const last = index === scenes.length - 1;
  const source = recording?.(scene.id);

  function go(next: number) {
    if (!scenes[next]) return;
    elapsed.current = 0;
    setProgress(0);
    if (next === index) {
      if (audio.current) audio.current.currentTime = 0;
      return;
    }
    setFinished(false);
    setIndex(next);
  }
  // Choosing a chapter is a request to read it, even during narrated playback.
  function readPart(next: number) {
    setPlaying(false);
    setStarted(false);
    setFinished(false);
    go(next);
  }

  function ended() {
    if (!last) return go(index + 1);
    setProgress(1);
    setPlaying(false);
    setFinished(true);
  }

  function audioFailed() {
    setPlaying(false);
    setStarted(false);
    setProgress(0);
    setProblem(true);
  }

  const finishSilentScene = useEffectEvent(ended);
  useEffect(() => {
    const el = audio.current;
    if (!playing) return el?.pause();
    if (!el || !source) {
      el?.pause();
      // Use elapsed time rather than counting ticks, so pausing and delayed timers keep the same cues.
      const duration = readingTime([scene.text, scene.note].filter(Boolean).join(' '));
      const start = performance.now() - elapsed.current;
      const timer = window.setInterval(() => {
        elapsed.current = performance.now() - start;
        if (elapsed.current >= duration) {
          window.clearInterval(timer);
          finishSilentScene();
        } else setProgress(elapsed.current / duration);
      }, 250);
      return () => window.clearInterval(timer);
    }
    let active = true;
    el.play().catch((e: unknown) => {
      if (active && !(e instanceof DOMException && e.name === "AbortError")) audioFailed();
    });
    return () => { active = false; };
  }, [playing, index, source, scene.text, scene.note, problem]);

  function toggle() {
    setStarted(true);
    if (finished) go(0);
    setFinished(false);
    setPlaying(!playing);
  }

  return (
    <section
      ref={player}
      tabIndex={-1}
      aria-label={label}
      className="lesson panel overflow-hidden !p-0"
      data-playing={playing}
      data-started={started}
    >
      <div key={scene.id} className="scene-art">{art(scene.id, progress)}</div>
      {recording && !problem && (
        <audio
          ref={audio}
          muted={muted}
          onError={() => source && audioFailed()}
          src={source}
          preload="auto"
          onTimeUpdate={(e) => {
            if (!source) return;
            const { currentTime, duration } = e.currentTarget;
            if (duration > 0) setProgress(currentTime / duration);
          }}
          onEnded={() => source && ended()}
        />
      )}
      <div className="grid gap-2 px-3 pb-4 sm:gap-3 sm:px-6">
        <div role="group" aria-label="מעבר בין חלקי הסרטון" className="flex gap-1">
          {scenes.map((part, i) => (
            <button
              type="button"
              key={part.id}
              className="group flex h-11 flex-1 items-center"
              title={part.title}
              aria-label={`חלק ${i + 1} · ${part.title}`}
              aria-current={i === index ? "step" : undefined}
              onClick={() => readPart(i)}
            >
              <span
                className={`h-1.5 w-full rounded-full group-hover:bg-sun ${i <= index ? "bg-brand" : "bg-line"}`}
                style={
                  i === index && started
                    ? {
                        background: `linear-gradient(to left,var(--color-brand) ${progress * 100}%,var(--color-line) ${progress * 100}%)`,
                      }
                    : undefined
                }
              />
            </button>
          ))}
        </div>
        <div className="playback flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={`btn ${last && nextAction && !playing ? "btn-quiet" : "btn-main"} !px-4`} onClick={toggle}>
            <Icon name={playing ? "pause" : "play"} />
            {playing
              ? "עצירה"
              : finished
                ? "שוב"
                : started
                  ? "המשך"
                  : recording && !muted && !problem
                    ? "הפעלה עם קול"
                    : "הפעלה ללא קול"}
          </button>
          {recording && !problem && (
            <button type="button" className="link min-h-11 justify-self-start" onClick={() => setMuted(!muted)}>
              {muted ? "הפעלת קול" : "השתקה"}
            </button>
          )}
        </div>
        <div className="scene-steps flex flex-wrap items-center justify-between gap-1">
          <button type="button" className="btn btn-quiet !px-3" onClick={() => readPart(index - 1)} disabled={index === 0}>
            <Icon name="right" size={17} />
            <span>הקודם</span>
          </button>
          <span className="text-sm font-medium text-brand">
            חלק {index + 1} מתוך {scenes.length}
          </span>
          <button type="button" className="btn btn-quiet !px-3" onClick={() => readPart(index + 1)} disabled={last}>
            <span>הבא</span>
            <Icon name="left" size={17} />
          </button>
        </div>
        {problem && (
          <p role="alert" className="text-alert">
            הקול לא זמין. אפשר לקרוא ולעבור בין החלקים או להפעיל ללא קול.
          </p>
        )}

        <div className="scene-copy" aria-live={playing ? "off" : "polite"}>
          <h2>{scene.title}</h2>
          <p className="mt-1 text-soft sm:text-lg">{scene.text}</p>
          {scene.note && <p className="mt-2 rounded-xl bg-mint p-3 text-brand-deep">{scene.note}</p>}
          {recording && !problem && !source && <p className="mt-2 text-sm text-soft">לחלק הזה עדיין אין קריינות. אפשר לקרוא את הטקסט.</p>}
        </div>
        {last && nextAction}
        <details
          className="border-t border-line"
          onToggle={(event) => {
            if (event.currentTarget.open) setPlaying(false);
          }}
        >
          <summary className="font-medium text-brand-deep cursor-pointer">לקריאה בקצב שלכם · הטקסט המלא</summary>
          <p className="mt-2 text-soft">לחצו על כותרת כדי לראות את האיור. כדי להמשיך בסרטון, לחצו על כפתור ההפעלה.</p>
          {scenes.map((part, i) => (
            <div key={part.id} className="mt-3">
              <button
                className="link min-h-11"
                onClick={() => {
                  readPart(i);
                  player.current?.focus({ preventScroll: true });
                  player.current?.scrollIntoView({ block: "start", behavior: "instant" });
                }}
                type="button"
              >
                {part.title}
              </button>
              <p>{part.text}</p>
              {part.note && <p className="mt-1 text-brand-deep">{part.note}</p>}
            </div>
          ))}
        </details>
        {!last && nextAction && <div className="grid">{nextAction}</div>}
      </div>
    </section>
  );
}
