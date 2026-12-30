import { z } from "zod";
import foods from "./carbs-foods.json";

export type Food = (typeof foods)[number];
export const catalog = new Map(foods.map(food => [food.id, food]));
export const categories = [...new Set(foods.map(food => food.category))];
const featured = [1955, 2721, 3201, 1995, 1640, 8552, 3225, 15, 1958, 2625, 3895, 815];
export const library = [...featured.map(id => catalog.get(id)!), ...foods.filter(f => !featured.includes(f.id))];

function normalize(text: string) {
  return text.replace(/[׳״'".,\u0591-\u05c7]/g, "").replace(/יי/g, "י").trim().toLowerCase();
}

export function searchFoods(query: string, category: string) {
  const text = normalize(query).replace(/(^|\s)לא\s+מבושל(?:ת|ים|ות)?(?=\s|$)/g, "$1יבש");
  const tokens = text.split(/\s+/);
  return library.filter(food => {
    if (category && food.category !== category) return false;
    const words = normalize(food.name + " " + food.source);
    return tokens.every(token => {
      // Preparation in a source description may mention the raw ingredients too.
      if (/^(יבש|מבושל)(ה|ת|ים|ות)?$/.test(token))
        return food.name.includes(token.startsWith("יבש") ? "יבש" : "מבושל");
      return words.includes(token);
    });
  });
}

export const storageKey = "carb-meals-v1";
export const maxWeight = 10000;
const amount = z.number().positive().max(maxWeight);
const name = z.string().trim().min(1).max(60);
const ingredient = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("catalog"), id: z.number(), unit: z.string(), amount }),
  z.object({ kind: z.literal("label"), name, carbs: z.number().min(0).max(100), amount }),
]);
export type Ingredient = z.infer<typeof ingredient>;
const recipe = z.object({
  kind: z.literal("recipe"), name, basis: z.enum(["grams", "servings"]),
  ingredients: z.array(ingredient.refine(validItem)).min(1), yield: amount, amount,
}).refine(r => r.amount <= r.yield && (r.basis === "grams" || Number.isInteger(r.yield)));
export type Recipe = z.infer<typeof recipe>;
export type Item = Ingredient | Recipe;

export function portion(food: Food, unit: string) {
  return food.portions.find(p => p.label === unit);
}

// Stored meals refer to source foods by code and measure, never by list position.
export function describe(line: Ingredient) {
  if (line.kind === "label") return { name: line.name, grams: line.amount, per100: line.carbs };
  const food = catalog.get(line.id)!;
  const grams = line.amount * (line.unit ? portion(food, line.unit)!.grams : 1);
  return { name: food.name, grams, per100: food.carbs };
}

export function validItem(line: Ingredient) {
  if (line.kind === "catalog") {
    const food = catalog.get(line.id);
    if (!food || (line.unit && !portion(food, line.unit))) return false;
  }
  return describe(line).grams <= maxWeight;
}

const saved = z.array(z.object({ name, items: z.array(z.union([ingredient.refine(validItem), recipe])).min(1) }));
export type Meal = z.infer<typeof saved>[number];
export function readMeals(value: string | null): Meal[] {
  return saved.parse(value === null ? [] : JSON.parse(value));
}

export function carbs(line: Item): number {
  if (line.kind === "recipe") return total(line.ingredients) * line.amount / line.yield;
  const { grams, per100 } = describe(line);
  return grams * per100 / 100;
}

export function total(items: Item[]): number {
  return items.reduce((sum, line) => sum + carbs(line), 0);
}

export function display(value: number) {
  if (value > 0 && value < 0.05) return "<0.1";
  return String(Math.round((value + 1e-10) * 10) / 10);
}

export function decimal(value: string) {
  const text = value.trim().replace(",", ".");
  return /^(?:\d+\.?\d{0,3}|\.\d{1,3})$/.test(text) ? Number(text) : NaN;
}

export function serving(food: Food): Ingredient {
  const first = food.portions[0];
  return { kind: "catalog", id: food.id, unit: first?.label ?? "", amount: first ? 1 : 100 };
}
