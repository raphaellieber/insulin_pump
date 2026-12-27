import { expect, it } from "vitest";
import { achieved, back, digit, go, meter, miniPress, route, setMode, setSignal, type Key } from "./instrument";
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
