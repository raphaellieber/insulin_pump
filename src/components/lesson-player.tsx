"use client";
import { SCENES } from "@/lib/lesson";
import { SceneArt } from "./scene-art";
import { ScenePlayer } from "./scene-player";

/** Narrated lesson: one recording per scene. */
export function LessonPlayer({ voiced, children }: { voiced: boolean; children: React.ReactNode }) {
  return (
    <ScenePlayer
      nextAction={children}
      label="סרטון הסבר"
      scenes={SCENES}
      art={(id) => <SceneArt id={id} />}
      audio={voiced ? (id) => `/audio/${id}.mp3` : undefined}
    />
  );
}
