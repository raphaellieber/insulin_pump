"use client";
import { useState } from "react";
import Link from "next/link";
import { InstrumentView } from "@/components/instrument";
import { PumpPortrait } from "@/components/pump-shape";
import type { Pump } from "@/lib/pump-types";
import { systems } from "@/lib/systems";
import { practice, tasks, type Task } from "@/lib/practice";
import { achieved, keyName, meter, modeTitle, route, sample, setSignal, type Instrument, type Key } from "@/lib/instrument";

const labels: Record<string, string> = {
  home: "מסך הבית",
  graph: "גרף החיישן",
  bolus: "בולוס",
  carbs: "שדה הפחמימות",
  review: "סקירת הארוחה",
  accept: "אישור הפחמימות",
  confirm: "סיום ההדגמה",
  menu: "התפריט",
  activity: "Activity או Actions",
  exercise: "פעילות",
  sleep: "שינה",
  basal: "לשונית אינסולין",
  start: "הפעלה",
  back: "חזרה",
  phone: "חיבור האייפון",
  disconnect: "אין נתונים",
  reconnect: "נתונים חוזרים",
};
function instruction(s: Instrument, next: string, task: Task) {
  const mini = s.id === "minimed-780g";
  if (s.screen === "lock") return "פתחו את הנעילה לפי הסדר 1, 2, 3.";
  if (next === "disconnect" || next === "reconnect") return "בבקרת החיישן שמתחת להסבר בחרו באפשרות ״" + labels[next] + "״.";
  if (mini) {
    const action = keyName[next as Key] || labels[next];
    if (s.screen === "bolus" && s.cursor === 0) return "לחצו במרכז כדי לערוך את שורת הפחמימות בדוגמה.";
    if (s.screen === "carbs") return "הדוגמה מתחילה ב־33 גרם. הגיעו ל־36 בעזרת החץ למעלה ולחצו על הכפתור המרכזי.";
    if (s.screen === "menu")
      return (
        "בתפריט חפשו את " +
        (task === "meal" ? "סמל בקבוקון האינסולין" : "המגן של SmartGuard") +
        ". הכפתור הבא הוא ״" +
        action +
        "״."
      );
    return "לחצו על כפתור ״" + action + "״ במשאבה. " + (next === "select" ? "זה הכפתור העגול במרכז." : "");
  }
  if (next === "bolus" && !s.id.startsWith("omnipod")) return "לחצו על Bolus בתחתית המסך.";
  if (next === "review")
    return s.id === "tandem-tslim"
      ? "לחצו על סימן האישור הכחול."
      : s.id === "tandem-mobi"
        ? "לחצו על Next כדי לסקור את הארוחה."
        : "לחצו על אישור בתחתית המסך כדי לעבור לסקירה.";
  if (next === "activity") return s.id === "tandem-mobi" ? "פתחו את Actions בתחתית האפליקציה." : "בחרו Activity בתפריט Options.";
  if (next === "graph" && s.id === "tandem-tslim" && s.screen !== "home") return "חזרו למסך הראשי ולחצו על הגרף.";
  return "לחצו על " + (labels[next] || next) + ".";
}
const manual = {
  "omnipod-5": "https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf",
  "minimed-780g":
    "https://www.minimed.com/content/dam/documents/en-us/MiniMed-780G-system-user-guide-with-Guardian-4-sensor.pdf.coredownload.inline.pdf",
  "tandem-mobi": systems["tandem-mobi"].source,
  "tandem-tslim": systems["tandem-tslim"].source,
};
export function DeviceConsole({ pump: p, task }: { pump: Pump; task?: Task }) {
  const [s, update] = useState(() => meter(p.id));
  const [coach, show] = useState(true);
  const [lit, light] = useState(false);
  const { scenarios, device } = practice(p),
    sys = systems[p.id];
  const mini = p.id === "minimed-780g",
    mobi = p.id === "tandem-mobi",
    slim = p.id === "tandem-tslim";
  const completed = achieved(s, task);
  const next = completed ? "" : route(s, task);
  const goal =
    task === "meal"
      ? "פתחו את מחשבון הארוחה ובדקו את מסך הסיכום. בדוגמה יש " + sample + " גרם פחמימות."
      : task === "sport"
        ? mini
          ? "מצאו את היעד הזמני ב־SmartGuard והפעילו אותו בדוגמה."
          : "מצאו את מצב הפעילות והפעילו אותו בתרגול."
        : task === "sleep"
          ? p.tubeless
            ? "אין מצב שינה נפרד. בדקו מה מופיע בלשונית האינסולין."
            : mini
              ? "אין מצב שינה נפרד. פתחו את תפריט SmartGuard."
              : "מצאו את מצב השינה והפעילו אותו בתרגול."
          : "פתחו את הגרף ונסו להפסיק ולהחזיר את נתוני החיישן.";
  const help = mini
    ? "המסך אינו מסך מגע. לחצו על הכפתור המרכזי לתפריט, נווטו בחצים ואשרו במרכז. כפתור היהלום פותח את הגרף."
    : slim
      ? "געו במסך. הכפתור שמעליו נועל אותו. לפתיחה לחצו 1, 2, 3. הסמל מימין מחזיר למסך הבית."
      : mobi
        ? "עברו בין הלשוניות בתחתית האייפון. נסו גם את כפתור המשאבה שמתחתיו."
        : "בשלט אפשר לעבור בין לשוניות, לפתוח גרף ולהיכנס למחשבון דרך הכפתור הסגול.";
  const msg =
    s.signal === "missing"
      ? sys.lost
      : s.signal === "recovered" && s.mode === "regular"
        ? sys.recovery
        : s.mode === "regular"
          ? sys.regular
          : s.mode === "exercise"
            ? sys.activity
            : sys.sleep;
  const showConnection = !task || task === "auto";
  return (
    <section className="lab" aria-label="הדמיית המכשיר">
      <div className="lab-copy">
        <div className="brief">
          <h2>
            <bdi>{p.short}</bdi>
            {task ? " · " + tasks[task] : ""}
          </h2>
          <div className="mt-2" aria-live="polite">
            {completed && task ? (
              <div className="note">
                <strong>התרגול הושלם</strong>
                <p>{scenarios[task].summary}</p>
              </div>
            ) : (
              <>
                <p>{task ? goal : help}</p>
                {task && coach && next && <p className="tip mt-3">{instruction(s, next, task)}</p>}
                {!task && ["bolus", "carbs", "review"].includes(s.screen) && (
                  <p className="tip mt-3">בדוגמה מזינים רק 36 גרם פחמימות. מסך הסיכום אינו מציג מינון.</p>
                )}
                {!task && s.screen === "done" && <p className="note mt-3">התרגול הסתיים. לא חושב מינון ולא ניתן אינסולין.</p>}
              </>
            )}
            {s.notice && <p className="mt-2 text-alert">{s.notice}</p>}
          </div>
        </div>
        {showConnection && (
          <>
            <div>
              <h3 className="mb-2">קשר בין החיישן למשאבה</h3>
              <div className="signal">
                {(["online", "missing", "recovered"] as const).map((k, i) => (
                  <button
                    key={k}
                    aria-pressed={s.signal === k}
                    data-signal={k}
                    className={coach && ((next === "disconnect" && i === 1) || (next === "reconnect" && i === 2)) ? "target" : ""}
                    disabled={!!task && ((i === 1 && next !== "disconnect") || (i === 2 && next !== "reconnect"))}
                    onClick={() => update({ ...setSignal(s, k), screen: s.screen === "graph" ? "graph" : "home" })}
                  >
                    {["יש קשר", "אין נתונים", "נתונים חוזרים"][i]}
                  </button>
                ))}
              </div>
            </div>
            <p role="status" className="note">
              <strong>{s.signal === "missing" ? "הפסקה ממושכת בדוגמה" : modeTitle(s)}</strong>
              <br />
              {msg}
            </p>
          </>
        )}
        {task ? (
          <label>
            <input type="checkbox" checked={coach} onChange={(e) => show(e.target.checked)} />
            הצגת רמזים והדגשת הכפתור הבא
          </label>
        ) : (
          <>
            <label>
              <input
                type="checkbox"
                checked={s.phone}
                onChange={(e) => update({ ...s, phone: e.target.checked, screen: "home", digits: "", notice: "" })}
              />
              הטלפון זמין
            </label>
            {!s.phone && (
              <p>
                {mobi
                  ? "המחשבון באייפון לא זמין. הכפתור והנוריות נשארים על המשאבה."
                  : p.tubeless
                    ? "השלט וה־Pod נפרדים מהטלפון. דרישות הטלפון תלויות בחיישן."
                    : "המחשבון זמין במשאבה. החיבור לחיישן נפרד מהחיבור לטלפון."}
              </p>
            )}
          </>
        )}
        {task && (
          <details className="text-sm">
            <summary className="py-2 font-medium text-brand-deep">איך מפעילים את המכשיר ומה בודקים?</summary>
            <p>{help}</p>
            <ol className="mt-2 grid list-decimal gap-2 ps-5">
              {scenarios[task].steps.map((step) => (
                <li key={step.action}>{step.hint}</li>
              ))}
            </ol>
          </details>
        )}
        <p className="text-sm text-soft">
          מסכים מקוצרים עם נתונים בדויים. שלבי הזדהות, בדיקות בטיחות וחלק מהתפריטים הושמטו. אין חישוב מינון או מתן אינסולין.
          התצוגה עשויה להשתנות לפי גרסה ושפה.
        </p>
        <div className="lab-tools">
          <button
            className="btn btn-quiet"
            onClick={() => {
              update(meter(p.id));
              light(false);
            }}
          >
            איפוס ההדגמה
          </button>
          <Link className="link" href={"/pumps/" + p.id}>
            למדריך
          </Link>
          <a className="link" href={manual[p.id]} target="_blank" rel="noreferrer">
            מדריך היצרן
          </a>
        </div>
      </div>
      <div className="bench">
        <small>{device} · הדגמה בלבד</small>
        <InstrumentView state={s} update={update} hint={coach ? next : ""} />
        {(mobi || p.tubeless) && (
          <div className="paired">
            {mobi ? (
              <button aria-label="בדיקת נוריות המשאבה" data-lit={lit} aria-pressed={lit} onClick={() => light(!lit)}>
                <PumpPortrait className="peer" pump={p} />
              </button>
            ) : (
              <PumpPortrait className="peer" pump={p} />
            )}
            <span aria-live="polite">
              {mobi ? (lit ? "נוריות ירוקות לסירוגין · דוגמת בזאל" : "לחצו על המשאבה לבדיקת הנוריות") : "ה־Pod שעל הגוף"}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
