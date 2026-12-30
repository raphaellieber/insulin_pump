import { useState } from "react";
import { carbs, decimal, describe, display, maxWeight, total, type Recipe } from "@/lib/carbs";
import s from "./carbs.module.css";

export function RecipeEditor({ initial, submit }: { initial: Recipe; submit: (recipe: Recipe) => void }) {
  const [basis, setBasis] = useState(initial.basis);
  const [name, setName] = useState(initial.name);
  const [batch, setBatch] = useState(initial.yield ? String(initial.yield) : "");
  const [part, setPart] = useState(String(initial.amount || ""));
  const recipe = { ...initial, name: name.trim(), basis, yield: decimal(batch), amount: decimal(part) };
  const grams = basis === "grams";
  const valid = recipe.amount > 0 && recipe.amount <= recipe.yield && recipe.yield <= maxWeight &&
    (grams || Number.isInteger(recipe.yield));
  return <form className={s.stack} onSubmit={event => {
    event.preventDefault();
    if (valid && recipe.name) submit(recipe);
  }}>
    <p>כל המרכיבים ברשימה יישמרו יחד כמנה אחת במחשבון. החישוב מניח פיזור אחיד של המרכיבים.</p>
    <details>
      <summary className="link">במתכון כולו {display(total(initial.ingredients))} גרם פחמימות</summary>
      {initial.ingredients.map((item, i) => <p key={i}>{describe(item).name} · {display(describe(item).grams)} גרם</p>)}
    </details>
    <label className="field"><span>שם המתכון</span>
      <input required maxLength={60} value={name} onChange={e => setName(e.target.value)} /></label>
    <div className={s.fractions}>
      {(["servings", "grams"] as const).map(mode => <button type="button" key={mode} aria-pressed={basis === mode}
        onClick={() => { if (mode !== basis) { setBasis(mode); setBatch(""); setPart(mode === "grams" ? "" : "1"); } }}>
        {mode === "grams" ? "לפי משקל" : "מנות שוות"}</button>)}
    </div>
    <label className="field"><span>{grams ? "משקל התבשיל המוכן ללא הכלי בגרמים" : "מספר המנות במתכון"}</span>
      <input required dir="ltr" inputMode="decimal" value={batch} onChange={e => setBatch(e.target.value)} /></label>
    <label className="field"><span>{grams ? "משקל המנה בגרמים" : "כמה מנות אוכלים?"}</span>
      <input required dir="ltr" inputMode="decimal" value={part} onChange={e => setPart(e.target.value)} /></label>
    {valid ? <div className={s.preview} role="status">בחלק שלכם <strong>{display(carbs(recipe))} גרם פחמימות</strong></div>
      : batch && part && <p className={s.error}>בדקו שהכמויות חיוביות, שהמנה אינה גדולה מהמתכון ושמספר המנות במתכון שלם.</p>}
    <button className="btn btn-main" disabled={!valid || !recipe.name}>עדכון הארוחה</button>
  </form>;
}
