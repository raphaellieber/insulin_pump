"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { carbs, categories, describe, display, readMeals, searchFoods, serving, storageKey, total,
  type Item, type Meal } from "@/lib/carbs";
import { FoodPhoto, PortionEditor } from "./portion";
import s from "./carbs.module.css";

type Panel = { mode: "portion"; item: Item; index?: number } | { mode: "save" | "saved" | "clear" };

function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="modal-heading" className={s.dialog} onCancel={close}>
      <div className={s.heading}>
        <h2 id="modal-heading">{title}</h2>
        <button aria-label="סגירה" className={s.close} onClick={close}><Icon name="close" /></button>
      </div>
      {children}
    </dialog>
  );
}

function Library({ edit, children }: { edit: (item: Item) => void; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(12);
  const results = searchFoods(query, category);
  return (
    <section id="foods" aria-label="בחירת מזון" className={s.library}>
      <div className={s.tools}>
        <label className={s.search}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
          </svg>
          <input type="search" aria-label="חיפוש מזון" placeholder="חיפוש מזון, למשל אורז או פיתה" value={query}
            onChange={event => { setQuery(event.target.value); setCategory(""); setLimit(12); }} />
        </label>
        <button className="btn btn-quiet" onClick={() => edit({ kind: "label", name: "", carbs: 0, amount: 0 })}>
          <span aria-hidden="true">＋</span> הוספה לפי תווית
        </button>
      </div>
      <div className={s.filters} role="group" aria-label="סינון לפי קטגוריה">
        {["", ...categories].map(option =>
          <button key={option} aria-pressed={option === category}
            onClick={() => { setCategory(option); setQuery(""); setLimit(12); }}>{option || "הכול"}</button>)}
      </div>
      <div className={s.caption}>
        <h2>{category || (query ? "תוצאות החיפוש" : "כל המזונות")} <small>({results.length})</small></h2>
        <span>התמונות להמחשה בלבד</span>
      </div>
      <ul className={s.grid}>
        {results.slice(0, limit).map(food => {
          const line = serving(food);
          const first = food.portions[0];
          return (
            <li key={food.id}>
              <button onClick={() => edit(line)}>
                <FoodPhoto index={food.photo} />
                <strong>{food.name}</strong>
                <span>{first ? `${first.label} · ${first.grams} גרם` : "ל־100 גרם"}</span>
                <b><bdi>{display(carbs(line))}</bdi> ג׳ פחמימות</b>
                <i aria-hidden="true">+</i>
              </button>
            </li>
          );
        })}
      </ul>
      {results.length === 0 && <p className="panel" role="status">לא נמצאו מזונות. נסו שם אחר או הוסיפו מוצר לפי התווית.</p>}
      {limit < results.length && <button className={`btn btn-quiet ${s.more}`} onClick={() => setLimit(limit + 12)}>הצגת מזונות נוספים</button>}
      {children}
    </section>
  );
}

function SavedMeals({ saving, items, done }: {
  saving: boolean;
  items: Item[];
  done: (meal: Meal, saved: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [pending, setPending] = useState<Meal | null>(null);
  const [error, setError] = useState(false);
  const [meals, setMeals] = useState<Meal[]>([]);
  useEffect(() => {
    try { setMeals(readMeals(localStorage.getItem(storageKey))); }
    catch { setError(true); }
  }, []);

  function update(meal: Meal, remove = false) {
    try {
      const current = readMeals(localStorage.getItem(storageKey));
      const others = current.filter(m => m.name !== meal.name);
      if (!remove && others.length !== current.length) {
        setMeals(current);
        return;
      }
      const next = remove ? others : [meal, ...current];
      localStorage.setItem(storageKey, JSON.stringify(next));
      setMeals(next);
      setPending(null);
      if (!remove) done(meal, true);
    } catch { setError(true); }
  }

  const duplicate = meals.some(m => m.name === name.trim());
  return (
    <div className={s.stack}>
      <p className={s.hint}>הארוחות נשמרות בדפדפן הזה בלבד. כל מי שמשתמש בו יכול לראות אותן.</p>
      {error ? <p className={s.error} role="alert">אין גישה לארוחות השמורות. אפשר להמשיך לחשב ללא שמירה.</p>
      : saving ? (
        <form className={s.stack} onSubmit={event => {
          event.preventDefault();
          if (!duplicate && name.trim()) update({ name: name.trim(), items });
        }}>
          <label className="field"><span>שם הארוחה</span>
            <input maxLength={60} required placeholder="למשל ארוחת בוקר" value={name} onChange={e => setName(e.target.value)} />
          </label>
          {duplicate && <p className={s.error}>השם כבר בשימוש. בחרו שם אחר.</p>}
          <button className="btn btn-main" disabled={duplicate || !name.trim()}>שמירה</button>
        </form>
      ) : meals.length === 0 ? <p>עדיין אין ארוחות שמורות. הוסיפו מזון לארוחה ובחרו ״שמירת הארוחה״.</p> : <>
        {items.length > 0 && <p>פתיחת ארוחה תחליף את הפריטים שבמחשבון.</p>}
        {meals.map(meal => <div key={meal.name} className={s.saved}>
          <strong>{meal.name} · <bdi>{display(total(meal.items))}</bdi> ג׳ פחמימות</strong>
          <p>{meal.items.map(line => describe(line).name).join(", ")}</p>
          {pending === meal ? <>
            <button className="btn btn-quiet" onClick={() => setPending(null)}>ביטול</button>
            <button className={s.error} onClick={() => update(meal, true)}>אישור מחיקה</button>
          </> : <>
            <button className="btn btn-quiet" onClick={() => done(meal, false)}>{items.length ? "החלפת הארוחה" : "פתיחת הארוחה"}</button>
            <button className="link" onClick={() => setPending(meal)}>מחיקה</button>
          </>}
        </div>)}
      </>}
    </div>
  );
}

export function Calculator() {
  const [items, setItems] = useState<Item[]>([]);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [message, setMessage] = useState("");
  const sum = display(total(items));
  const close = () => setPanel(null);
  const edit = (item: Item, index?: number) => setPanel({ mode: "portion", item, index });

  function change(next: Item[]) {
    setItems(next);
    setMessage("");
    close();
  }
  return (
    <>
      <div className={s.title}>
        <div>
          <h1>מחשבון פחמימות</h1>
          <p>בחרו מזון וכמות לאומדן הפחמימות בארוחה. הכלי מיועד ללמידה בלבד.</p>
        </div>
        <button className="btn btn-quiet" onClick={() => setPanel({ mode: "saved" })}>
          <svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M2 20V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5Z"/>
          </svg>
          ארוחות שמורות
        </button>
      </div>
      <div className={s.layout}>
        <Library edit={edit}>
          {!!items.length && <a className={s.mobile} href="#meal">לארוחה שלי ({items.length}) <strong><bdi>{sum}</bdi> ג׳ פחמימות</strong></a>}
        </Library>
        <section id="meal" aria-labelledby="meal-heading" className={s.meal}>
          <div className={s.heading}>
            <h2 id="meal-heading">הארוחה שלי</h2>
            {!!items.length && <button className="link" onClick={() => setPanel({ mode: "clear" })}>ניקוי</button>}
          </div>
          {items.length ? (
            <ul className={s.lines}>
              {items.map((item, index) => {
                const { name, grams } = describe(item);
                return (
                  <li key={index}>
                    <button className={s.edit} onClick={() => edit(item, index)} aria-label={`עריכת ${name}`}>
                      <strong>{name}</strong>
                      <span>{item.kind === "label" ? "לפי תווית · " : item.unit ? <><bdi>{item.amount}</bdi> × {item.unit} · </> : null}
                        <bdi>{display(grams)}</bdi> גרם</span>
                      <span className="link">עריכה</span>
                    </button>
                    <b><bdi>{display(carbs(item))}</bdi> ג׳</b>
                    <button className={s.close} aria-label={`הסרת ${name}`} onClick={() => change(items.filter((_, i) => i !== index))}><Icon name="close" size={17} /></button>
                  </li>
                );
              })}
            </ul>
          ) : <div className={s.empty}>
            <Image src="/meals.webp" width={225} height={75} alt="" />
            <p>בחרו מזון מהרשימה או הוסיפו מוצר לפי התווית שעל האריזה.</p>
          </div>}
          <div className={s.total} role="status">
            <span>סה״כ פחמימות</span>
            <strong><bdi>{sum}</bdi> גרם</strong>
          </div>
          <p className={s.safety}>אומדן ללמידה בלבד. המחשבון טרם עבר אישור קליני ואין להשתמש בו לקביעת מינון אינסולין.</p>
          {!!items.length && <button className="btn btn-main" onClick={() => setPanel({ mode: "save" })}>שמירת הארוחה</button>}
          {message && <p role="status">{message}</p>}
          <a className={`link ${s.back}`} href="#foods">חזרה לבחירת מזון</a>
        </section>
      </div>
      {panel?.mode === "portion" && (
        <Modal close={close} title={panel.item.kind === "catalog" ? describe(panel.item).name : "חישוב לפי תווית"}>
          <PortionEditor initial={panel.item} editing={panel.index !== undefined} submit={item =>
            change(panel.index === undefined ? [...items, item] : items.map((old, i) => i === panel.index ? item : old))} />
        </Modal>
      )}
      {panel?.mode === "clear" && (
        <Modal close={close} title="לנקות את הארוחה?">
          <div className={s.stack}>
            <p>הארוחות השמורות יישארו בדפדפן.</p>
            <button className="btn btn-main" onClick={() => change([])}>ניקוי הארוחה</button>
          </div>
        </Modal>
      )}
      {(panel?.mode === "save" || panel?.mode === "saved") && (
        <Modal close={close} title={panel.mode === "save" ? "שמירת הארוחה" : "ארוחות שמורות"}>
          <SavedMeals saving={panel.mode === "save"} items={items} done={(meal, saved) => {
            change(meal.items);
            if (saved) setMessage("הארוחה נשמרה בדפדפן הזה.");
            else requestAnimationFrame(() => document.getElementById("meal")?.scrollIntoView());
          }} />
        </Modal>
      )}
    </>
  );
}
