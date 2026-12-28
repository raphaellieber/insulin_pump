import { expect, it } from "vitest";
import { go, meter, sample } from "./instrument";
import { advance, connection, rampTo, rangeStats, startScene, tickMs, timeLabel, trend, value } from "./simulation";
import { curriculum, nextLesson, reflection, trainingStage } from "./training";

const base = meter("omnipod-5", true);

it("wraps around to unfinished lessons and ends with a review for every skill", () => {
  expect(curriculum).toHaveLength(8);
  for (const task of curriculum) {
    const rest = curriculum.filter((t) => t !== task);
    expect(nextLesson(rest, rest.at(-1)!)).toBe(task);
    expect(nextLesson(curriculum, task)).toBeUndefined();
    expect(reflection[task].every(Boolean)).toBe(true);
  }
  expect(trainingStage(base, "meal").index).toBe(0);
  expect(trainingStage(go(base, "carbs"), "meal").index).toBe(1);
  expect(trainingStage({ ...go(base, "bolus"), digits: sample }, "meal").index).toBe(2);
});

it("uses the same five minute samples at each playback rate", () => {
  expect([1, 50, 200].map(tickMs)).toEqual([300000, 6000, 1500]);
  expect(timeLabel(-5)).toBe("23:55");
  expect(timeLabel(1445)).toBe("00:05");
  const ramp = rampTo(base, 224, 30);
  expect(value(advance(ramp, 3))).toBe(174);
  const end = advance(ramp, 6);
  expect(value(end)).toBe(224);
  expect(end.ramp).toBeNull();
  expect(value(advance(end))).toBe(218);
  expect(base.readings.at(-1)).toBe(124);
  expect(rampTo(base, 401, 30)).toBe(base);
  expect(rampTo(base, 120, 7)).toBe(base);
  expect(startScene(ramp, "walk").ramp).toBeNull();
});

it("keeps gaps missing while the underlying example continues without an invented trend", () => {
  const gap = advance(connection(rampTo(base, 64, 60), "missing"), 12);
  expect(rangeStats(gap, 1)).toMatchObject({ count: 0, within: "—" });
  expect(value(gap)).toBeNull();
  const back = connection(gap, "recovered");
  expect(value(back)).toBe(64);
  expect(trend(back)).toBe("");
  expect(rangeStats(back, 1)).toMatchObject({ count: 1, below: "100%" });
  expect(back.readings.slice(-12, -1).every((v) => v === null)).toBe(true);
});

it("keeps the preloaded history out of the exercise statistic", () => {
  expect(rangeStats(base, 24, true).count).toBe(0);
  expect(rangeStats(advance(base, 12), 24, true).count).toBe(12);
  expect(rangeStats(advance(connection(base, "missing"), 12), 24, true).count).toBe(0);
});

it("runs a day across midnight, keeps the rolling window and leaves delivery and meal logs alone", () => {
  const day = { ...base, dayRunning: true };
  expect(advance(day, 3).scenario).toBe("meal");
  const full = advance(day, 288);
  expect(full.log.filter((e) => e.text.startsWith("יום לדוגמה"))).toHaveLength(6);
  expect(full.readings).toHaveLength(289);
  expect(full.mealTimes).toEqual([]);
  expect(full.lastMeal).toBeNull();
  expect(full.mode).toBe(day.mode);
  expect(advance(day, 291).scenario).toBe("meal");
  expect(value(advance(rampTo(day, 250, 30), 6))).toBe(250);
});
