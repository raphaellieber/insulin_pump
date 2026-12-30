import { expect, test } from "vitest";
import { examples, practiceMeals } from "./carb-examples";
import { carbs, describe, readMeals, total, validItem, type Recipe } from "./carbs";
import { labelCandidates, parseMeal } from "./meal-input";
import { achieved, digit, go, meter, miniPress, route, validCarbs, type Key, type Instrument } from "./instrument";
import { PUMPS } from "./pumps";

test("a conjunction introducing a new food does not add a whole portion", () => {
  for (const input of ["כוס אורז וחצי פיתה", "כוס אורז, וחצי פיתה", "כוס אורז, חצי פיתה"]) {
    const parts = parseMeal(input);
    expect(parts.map(p => p.item && describe(p.item).grams)).toEqual([158, 50]);
    expect(carbs(parts[1]!.item!)).toBeCloseTo(25.1);
  }
  expect(parseMeal("כוס וחצי אורז")[0]?.item?.amount).toBe(1.5);
  expect(parseMeal("שתי פרוסות לחם וחצי כוס אורז")[1]?.item?.amount).toBe(.5);
});

test("preparation constrains matches and ambiguous food needs a new selection", () => {
  for (const [text,id] of [["אורז לבן לא מבושל",2730],["אורז מלא לא מבושל",2726],["אורז לבן מבושל",2721]] as const)
    expect(parseMeal("100 גרם " + text)[0]?.item).toMatchObject({id, amount:100, unit:""});
  expect(parseMeal("100 גרם פסטה לא מבושלת")[0]?.item).toBeUndefined();
  expect(parseMeal("אורז לא מבושל")[0]?.item).toBeUndefined();
  expect(labelCandidates("Total Carbohydrate 30g 11%")).toEqual([30]);
  expect(labelCandidates("פחמימות %11 30 גרם")).toEqual([30]);
  expect(labelCandidates("פחמימות 9.5 % 23,4")).toEqual([23.4]);
});

test("Hebrew quantities preserve units, fractional servings, decimal commas and unknown foods", () => {
  const parts = parseMeal("חצי כוס אורז, 2,5 פרוסות לחם מלא, 120 גרם פסטה וקרמבולה");
  expect(parts.map(part => part.item && describe(part.item).grams)).toEqual([79, 80, 120, undefined]);
  expect(parseMeal("חצי פיתה ושתי כפות חומוס")[0]?.item).toMatchObject({ id: 1955, amount: 0.5 });
  expect(parseMeal("20000 גרם פיתה")[0]?.item?.amount).toBe(0);
  expect(parseMeal("שתי כוסות פיתה")[0]?.item?.amount).toBe(0);
});

test("dictation handles the breakfast example with or without punctuation", () => {
  for (const text of ["אכלתי שתי פרוסות לחם, גבינה ובננה", "שתי פרוסות לחם גבינה ובננה."]) {
    const parts = parseMeal(text);
    expect(parts.map(s => s.item?.kind === "catalog" && s.item.id)).toEqual([1919, 532, 3225]);
    expect(parts[0]?.item?.amount).toBe(2);
  }
});

test("OCR only offers numbers on carbohydrate rows, retaining ambiguous columns for review", () => {
  expect(labelCandidates("ל-100 גרם\nאנרגיה 345\nפחמימות 23,4 7\nסוכרים 5")).toEqual([23.4, 7]);
  expect(labelCandidates("Total carbohydrate 19.5g\nSugar 4g")).toEqual([19.5]);
  expect(labelCandidates("Energy 214\nSugar 3.5\nNet carbs 11\nפחמימות 125")).toEqual([]);
});

test("recipes scale unrounded ingredients by servings or cooked weight and survive a local save", () => {
  const recipe: Recipe = { kind: "recipe", name: "test", ingredients: [
    { kind: "catalog", id: 2730, unit: "", amount: 100 },
    { kind: "label", name: "sauce", amount: 30, carbs: 10 },
  ], yield: 4, amount: 1, basis: "servings" };
  expect(carbs(recipe)).toBeCloseTo(81.7 / 4);
  expect(carbs({ ...recipe, basis: "grams", yield: 300, amount: 100 })).toBeCloseTo(81.7 / 3);
  const saved = (line: Recipe) => readMeals(JSON.stringify([{ name: "sample", items: [line] }]));
  expect(saved(recipe)[0]?.items).toEqual([recipe]);
  for (const change of [{ yield: 0 }, { yield: 2.5 }, { amount: 5 }, { ingredients: [] }])
    expect(() => saved({ ...recipe, ...change })).toThrow();
});

test("each photo exercise provides a valid rounded practice target on every model", () => {
  expect(practiceMeals.map(item => item.grams)).toEqual([31, 24, 31, 47, 79, 63]);
  for (const example of examples) {
    expect(example.items.every(validItem)).toBe(true);
    const mealTarget = String(Math.round(total(example.items)));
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
