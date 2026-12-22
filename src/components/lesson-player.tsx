"use client";
import { SCENES } from "@/lib/lesson";
import { SceneArt } from "./scene-art";
import { ScenePlayer } from "./scene-player";

/** Narrated lesson: one recording per scene. */
export function LessonPlayer() {
  return <ScenePlayer label="סרטון הסבר" scenes={SCENES} art={(id) => <SceneArt id={id} />} audio={(id) => `/audio/${id}.mp3`} />;
}
