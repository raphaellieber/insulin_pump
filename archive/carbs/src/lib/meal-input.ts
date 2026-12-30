import { catalog, decimal, searchFoods, serving, validItem, type Food, type Ingredient } from "./carbs";

const numbers = new Map(Object.entries({
  אחד: 1, אחת: 1, שני: 2, שתי: 2, שתיים: 2, שניים: 2, שלושה: 3, שלוש: 3, ארבע: 4, ארבעה: 4,
  חמש: 5, חמישה: 5, שש: 6, שישה: 6, חצי: 0.5, רבע: 0.25, "½": 0.5, "¼": 0.25, "¾": 0.75,
  "1/2": 0.5, "1/4": 0.25, "3/4": 0.75, "שלושת רבעי": 0.75, מאה: 100, מאתיים: 200,
}));
const units: Record<string, string> = {
  כף: "כף", כפות: "כף", כפית: "כפית", כפיות: "כפית", כוס: "כוס", כוסות: "כוס",
  פרוסה: "פרוסה", פרוסות: "פרוסה", מנה: "מנה", מנות: "מנה", גביע: "גביע", גביעים: "גביע",
  גרם: "", גרמים: "", "ג": "",
};
const aliases = new Map(Object.entries({
  פיתות: 1955, לחם: 1919, "לחם מלא": 1995, בננות: 3225, בננה: 3225, תפוח: 3201, תפוחים: 3201,
  "תפוחי עץ": 3201, גבינה: 532, חומוס: 1640, אורז: 2721, חלב: 15, סלט: 3895, תמרים: 3171,
  "תפוחי אדמה": 3459, פסטה: 8552, "גבינה צהובה": 8606, "גבינה לבנה": 532, ביצה: 1564, ביצים: 1564,
  מלפפונים: 3793, עגבניות: 3663, יוגורט: 41, פלאפל: 9712, "כדורי פלאפל": 9712,
}));
export type Suggestion = { text: string; item?: Ingredient; warning?: string };

function parsePart(text: string): Suggestion {
  const cleaned = text.replace(/^(אכלתי|שתיתי|לקחתי|עם)\s+/, "").replace(/[׳״'"]/g, "")
    .replace(/(\d)(גרם|ג)(?=\s|$)/g, "$1 $2").replace(/\s+של\s+/g, " ");
  const words = cleaned.split(/\s+/);
  let amount: number | undefined;
  for (const count of [2, 1]) {
    const prefix = words.slice(0, count).join(" ");
    const n = numbers.get(prefix) ?? decimal(prefix);
    if (Number.isFinite(n)) { amount = n; words.splice(0, count); break; }
  }
  let measure: string | undefined;
  if (Object.hasOwn(units, words[0] ?? "")) measure = units[words.shift()!];
  if (words[0] === "וחצי") { words.shift(); amount = (amount ?? (measure === undefined ? 0 : 1)) + 0.5; }
  const size = words.find(w => /^(קטנ|בינוני|גדול|דק|עב|שטוח|גדוש)(ה|ים|ות|ת)?$/.test(w));
  const food = words.filter(w => w !== size).join(" ");
  if (!food) return { text };
  const alias = aliases.get(food);
  const choices = searchFoods(food, "");
  const match = alias ? catalog.get(alias) : choices.find(f => f.name === food) ?? (choices.length === 1 ? choices[0] : undefined);
  if (!match) return { text };
  const portion = match.portions.find(p => (!measure || p.label.startsWith(measure)) &&
    (!size || p.label.includes(size.replace(/(ים|ות|ה|ת)$/, ""))));
  if ((measure !== undefined && measure !== "" || size) && !portion)
    return { text, item: { ...serving(match), amount: 0 }, warning: "המידה לא נמצאה. בחרו את הכמות מחדש." };
  const item: Ingredient = { kind: "catalog", id: match.id, unit: measure === "" ? "" : portion?.label ?? "",
    amount: amount ?? (measure === "" ? 0 : serving(match).amount) };
  if ((!item.unit && measure !== "") || !validItem(item) || item.amount <= 0)
    return { text, item: { ...item, amount: 0 }, warning: "יש להזין כמות מתאימה." };
  return { text, item, warning: match.name === food ? undefined : "בדקו את הסוג ואת גודל המנה." };
}

// Dictation often omits commas. Only split when both parts match food entries.
function parsePhrase(text: string): Suggestion[] {
  const full = parsePart(text);
  if (full.item || /(?:^|\s)(?:לא\s+)?(?:מבושל|יבש)/.test(text)) return [full];
  const words = text.split(/\s+/);
  for (let i = Math.min(words.length - 1, 8); i > 0; i--) {
    const first = parsePart(words.slice(0, i).join(" "));
    if (!first.item) continue;
    const rest = parsePart(words.slice(i).join(" "));
    if (rest.item) return [first, rest];
  }
  return [full];
}

export function parseMeal(text: string): Suggestion[] {
  return text.trim().replace(/\s+/g, " ").replace(/[.!?]$/, "")
    .replace(/(\S+)\s+וחצי(?=\s)/g, (all, word: string) =>
      Object.hasOwn(units, word) || numbers.has(word) || Number.isFinite(decimal(word)) ? all : word + ", חצי")
    .split(/[,،](?!\d)|[+;]|\s+ו(?!חצי)(?=[א-ת0-9])|\s+עם\s+/)
    .map(t => t.trim()).filter(Boolean).flatMap(parsePhrase);
}

// Surface candidate numbers only from a carbohydrate row. Let the reader select
// the per-100-g column even when OCR has reversed the column order.
export function labelCandidates(text: string) {
  const rows = text.split("\n").filter(line =>
    /פחמימות|תומימחפ|carbohydrates?|carbs?\b/i.test(line) && !/סוכר|sugars?|net carbs?/i.test(line));
  return Array.from(new Set(rows.flatMap(line => (line.replace(/\d+(?:[.,]\d+)?\s*[%٪]|[%٪]\s*\d+(?:[.,]\d+)?/g, " ").match(/\d+(?:[.,]\d+)?/g) ?? []).map(decimal))
    .filter(n => n >= 0 && n <= 100)));
}

export function photoSuggestions(foods: Food[]): Suggestion[] {
  return foods.map(food => ({ text: food.name, item: serving(food), warning: "הכמות היא דוגמה מהמאגר. בדקו אותה לפני הוספה." }));
}
