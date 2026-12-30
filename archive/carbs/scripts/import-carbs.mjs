// Refresh the local snapshot with "node scripts/import-carbs.mjs [directory of cached resource JSONs]".
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";

async function table(id) {
  const cache = process.argv[2];
  const data = cache
    ? JSON.parse(await readFile(join(cache, id + ".json"), "utf8"))
    : await (await fetch("https://data.gov.il/api/3/action/datastore_search?resource_id=" + id + "&limit=32000")).json();
  assert(data.success && data.result.resource_id === id && data.result.records.length === data.result.total, id);
  return data.result.records;
}

const [foods, measures, weights] = await Promise.all([
  table("c3cb0630-0650-46c1-a068-82d575c094b2"),
  table("98fb46fe-e8de-4067-94d2-b0a8ea4269da"),
  table("755d28c0-75f7-40e1-9c8c-ecdd106f9b2d"),
]);

// Ministry Code, photo index in the four sheets (row-major), short display name.
const selections = `
# לחם ומאפים
1955 0 פיתה
1995 1 לחם מחיטה מלאה
1958 2 חלה
10124 3 לחמנייה לבנה
1919 4 לחם לבן
1932 5 בגט
1954 6 פיתה דרוזית
2985 7 בורקס גבינה בולגרית
2534 8 מצה
2552 9 פריכיות אורז
8588 0 פיתה מקמח מלא
1946 0 פיתה ביס
2016 1 לחם קל מחיטה מלאה
2062 1 לחם אחיד כהה
2035 1 לחם שיפון 60%
2045 1 לחם כוסמין מלא
2005 1 לחם דגנים
2014 3 לחמנייה מחיטה מלאה
1960 2 חלה מתוקה
3025 79 מלאווח מטוגן
# דגנים ותוספות
2721 10 אורז לבן מבושל
2727 11 אורז מלא מבושל
8552 12 פסטה מבושלת
2625 13 פתיתים מבושלים
10127 14 קוסקוס מבושל
2773 15 קינואה מבושלת
9550 16 בורגול מבושל
2826 17 קורנפלקס
8199 18 שיבולת שועל יבשה
2849 19 גרנולה
3459 20 תפוח אדמה מבושל וקלוף
3658 21 בטטה אפויה ללא קליפה
3492 22 צ׳יפס מטוגן
3961 23 גרגירי תירס מבושלים
3505 24 פירה עם חלב וחמאה
2659 12 פסטה מלאה מבושלת
9646 12 פסטה מתירס מבושלת ללא גלוטן
9648 14 קוסקוס מלא מבושל
3456 20 תפוח אדמה אפוי בקליפה
3963 23 תירס משומר
2730 10 אורז לבן יבש
2726 11 אורז מלא יבש
2622 13 פתיתים יבשים
2768 14 קוסקוס יבש
# פירות
3201 25 תפוח עץ עם קליפה
3225 26 בננה קלופה
3283 27 אגס
3120 28 תפוז
3250 29 ענבים
3322 30 אבטיח
3228 31 מלון כתום
3339 32 תות שדה
3276 33 אפרסק
3263 34 מנגו
3294 35 אננס
3255 36 קיווי
3127 37 קלמנטינה
3301 38 שזיף
3240 39 דובדבנים מתוקים
3171 40 תמר מיובש ללא גלעין
3199 41 צימוקים
3165 42 משמש מיובש
3247 43 תאנה
3308 44 גרגירי רימון
3202 25 תפוח עץ קלוף
# ירקות
3663 45 עגבנייה
3793 46 מלפפון עם קליפה
3626 47 גזר קלוף
3223 48 אבוקדו
3839 49 פלפל אדום
3895 57 סלט ירקות ישראלי בשמן זית
3615 58 ברוקולי מבושל
3952 59 כרובית מבושלת
4279 98 זיתים ירוקים
# קטניות וממרחים
1640 50 חומוס ביתי
1886 52 טחינה מוכנה
1653 53 גרגירי חומוס מבושלים
1669 54 עדשים מבושלות
1605 55 שעועית לבנה מבושלת
4022 56 אפונה ירוקה מבושלת
1898 52 טחינה גולמית
1858 94 חמאת בוטנים
1815 95 שקדים טבעיים
1854 96 אגוזי מלך קלופים
1841 97 בוטנים קלויים
4443 99 שמן זית
# מנות עיקריות
9712 51 כדורי פלאפל לחימום
805 60 חזה עוף צלוי ללא עור
815 61 שניצל עוף מטוגן
1298 62 סלמון אפוי
1564 63 ביצה קשה קלופה
1591 64 שקשוקה בשמן זית
2913 75 פיצה בסיסית
8323 76 המבורגר קטן בלחמנייה
982 77 שווארמה הודו ביתית
3079 78 סושי עם אורז ודג
2914 75 פיצה עם זיתים
3080 78 סושי עם אורז ואבוקדו
# חלב ומשקאות
15 65 חלב 3%
41 66 יוגורט ביו 3%
494 67 קוטג׳ 5%
8606 68 גבינה צהובה 28%
532 69 גבינה לבנה 5%
50 70 יוגורט ביו עם פירות 3%
158 71 שוקו 2%
3148 72 מיץ תפוזים סחוט
4843 73 קולה
3376 74 מיץ תפוחים
25 65 חלב 1%
52 66 יוגורט ביו 1.5%
1760 65 משקה סויה ללא סוכר
# חטיפים ומתוקים
8751 80 שוקולד חלב
4670 81 שוקולד מריר
9202 82 עוגיות שוקולד צ׳יפס
2201 83 עוגת שוקולד בחושה
301 84 גלידת וניל
2581 85 במבה
3477 86 תפוצ׳יפס
2589 87 פופקורן בשמן
2601 88 בייגלה שומשום
2497 89 קרקר מחיטה מלאה
4544 90 דבש
4577 91 ריבה
4500 92 סוכר לבן
4554 93 ממרח שוקולד
`;

// Offer household sizes relevant to eating a meal. Exclude bulk packages, kg, and
// ambiguous measures (e.g. the 100 g unit also listed for a 50 g mini pita).
const priority = [103, 502, 500, 100, 600, 200, 205, 802, 1207, 1204, 300, 400, 903, 102, 104, 501, 503, 801, 803,
  101, 105, 206, 207, 208, 301, 302, 401, 402, 602, 603, 904, 1104, 1205, 1212];
const specific = new Map([
  [1946, [102]], [1932, [100]], [2005, [502, 501, 503]], [3250, [200, 103, 102]],
  [3228, [205, 502, 1205]], [3199, [300, 400, 200]], [3339, [200, 102, 103, 104]],
  [3961, [200, 300]], [2849, [300, 200, 801, 802]], [1640, [301, 302, 401, 402]],
  [1886, [301, 302, 401, 402]], [2581, [903, 100]], [2601, [200]], [4500, [400, 300, 1207]],
  [494, [300, 600, 400]], [532, [300, 600, 400]], [3080, [1204]], [4279, [102, 104]],
  [1854, [100]], [1815, [100]], [1841, [100, 300]], [4443, [300, 400]], [4544, [400, 300]],
  [4577, [400, 300]], [4554, [400, 300]], [1858, [400, 300]], [8606, [500]],
]);
const output = [];
let category;
for (const line of selections.trim().split("\n")) {
  if (line.startsWith("# ")) {
    category = line.slice(2);
    continue;
  }
  const [code, photo, ...words] = line.split(" ");
  const id = Number(code);
  const food = foods.find(f => f.Code === id);
  assert(food && Number.isFinite(food.carbohydrates) && food.carbohydrates >= 0 && food.carbohydrates <= 100, code);
  const portions = [];
  for (const key of specific.get(id) ?? priority) {
    const row = weights.find(w => Number(w.mmitzrach) === id && Number(w.mida) === key);
    if (!row) {
      assert(!specific.has(id), "Missing measure " + key + " for " + code);
      continue;
    }
    const label = measures.find(m => Number(m.smlmida) === key).shmmida.trim().replace(/\s+/g, " ");
    // Drop floating point noise in the source, e.g. 7.099999904632568.
    const grams = Number(Number(row.mishkal).toFixed(3));
    assert(grams > 0 && Number.isFinite(grams));
    portions.push({ label, grams });
  }
  output.push({ id, name: words.join(" "), category, photo: Number(photo), source: food.shmmitzrach.trim(),
    carbs: food.carbohydrates, portions });
}
const file = new URL("../src/lib/carbs-foods.json", import.meta.url);
await writeFile(file, "[\n" + output.map(f => "  " + JSON.stringify(f)).join(",\n") + "\n]\n");
console.log("Wrote", output.length, "foods. Review changes in source names, measures and nutrients before publishing.");
