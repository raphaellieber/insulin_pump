import { expect, test } from "vitest";
import { carbs, catalog, decimal, describe, display, library, readMeals, searchFoods, serving, total, type Item } from "./carbs";
import { pageLabel } from "./feedback";

test("the public catalog contains distinct, traceable foods and valid measures", () => {
  expect(pageLabel("/carbs?private=1")).toBe("/carbs");
  expect(catalog.size).toBe(125);
  expect(library).toHaveLength(catalog.size);
  expect(new Set(library.map(food => food.id)).size).toBe(catalog.size);
  for (const food of library) {
    expect(food.source).toBeTruthy();
    expect(food.photo).toBeGreaterThanOrEqual(0);
    expect(food.photo).toBeLessThan(100);
    expect(food.carbs).toBeGreaterThanOrEqual(0);
    expect(food.carbs).toBeLessThanOrEqual(100);
    expect(new Set(food.portions.map(p => p.label)).size).toBe(food.portions.length);
    for (const p of food.portions) expect(p.grams).toBeGreaterThan(0);
    const line = serving(food);
    expect(readMeals(JSON.stringify([{ name: "test", items: [line] }]))[0]?.items).toEqual([line]);
  }
});

test("Ministry food codes and weights distinguish dry and cooked rice, and fractional portions", () => {
  const rice = serving(catalog.get(2721)!);
  const half = { ...rice, amount: 0.5 };
  expect(describe(half)).toMatchObject({ grams: 79, per100: 27.8 });
  expect(carbs(half)).toBeCloseTo(21.962);
  expect(carbs({ kind: "catalog", id: 2730, unit: "", amount: 79 })).toBeCloseTo(62.173);
  expect(carbs({ kind: "catalog", id: 1955, unit: "יחידה", amount: 0.5 })).toBeCloseTo(25.1);
  expect(carbs(serving(catalog.get(805)!))).toBe(0);
});

test("label entries accept decimal commas and totals are rounded once", () => {
  const line: Item = { kind: "label", name: "test", carbs: decimal("12,5"), amount: decimal("32.3") };
  expect(display(carbs(line))).toBe("4");
  expect(display(total([line, line]))).toBe("8.1");
  expect(display(0.01)).toBe("<0.1");
  for (const text of ["", " ", "2e3", "12,3,4", "-1", "1.2345"]) expect(decimal(text)).toBeNaN();
});

test("refuse damaged saved data, obsolete measures and impossible amounts", () => {
  expect(readMeals(null)).toEqual([]);
  const label = { kind: "label", name: "test", carbs: 20, amount: 10 };
  const rice = serving(catalog.get(2721)!);
  for (const item of [{ ...label, carbs: 101 }, { ...label, carbs: -1 }, { ...label, amount: 0 },
    { ...rice, id: -1 }, { ...rice, unit: "missing" }, { ...rice, amount: 10000 }]) {
    expect(() => readMeals(JSON.stringify([{ name: "x", items: [item] }]))).toThrow();
  }
});

test("search tolerates common Hebrew spelling and punctuation variants", () => {
  expect(searchFoods("קוטג'", "")[0]?.id).toBe(494);
  expect(searchFoods("עגבניה", "ירקות")[0]?.id).toBe(3663);
  expect(searchFoods("מלא אורז", "").map(food => food.id)).toContain(2727);
  expect(searchFoods("אורז", "פירות")).toHaveLength(0);
});
