"use client";
import type { Pump } from "@/lib/pump-types";
import { PumpScene } from "./pump-scene";
import { ScenePlayer, type Scene } from "./scene-player";

/** A day with one pump. The scenes are the same for every pump, so they can be compared. */
export function PumpStory({ pump, scenes }: { pump: Pump; scenes: readonly Scene[] }) {
  return <ScenePlayer label={`יום עם ${pump.short}`} scenes={scenes} art={(id) => <PumpScene pump={pump} id={id} />} />;
}
