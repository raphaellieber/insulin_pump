"use client";
import Link from "next/link";
import { useState } from "react";
import { topics } from "@/components/priorities";
import { usePicks } from "@/lib/reflections";
import { PUMPS } from "@/lib/pumps";

const paths = [
  [
    "הורים לילדים צעירים",
    "בוקר בבית הספר",
    "מי מכיר את המכשיר? בקשו מהמרפאה להכין יחד תוכנית כתובה לבית הספר, כולל דרך ליצירת קשר עם ההורים ועם איש צוות נוסף.",
    "מי מתעורר להתראה בלילה? תכננו מי זמין כשאחד ההורים מחוץ לבית ומי מחליף אותו.",
  ],
  [
    "הורים למתבגרים",
    "העברת אחריות בהדרגה",
    "בחרו משימה אחת שהמתבגר או המתבגרת רוצים לנסות בעצמם בהדגמה. אחרי התרגול בררו איזו עזרה עדיין רצויה.",
    "הסכימו מראש אילו נתונים משתפים, מתי שולחים הודעה ומתי מחכים. חזרו להסכמה בשיחה הבאה.",
  ],
  [
    "בני ובנות נוער",
    "עצמאות ופרטיות",
    "חשבו על יום עם חברים, חוג או טיול שנתי. איזה מכשיר הייתם מרגישים בנוח להפעיל ליד אחרים?",
    "עם מי נוח לכם לשתף מידע? בחרו למי תרצו לפנות אם תצטרכו עזרה ואיך תרצו שיציעו אותה.",
  ],
  [
    "מבוגרים ומי שמלווה אותם",
    "עזרה לפי בחירה",
    "בחרו משימה שתרצו לעשות יחד, כמו הכנת ציוד לנסיעה. מי אחראי לבדוק מה חסר?",
    "לפני שיתוף נתונים בררו מה תרצו שיישאר פרטי, מי יקבל הודעות ואיך אפשר לשנות את ההסכמה.",
  ],
  [
    "ראייה או קושי בתנועות עדינות",
    "נוחות ותפעול",
    "נסו להגדיל את הטקסט ולמצוא את הגרף בכל דגם. אילו כפתורים קשה להבחין ביניהם?",
    "בקשו לנסות במרפאה את חלקי המכשיר בפועל, כולל פתיחה, חיבור והחלפה. סמנו במה תרצו עזרה.",
  ],
] as const;
export function Family() {
  const [i, choose] = useState(0),
    [role, side] = useState("a");
  const [notes, set] = usePicks("family");
  const [, title, task, second] = paths[i]!;
  return (
    <div className="wrap max-w-5xl grid gap-5">
      <h1>בוחרים יחד במשפחה</h1>
      <p>אפשר לתרגל בשניים. השתמשו בדוגמאות בדויות בלבד. את חלוקת האחריות בפועל מסכמים עם הצוות המטפל.</p>
      <div className="flex gap-2 flex-wrap">
        {paths.map(([name], n) => (
          <button
            key={name}
            className={i === n ? "btn btn-main" : "btn btn-quiet"}
            aria-pressed={i === n}
            onClick={() => choose(n)}
          >
            {name}
          </button>
        ))}
      </div>
      <section className="grid gap-4 p-6 bg-mint rounded-3xl">
        <h2>{title}</h2>
        <p>{task}</p>
        <p>{second}</p>
        <div className="flex flex-wrap gap-4">
          <Link className="link" href="/lab?day=1">
            תרגול יום משותף
          </Link>
          <Link className="link" href="/compare?topic=data">
            איך משתפים נתונים?
          </Link>
        </div>
      </section>
      <section className="grid gap-4 panel">
        <h2>מה חשוב לכל אחד מאיתנו?</h2>
        <p>כל אחד בוחר בתורו. התשובות גלויות לשניכם בלשונית הזו בלבד. אפשר לצרף אותן לדף הפגישה.</p>
        <div className="flex gap-2 flex-wrap">
          {["אני", "מי שמלווה אותי", "משווים תשובות"].map((t, n) => {
            const id = ["a", "b", "both"][n]!;
            return (
              <button
                key={t}
                aria-pressed={role === id}
                className={role === id ? "btn btn-main" : "btn btn-quiet"}
                onClick={() => side(id)}
              >
                {t}
              </button>
            );
          })}
        </div>
        {topics.map((t) => {
          const a = notes["a" + t],
            b = notes["b" + t];
          return role === "both" ? (
            <div className="border-b border-line pb-2" key={t}>
              <strong>{t}</strong>
              <p>
                אני · {a || "אין תשובה"} / מי שמלווה אותי · {b || "אין תשובה"}
              </p>
              {a && b && a !== b && <span className="tag tag-warn">כדאי לדבר על ההבדל</span>}
            </div>
          ) : (
            <label key={t} className="grid sm:grid-cols-2 items-center">
              {t}
              <select value={notes[role + t] ?? ""} onChange={(e) => set({ ...notes, [role + t]: e.target.value })}>
                <option value="">דילוג</option>
                <option>חשוב מאוד</option>
                <option>חשוב במידה מסוימת</option>
                <option>לא חשוב</option>
                <option>עוד לא ברור</option>
              </select>
            </label>
          );
        })}
        <div className="flex gap-4">
          <Link className="link" href="/visit">
            לדף הפגישה
          </Link>
          <button className="link" onClick={() => set({})}>
            מחיקת תשובות המשפחה
          </button>
        </div>
      </section>
      <h2>ילדים ומשפחה בכל דגם</h2>
      <div className="flex flex-wrap gap-3">
        {PUMPS.map((p) => (
          <Link key={p.id} className="btn btn-quiet" href={"/pumps/" + p.id + "#kids"}>
            <bdi>{p.short}</bdi>
          </Link>
        ))}
      </div>
    </div>
  );
}
