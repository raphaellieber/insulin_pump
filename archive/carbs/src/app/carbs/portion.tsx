import { useState } from "react";
import { Icon } from "@/components/icon";
import { carbs, catalog, decimal, describe, display, maxWeight, portion, type Ingredient as Item } from "@/lib/carbs";
import s from "./carbs.module.css";
import featured from "./images/featured.webp";
import bread from "./images/page-0.webp";
import fruit from "./images/page-1.webp";
import dairy from "./images/page-2.webp";
import snacks from "./images/page-3.webp";

const firstPage = [0, 10, 25, 1, 50, 12, 26, 65, 2, 13, 57, 61];
const sheets = [bread, fruit, dairy, snacks];

export function FoodPhoto({ index }: { index: number }) {
  const tile = firstPage.indexOf(index);
  return <span aria-hidden="true" className={s.photo} style={{
    backgroundImage: `url(${tile >= 0 ? featured.src : sheets[Math.floor(index / 25)]!.src})`,
    backgroundSize: tile >= 0 ? "400% 300%" : "500% 500%",
    backgroundPosition: tile >= 0 ? `${tile % 4 * 100 / 3}% ${Math.floor(tile / 4) * 50}%`
      : `${index % 5 * 25}% ${Math.floor(index % 25 / 5) * 25}%`,
  }} />;
}

export function PortionEditor({ initial, editing, submit, action }: {
  initial: Item;
  editing: boolean;
  submit: (item: Item) => void;
  action?: string;
}) {
  const food = initial.kind === "catalog" ? catalog.get(initial.id) : undefined;
  const [unit, setUnit] = useState(initial.kind === "catalog" ? initial.unit : "");
  // Round for the input only. Unit changes must preserve the exact portion.
  const [weight, displayWeight] = useState(initial.amount ? String(Number(initial.amount.toFixed(3))) : "");
  const [converted, setConverted] = useState<number | null>(initial.amount || null);
  function setWeight(text: string) {
    displayWeight(text);
    setConverted(null);
  }
  const [name, setName] = useState(initial.kind === "label" ? initial.name : "");
  const [label, setLabel] = useState(initial.kind === "label" && Number.isFinite(initial.carbs) ? String(initial.carbs) : "");
  const amount = converted ?? decimal(weight);
  const per100 = food?.carbs ?? decimal(label);
  const item: Item = food ? { kind: "catalog", id: food.id, amount, unit }
    : { kind: "label", name: name.trim(), carbs: per100, amount };
  const { grams } = describe(item);
  const weightOk = grams > 0 && grams <= maxWeight;
  const carbsOk = per100 >= 0 && per100 <= 100;
  const step = unit ? 0.5 : 5;
  const gramsPerUnit = food && unit ? portion(food, unit)!.grams : 1;

  function changeUnit(next: string) {
    const count = grams / (food && next ? portion(food, next)!.grams : 1);
    setConverted(weightOk ? count : null);
    displayWeight(weightOk ? String(Number(count.toFixed(3)) || count) : "");
    setUnit(next);
  }

  return (
    <form className={s.stack} onSubmit={event => {
      event.preventDefault();
      if (weightOk && carbsOk && (food || name.trim())) submit(item);
    }}>
      {food ? <>
        <div className={s.source}>
          <FoodPhoto index={food.photo} />
          <div>
            <strong>{per100} גרם פחמימות ל־100 גרם</strong>
            <p>במאגר משרד הבריאות · {food.source} (קוד {food.id})</p>
          </div>
        </div>
        {food.category === "דגנים ותוספות" && <p className={s.hint}>בדקו אם שקלתם את המזון לפני הבישול או אחריו ובחרו את הרשומה המתאימה.</p>}
        {food.portions.length > 0 && <label className="field">
          <span>יחידת מידה{unit && <span className={s.unitWeight}> · {gramsPerUnit} גרם</span>}</span>
          <select value={unit} onChange={event => changeUnit(event.target.value)}>
            {food.portions.map(p => <option value={p.label} key={p.label}>{p.label} ({p.grams} גרם)</option>)}
            <option value="">משקל בגרמים</option>
          </select>
        </label>}
      </> : <>
        <p className={s.hint}>בתווית חפשו את השורה ״סך הפחמימות״ בעמודה ל־100 גרם. השורה ״מתוכן סוכרים״ כוללת רק חלק מהפחמימות.</p>
        <label className="field"><span>שם המוצר</span>
          <input required maxLength={60} value={name} onChange={event => setName(event.target.value)} />
        </label>
        <label className="field"><span>גרם פחמימות ל־100 גרם מוצר</span>
          <input required dir="ltr" inputMode="decimal" placeholder="0–100" value={label} onChange={event => setLabel(event.target.value)} />
          {label && !carbsOk && <span className={s.error}>הזינו מספר בין 0 ל־100.</span>}
        </label>
      </>}
      <div className="field">
        <label htmlFor="portion-amount">{unit ? "כמות" : "משקל המנה בגרמים"}</label>
        <div className={s.stepper} dir="ltr">
          <button type="button" aria-label="הפחתת כמות" disabled={!(amount > step)} onClick={() => setWeight(String(Number((amount - step).toFixed(3))))}>−</button>
          <input required id="portion-amount" inputMode="decimal" value={weight} onChange={event => setWeight(event.target.value)} />
          <button type="button" aria-label="הגדלת כמות" disabled={(amount + step) * gramsPerUnit > maxWeight}
            onClick={() => setWeight(String(Number(((weightOk ? amount : 0) + step).toFixed(3))))}>+</button>
        </div>
        {weight && !weightOk && <span className={s.error}>הזינו כמות חיובית עד 10,000 גרם, עם עד שלוש ספרות אחרי הנקודה.</span>}
      </div>
      {unit && <div className={s.fractions}>
        {[[0.25, "¼"], [0.5, "½"], [0.75, "¾"], [1, "1"]].map(([value, text]) =>
          <button type="button" key={value} aria-pressed={amount === value} onClick={() => setWeight(String(value))}>
            <span aria-hidden="true" style={{ background: `conic-gradient(currentColor ${Number(value) * 100}%, transparent 0)` }} />{text}
          </button>)}
      </div>}
      <div className={s.preview} aria-live="polite">
        {weightOk && carbsOk ? <>
          <span>במנה של <bdi>{display(grams)}</bdi> גרם</span>
          <strong><bdi>{display(carbs(item))}</bdi> גרם פחמימות</strong>
        </> : "הזינו את פרטי המנה לחישוב"}
      </div>
      <button className="btn btn-main" disabled={!weightOk || !carbsOk || (!food && !name.trim())}>
        <Icon name="check" />{action ?? (editing ? "עדכון המנה" : "הוספה לארוחה")}
      </button>
    </form>
  );
}
