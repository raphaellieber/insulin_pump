import { catalog, type Ingredient, total } from "./carbs";

type Example = {
  id: string;
  title: string;
  caption: string;
  tip: string;
  items: Ingredient[];
};

function weighed(id: number, amount: number): Ingredient {
  return { kind: "catalog", id, unit: "", amount };
}

function measure(id: number, amount = 1): Ingredient {
  return { kind: "catalog", id, unit: catalog.get(id)!.portions[0]!.label, amount };
}

export const examples: Example[] = [
  {
    id: "fruit", title: "הפסקת פירות",
    caption: "תפוח בינוני ובננה בינונית",
    tip: "בדוגמה שקלנו את הבננה בלי הקליפה ואת התפוח בלי הליבה. משקל הפרי השלם היה נותן תוצאה אחרת.",
    items: [measure(3201), measure(3225)],
  },
  {
    id: "breakfast", title: "ארוחת בוקר",
    caption: "שתי פרוסות בינוניות של לחם מחיטה מלאה, שתי כפות קוטג׳ ועגבנייה בינונית",
    tip: "יש כאן שתי פרוסות. גם הקוטג׳ והעגבנייה מוסיפים פחמימות לסכום.",
    items: [measure(1995, 2), measure(494, 2), measure(3663)],
  },
  {
    id: "pita", title: "חצי פיתה",
    caption: "חצי פיתה, שתי כפות שטוחות של חומוס ביתי ו־100 גרם סלט ישראלי",
    tip: "הפיתה השלמה שבחרנו שוקלת 100 גרם. בחצי ממנה יש חצי מכמות הפחמימות.",
    items: [measure(1955, 0.5), measure(1640, 2), measure(3895)],
  },
  {
    id: "rice", title: "ארוחת צהריים",
    caption: "כוס אורז לבן מבושל, 120 גרם חזה עוף צלוי וחצי כוס ברוקולי מבושל",
    tip: "את האורז מדדנו אחרי הבישול. כוס אורז יבש וכוס אורז מבושל מכילות כמויות שונות של פחמימות.",
    items: [measure(2721), weighed(805, 120), measure(3615, 0.5)],
  },
  {
    id: "falafel", title: "בפלאפלייה",
    caption: "פיתה, שלושה כדורי פלאפל, שתי כפות שטוחות של טחינה מוכנה ו־100 גרם סלט",
    tip: "כל כדור בדוגמה שוקל 25 גרם. במסעדה גודל הכדורים והמתכון עשויים להשתנות.",
    items: [measure(1955), measure(9712, 3), measure(1886, 2), weighed(3895, 100)],
  },
  {
    id: "friday", title: "ארוחת שישי",
    caption: "150 גרם סלמון, 150 גרם בטטה אפויה, שתי פרוסות חלה דקות וחצי כוס מיץ תפוזים",
    tip: "גם המשקה חלק מהארוחה. בדוגמה הוספנו חצי כוס מיץ לסכום של החלה והבטטה.",
    items: [weighed(1298, 150), weighed(3658, 150), {kind: "catalog", id: 1958, unit: "פרוסה דקה", amount: 2}, measure(3148, 0.5)],
  },
];

// Only these fictional lessons can supply a guided pump target.
export const practiceMeals = examples.map(({ id, title, items }) => ({
  id, title, grams: Math.round(total(items)),
}));
