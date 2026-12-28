"use client";
import { useState } from "react";
import {
  createPatient,
  eat,
  bolus,
  progressPatient,
  displayGlucose,
  weights,
  pulses,
  type Traits,
  type Pulse,
} from "@/lib/physiology";
import { hasFlow, simulateBolus, withPatient } from "@/lib/simulation";
import { meter, type Instrument } from "@/lib/instrument";
import { pumpClock } from "@/lib/pump-preferences";

type Props = { state: Instrument; update: (s: Instrument) => void };
const sensitivity = { low: "נמוכה", usual: "בינונית", high: "גבוהה" };
const speed = { fast: "מהירה", mixed: "בינונית", slow: "איטית" };

export function MealPulse({ state: s, update }: Props) {
  return (
    <fieldset dir="rtl" className="meal-pulse">
      <legend>מה יקרה באישור הארוחה?</legend>
      <div>
        {([0, ...pulses] as const).map((n) => (
          <button
            type="button"
            key={n}
            data-meal-pulse={n}
            disabled={!!n && !hasFlow(s)}
            aria-pressed={s.mealPulse === n}
            onClick={() => update({ ...s, mealPulse: n, notice: "" })}
          >
            {n ? <bdi>+ {n} U</bdi> : "רק מזון"}
          </button>
        ))}
      </div>
      <small>בולוס בדוי לבחירה בלבד. הערכים קבועים ואינם המלצה.</small>
    </fieldset>
  );
}

export function VirtualPatient({ state: s, update }: Props) {
  const p = s.patient;
  const [traits, edit] = useState<Traits>(s.traits);
  const [units, choose] = useState<Pulse>(1);
  function restart() {
    update(withPatient({ ...meter(s.id, true), speed: s.speed }, traits));
  }
  if (!p)
    return (
      <div className="virtual-patient">
        <h3>תרגיל קריאת גרף</h3>
        <p>כאן הגרף מתוכנן מראש. רישום ארוחה או שינוי במתן לא מדמים תגובה גופנית.</p>
        <button className="btn btn-main" onClick={restart}>
          התחלה מחדש עם מטופל מדומה
        </button>
      </div>
    );
  const last = p.boluses.at(-1);
  return (
    <section className="virtual-patient" aria-label="מטופל מדומה">
      <div className="patient-head">
        <h3>מטופל מדומה · סוג 1</h3>
        <span data-flow={hasFlow(s)}>{hasFlow(s) ? "רקע פעיל" : "הרקע נעצר"}</span>
      </div>
      <div className="patient-traits">
        <span>
          משקל<b>{p.traits.kg} ק״ג</b>
        </span>
        <span>
          רגישות לאינסולין<b>{sensitivity[p.traits.sensitivity]}</b>
        </span>
        <span>
          ספיגת מזון<b>{speed[p.traits.digestion]}</b>
        </span>
      </div>
      <details>
        <summary>שינוי מאפייני המטופל</summary>
        <label>
          משקל בדוגמה
          <select value={traits.kg} onChange={(e) => edit({ ...traits, kg: Number(e.target.value) as Traits["kg"] })}>
            {weights.map((n) => (
              <option key={n} value={n}>
                {n} ק״ג
              </option>
            ))}
          </select>
        </label>
        <label>
          רגישות לאינסולין
          <select
            value={traits.sensitivity}
            onChange={(e) => edit({ ...traits, sensitivity: e.target.value as Traits["sensitivity"] })}
          >
            {Object.entries(sensitivity).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          קצב ספיגת המזון
          <select
            value={traits.digestion}
            onChange={(e) => edit({ ...traits, digestion: e.target.value as Traits["digestion"] })}
          >
            {Object.entries(speed).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <p>החלפה מאפסת את המכשיר, הזמן והיומן. נסו לשנות מאפיין אחד ולחזור על אותו ניסוי.</p>
        <button className="btn btn-main" onClick={restart}>
          התחלה מחדש עם המאפיינים שנבחרו
        </button>
      </details>
      <p>מודל לימודי בלבד. אין להשתמש בו לבחירת מינון או לחיזוי תגובה אישית. מתן הרקע קבוע ואינו מחקה את האלגוריתם של היצרן.</p>
      <div className="patient-pulse">
        <select aria-label="גודל בולוס מדומה" dir="ltr" value={units} onChange={(e) => choose(Number(e.target.value) as Pulse)}>
          {pulses.map((n) => (
            <option key={n} value={n}>
              {n} U
            </option>
          ))}
        </select>
        <button className="btn btn-main" disabled={!hasFlow(s)} onClick={() => update(simulateBolus(s, units))}>
          הוספת בולוס מדומה
        </button>
      </div>
      <div className="patient-outcome" role="status">
        {!hasFlow(s) && <p>אין מתן חדש בדוגמה. אינסולין קודם עשוי להמשיך להשפיע.</p>}
        {last ? (
          <p>
            בולוס מדומה אחרון · <bdi>{last.units} U</bdi> בשעה <bdi>{pumpClock(s, last.minute)}</bdi>. ההשפעה מתפתחת בהדרגה. קדמו
            את הזמן להשוואה בגרף.
          </p>
        ) : (
          <p>אפשר להוסיף בולוס בנפרד או לבחור בו בסקירת הארוחה במכשיר. הכמות אינה מחושבת לפי האוכל.</p>
        )}
      </div>
    </section>
  );
}

// An independent, optional illustration. It never writes to the lesson or Freestyle history.
export function MealComparison() {
  const [minutes, setMinutes] = useState(0);
  const [sensitivityKey, setSensitivity] = useState<Traits["sensitivity"]>("usual");
  const traits: Traits = { kg: 70, sensitivity: sensitivityKey, digestion: "mixed" };
  let example = bolus(eat(createPatient(traits), 36), 2, 0);
  for (let i = 0; i < minutes; i += 5) example = progressPatient(example, true, false);
  return (
    <details className="meal-comparison">
      <summary>איך משפיע אינסולין לאורך זמן?</summary>
      <p>ניסוי נפרד עם שתי דמויות זהות שאכלו אותה ארוחה. רק אחת קיבלה בולוס מדומה. הנתונים בדויים ואינם הנחיה לטיפול.</p>
      <label>
        רגישות לאינסולין
        <select value={sensitivityKey} onChange={(e) => setSensitivity(e.target.value as Traits["sensitivity"])}>
          {Object.entries(sensitivity).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label>
        דקות מהארוחה · {minutes}
        <input
          type="range"
          dir="ltr"
          min={0}
          max={240}
          step={15}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
        />
      </label>
      <div role="status" className="lesson-pair">
        <span>
          עם בולוס<b dir="ltr">{displayGlucose(example.body.sensor)} mg/dL</b>
        </span>
        <span>
          ללא בולוס<b dir="ltr">{displayGlucose(example.withoutBolus.sensor)} mg/dL</b>
        </span>
      </div>
      <p>הזיזו את המחוון. מתי מתחיל להופיע פער? שנו את הרגישות ובדקו את אותו רגע שוב.</p>
    </details>
  );
}
