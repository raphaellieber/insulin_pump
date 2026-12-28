import { expect, it } from "vitest";
import { achieved, back, digit, go, inspectedReading, meter, miniPress, route, setMode, setSignal, type Key } from "./instrument";
import { PUMPS } from "./pumps";

it("maps physical menu positions and returns without enabling a mode", () => {
  const s = meter("minimed-780g");
  let state = miniPress(s, "select");
  expect(state.cursor).toBe(4);
  for (const key of ["up", "select", "select"] as const) state = miniPress(state, key);
  expect(state.screen).toBe("exercise");
  expect(back(state).mode).toBe("regular");
  expect(achieved(miniPress(state, "select"), "sport")).toBe(true);
});
it("guides the non-touch rocker through a fixed example", () => {
  let s = meter("minimed-780g");
  for (let n = 0; n < 10; n++) s = miniPress(s, route(s, "meal") as Key);
  expect(achieved(s, "meal")).toBe(true);
  expect(s.digits).toBe("36");
});
it.each(PUMPS)("keeps $id practice fictional and clears the meal on interruption", (p) => {
  const s = go(meter(p.id), "carbs");
  expect(digit(s, "5").digits).toBe("");
  const meal = digit(digit(s, "3"), "6");
  expect(digit(meal, "5").digits).toBe("36");
  expect(setSignal(meal, "missing")).toMatchObject({ digits: "", screen: "home" });
  expect(setMode(s, "sleep").mode).toBe(p.id.startsWith("tandem") ? "sleep" : "regular");
});

it.each(PUMPS)("$id shows an actual gap even when guided reconnection is immediate", ({ id }) => {
  const graph = go({ ...meter(id, true), learning: true }, "graph");
  expect(achieved(setSignal(graph, "recovered"), "auto")).toBe(false);
  const gap = setSignal({ ...graph, offset: 2 }, "missing");
  expect(gap).toMatchObject({ screen: "graph", minute: graph.minute + 30, lost: 30, offset: 0 });
  expect(inspectedReading(gap)).toBeNull();
  expect(setSignal(gap, "missing")).toBe(gap);
  const restored = setSignal(gap, "recovered");
  expect(achieved(restored, "auto")).toBe(true);
  expect(inspectedReading(restored)).toBeTypeOf("number");
  expect(restored.readings.slice(-6, -1)).toEqual([null, null, null, null, null]);
  expect(inspectedReading({ ...restored, offset: 6 })).toBe(inspectedReading(graph));
});

it.each(PUMPS)("$id keeps free practice in real simulation time and hides a stale current value", ({ id }) => {
  const graph = go(meter(id, true), "graph");
  const missing = setSignal(graph, "missing");
  expect(missing.minute).toBe(graph.minute);
  expect(inspectedReading(missing)).toBeNull();
  expect(inspectedReading({ ...missing, offset: 1 })).toBe(graph.readings.at(-2));
});
