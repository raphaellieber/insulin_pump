import { expect, test } from "vitest";
import { achieved, digit, go, meter, miniPress, route, validCarbs, type Instrument, type Key } from "./instrument";
import { practiceMeals } from "./practice-meals";
import { PUMPS } from "./pumps";

test("each practice meal is a valid guided target on every model", () => {
  for (const meal of practiceMeals) {
    const mealTarget = String(meal.grams);
    for (const {id} of PUMPS) {
      let state: Instrument = { ...meter(id, true), learning: true, mealTarget };
      if (id === "minimed-780g") {
        for (let n = 0; n < 10; n++) state = miniPress(state, route(state, "meal") as Key);
        expect(achieved(state, "meal")).toBe(true);
      } else {
        state = go(state, "carbs");
        expect(digit(state, "0").digits).toBe("");
        for (const char of mealTarget) {
          expect(route(state, "meal")).toBe(char);
          state = digit(state, char);
        }
        expect(validCarbs(state)).toBe(true);
        expect(route(state, "meal")).toBe("accept");
      }
      expect(state.digits).toBe(mealTarget);
    }
  }
});
