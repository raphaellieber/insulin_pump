import { expect, it } from "vitest";
import {
  achieved,
  back,
  digit,
  go,
  inspectedReading,
  meter,
  miniPress,
  nextSpan,
  podExpiry,
  route,
  setMode,
  setSignal,
  type Key,
} from "./instrument";
import { PUMPS } from "./pumps";

it("stops at the 780G grid and zoom boundaries and resets the graph on re-entry", () => {
  const home = meter("minimed-780g", true);
  const top = miniPress(miniPress(home, "select"), "up");
  expect(miniPress(top, "up").cursor).toBe(1);
  let graph = miniPress(home, "graph");
  expect(miniPress(graph, "down").span).toBe(3);
  for (const span of [6, 12, 24, 24]) {
    graph = miniPress(graph, "up");
    expect(graph.span).toBe(span);
  }
  expect(miniPress(miniPress(graph, "graph"), "graph")).toMatchObject({ span: 3, offset: 0 });
});

it("pages through the 780G daily summary without wrapping", () => {
  const ring = miniPress(meter("minimed-780g", true), "right");
  expect(ring).toMatchObject({ panel: "summary", cursor: 0 });
  const rows = miniPress(ring, "down");
  expect(miniPress(rows, "down").cursor).toBe(1);
  expect(miniPress(rows, "up").cursor).toBe(0);
  expect(miniPress(rows, "left").screen).toBe("home");
});

it("reopens a fresh three-hour chart from History & Graph and goes back to the Graph row", () => {
  let s = { ...meter("minimed-780g", true), span: 24 };
  for (const key of ["select", "up", "left", "select", "down", "down", "select"] as const) s = miniPress(s, key);
  expect(s).toMatchObject({ screen: "graph", span: 3, offset: 0 });
  expect(miniPress(s, "back")).toMatchObject({ screen: "panel", panel: "graphs", cursor: 2 });
});

it("cycles through five t:slim windows and clears pending entries when the screen turns off", () => {
  let span = 3;
  for (const next of [6, 12, 24, 1, 3]) {
    span = nextSpan(span);
    expect(span).toBe(next);
  }
  const off = go({ ...meter("tandem-tslim", true), span: 6, digits: "36", glucose: 118 }, "asleep");
  expect(back(off)).toMatchObject({ screen: "asleep", digits: "", glucose: null, span: 3 });
  expect(route(off, "meal")).toBe("lock");
  expect(route(go(off, "lock"), "meal")).toBe("1");
});

it("reflects the Pod reminder, warning thresholds and local day rollover", () => {
  const s = meter("omnipod-5", true, 23 * 60 + 30);
  const left = (minutes: number) => ({ ...s, replacedAt: s.minute + minutes - 72 * 60 });
  expect(podExpiry(s)).toMatchObject({ minutes: 48 * 60, days: 2, banner: null });
  expect(podExpiry(left(721)).banner).toBeNull();
  expect(podExpiry(left(720)).banner).toBe("soon");
  expect(podExpiry({ ...left(900), prefs: { ...s.prefs, podExpiry: 15 } }).banner).toBe("soon");
  expect(podExpiry(left(360))).toMatchObject({ days: 1, banner: "change" });
  expect(podExpiry({ ...left(360), prefs: { ...s.prefs, offset: 60 } }).days).toBe(0);
  expect(podExpiry(left(0)).banner).toBe("expired");
});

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
