"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { carbs, decimal, describe, display, total } from "@/lib/carbs";
import { examples } from "@/lib/carb-examples";
import fruit from "../images/meal-0.webp";
import breakfast from "../images/meal-1.webp";
import pita from "../images/meal-2.webp";
import rice from "../images/meal-3.webp";
import falafel from "../images/meal-4.webp";
import friday from "../images/meal-5.webp";
import s from "../carbs.module.css";

const images = [fruit, breakfast, pita, rice, falafel, friday];

export function Estimate({ pumps }: { pumps: { id: string; short: string }[] }) {
  const [index, setIndex] = useState(0);
  const [main,pick]=useState(-1);
  const [foodState,chooseState]=useState("");
  const [perPortion,checkLabel]=useState("");
  const [estimate, setEstimate] = useState("");
  const [answer, setAnswer] = useState<number>();
  const meal = examples[index]!;
  const sum = total(meal.items);
  const difference = Math.round(((answer ?? 0) - sum) * 10) / 10;
  const guess = decimal(estimate);
  const valid = guess >= 0 && guess <= 1000;
  function choose(i: number) {
    setIndex(i);
    pick(-1);
    setEstimate("");
    setAnswer(undefined);
    window.history.replaceState(null, "", "#" + examples[i]!.id);
  }
  useEffect(() => {
    const position = examples.findIndex(e => location.hash === "#" + e.id);
    if (position >= 0) setIndex(position);
  }, []);

  return <div className={`wrap ${s.practice}`}>
    <Link href="/carbs" className="link">חזרה למחשבון</Link>
    <h1>כמה פחמימות יש בארוחה?</h1>
    <div className={s.filters} role="group" aria-label="בחירת תרגיל">
      {examples.map((example, i) => <button key={example.id} onClick={() => choose(i)} aria-pressed={index === i}>{i + 1} · {example.title}</button>)}
    </div>
    <section className="panel grid gap-3">
      <h2>איזה מרכיב תורם הכי הרבה פחמימות?</h2>
      <div className="flex flex-wrap gap-2">{meal.items.map((item,i)=><button className={main===i?"btn btn-main":"btn btn-quiet"} aria-pressed={main===i} onClick={()=>pick(i)} key={i}>{describe(item).name}</button>)}</div>
      {main>=0 && <p role="status">{carbs(meal.items[main]!)===Math.max(...meal.items.map(carbs))?"נכון לכמויות בדוגמה.":"נסו שוב. הביאו בחשבון גם את גודל המנה."}</p>}
    </section>
    <div className={s.lesson}>
      <figure>
        <Image src={images[index]!} unoptimized placeholder="blur" loading="eager" alt={meal.caption} />
        <figcaption>
          <h2>{meal.title}</h2>
          <p>{meal.caption}</p>
          <p className={s.safety}>זו ארוחה בדויה. החישוב מבוסס על הכמויות המתוארות. התמונה להמחשה בלבד.</p>
        </figcaption>
      </figure>
      {answer === undefined ? <form className={`panel ${s.stack}`} onSubmit={event => {
        event.preventDefault();
        if (valid) setAnswer(guess);
      }}>
        <h2>תרגיל {index + 1} מתוך {examples.length}</h2>
        <label className="field"><span>ההערכה שלי בגרם פחמימות</span>
          <input dir="ltr" inputMode="decimal" required value={estimate} onChange={e => setEstimate(e.target.value)} />
        </label>
        {estimate && !valid && <p className={s.error}>הזינו מספר בין 0 ל־1,000.</p>}
        <button className="btn btn-main" disabled={!valid}>בדיקת ההערכה</button>
      </form> : <div className={`panel ${s.stack}`}>
        <div role="status">
          <h2>בדוגמה יש {display(sum)} גרם פחמימות</h2>
          <p>הערכתם {answer} גרם. {difference === 0 ? "ההערכה תואמת לחישוב." :
            `ההערכה ${difference > 0 ? "גבוהה" : "נמוכה"} ב־${display(Math.abs(difference))} גרם מהחישוב.`}</p>
        </div>
        <ul>{meal.items.map((item, i) => {
          const { name, grams, per100 } = describe(item);
          return <li key={i} className={s.calculation}><span>{name} · {grams} גרם</span>
            <bdi>{grams} × {per100} ÷ 100 ≈ {display(carbs(item))}</bdi></li>;
        })}</ul>
        <p className={s.hint}>{meal.tip}</p>
        <div aria-label="חלקם של המרכיבים בסך הפחמימות">{meal.items.map((item,i)=><label key={i} className="grid gap-1">
          {describe(item).name} · {Math.round(100*carbs(item)/sum)}%
          <progress max={sum} value={carbs(item)} className="w-full accent-brand"/>
        </label>)}</div>
        {pumps.length>0&&<Link className="link" href={"/lab?meal="+meal.id}>אותה ארוחה בארבע המשאבות</Link>}
        {pumps.length > 0 && <details>
          <summary className="link">תרגול הזנת {Math.round(sum)} גרם בסימולטור</summary>
          <p>עיגלנו את התוצאה לגרם שלם לצורך תרגול בלבד. בחרו משאבה והזינו את המספר לפי ההנחיות.</p>
          <div className={s.commands}>
            {pumps.map(pump => <Link key={pump.id} className="btn btn-quiet" prefetch={false} href={`/pumps/${pump.id}/practice#meal-${meal.id}`}><bdi>{pump.short}</bdi></Link>)}
          </div>
        </details>}
        <div className={s.commands}>
          <button className="btn btn-main" onClick={() => { choose((index + 1) % examples.length); window.scrollTo(0, 0); }}>
            {index < examples.length - 1 ? "לתרגיל הבא" : "חזרה לתרגיל הראשון"}</button>
          <button className="link" onClick={() => choose(index)}>ניסיון נוסף</button>
        </div>
      </div>}
    </div>
    <section className="panel grid gap-4">
      <h2>לפני שמחשבים</h2>
      <fieldset className="grid gap-2"><legend>שקלנו 79 גרם אורז לבן בצלחת אחרי הבישול. באיזו רשומה נבחר?</legend>
        {["יבש","מבושל"].map(x=><label key={x}><input type="radio" name="rice" checked={foodState===x} onChange={()=>chooseState(x)}/> אורז {x}</label>)}
        {foodState&&<p role="status">{foodState==="מבושל"?"נכון. המשקל מתייחס למזון אחרי הבישול.":"נסו שוב. בדקו מתי נשקלה המנה."}</p>}
      </fieldset>
      <label>על התווית לדוגמה כתוב שב־100 גרם מוצר יש 20 גרם פחמימות, מתוכן 4 גרם סוכרים. כמה גרם פחמימות יש במנה של 50 גרם?
        <input className="mt-2" inputMode="decimal" value={perPortion} onChange={e=>checkLabel(e.target.value)}/>
      </label>
      {perPortion&&<p role="status">{decimal(perPortion)===10?"נכון. חצי מהמשקל פירושו חצי מסך הפחמימות.":"בדקו את סך הפחמימות, כולל הסוכרים, וחלקו בשתיים."}</p>}
      <p>הלמידה מבוססת על דוגמאות בלבד. אין להשתמש בתוצאות לקביעת מינון.</p>
    </section>
  </div>;
}
