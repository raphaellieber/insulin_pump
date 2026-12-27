"use client";
import type { Pump } from "@/lib/pump-types";
import { ScreenStory } from "./screen-story";
import { PumpScene } from "./pump-scene";
import { ScenePlayer, type Scene } from "./scene-player";

/** A day with one pump. The scenes are the same for every pump, so they can be compared.
 * With `voiced`, plays public/audio/<pump>/<scene>.mp3; otherwise the scenes move at reading speed. */
export function PumpStory({ pump, scenes, voiced }: { pump: Pump; scenes: readonly Scene[]; voiced: boolean }) {
  return (
    <ScenePlayer
      practicePath={"/pumps/" + pump.id + "/practice"}
      label={`יום עם ${pump.short}`}
      scenes={scenes}
      art={(id, time) =>
        id === "meal" || id === "auto" ? (
          <ScreenStory pump={pump} meal={id === "meal"} time={time} />
        ) : (
          <PumpScene pump={pump} id={id} />
        )
      }
      audio={voiced ? (id) => `/audio/${pump.id}/${id}.mp3?v=2` : undefined}
    />
  );
}
