"use client";
import { useState, useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import Link from "next/link";
import { MealPulse } from "@/components/virtual-patient";
import { SimulationControls, DeviceEvents, PracticeCases } from "@/components/simulation-controls";
import { acknowledge, durationLabel, advance, record, status, tickMs, trend, value } from "@/lib/simulation";
import { trainingStage } from "@/lib/training";
import { pumpClock } from "@/lib/pump-preferences";
import { openPanel } from "@/lib/device-menu";
import { PumpKey } from "@/components/pump-key";
import { InstrumentView } from "@/components/instrument";
import { PumpPortrait } from "@/components/pump-shape";
import type { Pump } from "@/lib/pump-types";
import { systems } from "@/lib/systems";
import { simulatorGuide } from "@/lib/simulator-guide";
import { practice, tasks, type Task } from "@/lib/practice";
import {
  go,
  graphSkipMinutes,
  achieved,
  keyName,
  keys,
  miniPress,
  modeTitle,
  route,
  guidedGrams,
  setSignal,
  type Instrument,
  type Key,
} from "@/lib/instrument";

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
  const sample = guidedGrams(s);
  const mini = s.id === "minimed-780g";
  if (s.screen === "asleep" && s.id === "tandem-tslim") return "לחצו על הכפתור העליון כדי להדליק את המסך.";
  if (s.screen === "lock") return "פתחו את הנעילה לפי הסדר 1, 2, 3.";
  if (next === "disconnect") return "בחרו ״אין נתונים״. שעון ההדגמה יתקדם ב־" + graphSkipMinutes + " דקות.";
  if (next === "reconnect") return "שימו לב לפער בקצה הגרף. בחרו ״נתונים חוזרים״ ובדקו מה השתנה.";
  if (mini) {
    const action = keyName[next as Key] || labels[next];
    if (s.screen === "panel" && s.panel === "guard" && next === "select")
      return "בחרו Temp Target במרכז כדי להציג את משך היעד הזמני.";
    if (s.screen === "panel" && s.panel === "insulin" && next === "select")
      return "לחצו במרכז כדי לפתוח את מחשבון הארוחה (Bolus).";
    if (s.screen === "bolus" && next === "select")
      return s.cursor === 0 ? "לחצו במרכז כדי לערוך את כמות הפחמימות (Carbs)." : "לחצו במרכז כדי לבדוק את סיכום הארוחה (Review).";
    if (s.screen === "review" && next === "select") return "לחצו במרכז לסיום ההדגמה. לא יינתן אינסולין.";
    if (s.screen === "carbs")
      return next === "select"
        ? "הגעתם ל־" + sample + " גרם פחמימות. לחצו במרכז לאישור."
        : "בדוגמה יש " + sample + " גרם פחמימות. כרגע מוצגים " + (s.digits || "0") + ". לחצו על החץ למעלה.";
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
  if (next === "confirm" && s.panel === "activityConfirm") return "בדקו את משך הפעילות שנבחר ואשרו את ההפעלה.";
  if (s.id === "tandem-mobi" && (next === "exercise" || next === "sleep"))
    return "הפעלת המתג משנה את המצב מיד. בחרו " + (next === "exercise" ? "Exercise" : "Sleep") + ".";
  if (next === "back") return "חזרו למסך הקודם כדי להמשיך בשיעור.";
  if (next === "bolus")
    return s.id === "omnipod-5"
      ? "לפתיחת מחשבון הארוחה לחצו על הכפתור הסגול עם סמל הבקבוקון."
      : "לפתיחת מחשבון הארוחה לחצו על Bolus בתחתית המסך.";
  if (next === "carbs")
    return s.id === "omnipod-5"
      ? "לחצו על שדה הפחמימות כדי להזין את הכמות בארוחה לדוגמה."
      : "לחצו על Carbs כדי להזין את כמות הפחמימות בארוחה לדוגמה.";
  if (s.screen === "carbs" && next === "accept") return "בדקו שמופיעים " + sample + " גרם פחמימות ולחצו על סימן האישור ✓.";
  if (s.screen === "carbs" && /^\d$/.test(next))
    return "בארוחה לדוגמה יש " + sample + " גרם פחמימות. לחצו על הספרה " + next + ".";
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
export function DeviceConsole({
  pump: p,
  compact=false,
  task,
  state: s,
  update,
  reset,
  onOptions,
  finish,
  coach = false,
  toggleCoach,
  undo,
}: {
  pump: Pump;
  compact?:boolean;
  task?: Task;
  state: Instrument;
  update: (next: Instrument) => void;
  reset: () => void;
  onOptions?: () => void;
  finish?: ReactNode;
  coach?: boolean;
  toggleCoach?: () => void;
  undo?: () => void;
}) {
  const [checkpoint, save] = useState<Instrument | null>(null);
  const sleep = useEffectEvent(() => {
    if (s.quickTaps !== null) return;
    const home = go(s, "home");
    update(p.tubeless ? openPanel(home, "sleepPreview") : go(home, "asleep"));
  });
  const [interaction, touch] = useState(0);
  const taps = useRef<number[]>([]);
  const timeout = s.prefs.timeout;
  useEffect(() => {
    if (!timeout || task || p.id === "tandem-mobi") return;
    const timer = window.setTimeout(() => sleep(), timeout * 1000);
    return () => window.clearTimeout(timer);
  }, [interaction, timeout, task, p.id]);
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
      audio.current = null;
    },
    [],
  );
  // Short, opt-in key feedback, independent of medical alarm sounds.
  function press(next: Instrument) {
    touch((n) => n + 1);
    update({
      ...next,
      checkedHistory:
        next.checkedHistory ||
        (next.screen === "panel" && ["pumpHistory", "log", "eventDetail", "mealHistory"].includes(next.panel)),
      checkedGraph: next.checkedGraph || next.screen === "graph",
    });
    const preview = s.editor?.key.endsWith("Tone") && s.editor && next.prefs !== s.prefs ? s.editor : null;
    const mobiCgm = next.id === "tandem-mobi" && preview?.key === "cgmTone";
    const vibrate = preview ? preview.selected === (mobiCgm ? 2 : 1) : next.vibration;
    if (vibrate) navigator.vibrate?.(22);
    const beep = preview ? preview.selected > 0 && !vibrate : next.sound;
    if (!beep || !window.AudioContext) return;
    const context = (audio.current ??= new AudioContext());
    const tone = context.createOscillator(),
      gain = context.createGain();
    tone.frequency.value = preview ? 720 : 560;
    gain.gain.setValueAtTime(0.015 * (preview?.selected || next.prefs.keypad || next.prefs.volume), context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.055);
    tone.connect(gain).connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + 0.06);
  }
  const tick = useEffectEvent(() => {
    if (!document.hidden && !task && s.speed) update(advance(s));
  });
  useEffect(() => {
    if (task || !s.speed) return;
    const handle = window.setInterval(() => tick(), tickMs(s.speed));
    return () => window.clearInterval(handle);
  }, [p.id, s.speed, task]);
  const [control, highlight] = useState("");
  const guide = simulatorGuide[p.id];
  const canExplore = !task && !s.challenge && s.screen === "home" && (!p.needsPhone || s.phone) && s.quickTaps === null;
  const tip = canExplore ? guide.tips.find(([key]) => key === control) : undefined;
  useEffect(() => {
    highlight("");
  }, [p.id, canExplore]);
  const [lit, light] = useState(false);
  useEffect(() => {
    light(false);
  }, [p.id]);
  const { scenarios, device } = practice(p),
    sys = systems[p.id];
  const mini = p.id === "minimed-780g",
    mobi = p.id === "tandem-mobi",
    slim = p.id === "tandem-tslim";
  const completed = achieved(s, task);
  const stage = task ? trainingStage(s, task) : null;
  const next = completed ? "" : route(s, task);
  const guidedKey = mini && task && coach ? keys.find((key) => key === next) : undefined;
  const lab = useRef<HTMLElement>(null);
  // Keep the highlighted button and its instruction together on small screens.
  useEffect(() => {
    if (!interaction && !completed) return;
    if (!task || (!coach && !completed) || !window.matchMedia("(max-width: 840px)").matches) return;
    const root = lab.current;
    const cue = root?.querySelector(".tip");
    function alignStep() {
      const target = root?.querySelector(completed ? ".note" : '[data-glow="true"], .signal .target');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
      if (completed) {
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
      } else if (cue && getComputedStyle(cue).position !== "sticky") {
        // At high text magnification a pinned instruction can obscure the entire device.
        cue.scrollIntoView({ block: "start", behavior: "instant" });
      } else if (cue && (rect.bottom > innerHeight - 12 || rect.top < header + cue.clientHeight + 12)) {
        const top = cue.getBoundingClientRect().top;
        const clearance = header + cue.clientHeight + 12;
        // A control can be partially behind the sticky tip, especially when the
        // sensor controls move above the device after opening the graph.
        window.scrollBy({
          top: rect.top < clearance ? rect.top - clearance : Math.max(top - header, rect.bottom - innerHeight + 12),
          behavior: "instant",
        });
      }
    }
    if (!cue) {
      const frame = requestAnimationFrame(alignStep);
      return () => cancelAnimationFrame(frame);
    }
    const observer = new ResizeObserver(alignStep);
    observer.observe(cue);
    return () => observer.disconnect();
  }, [interaction, task, coach, next, completed, p.id, s.notice, s.screen, s.digits]);
  function jump(selector: string) {
    const target = lab.current?.querySelector<HTMLElement>(selector);
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  const goal =
    task === "meal"
      ? "פתחו את מחשבון הארוחה ובדקו את מסך הסיכום. בדוגמה יש " + guidedGrams(s) + " גרם פחמימות."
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
    ? "המסך אינו מסך מגע. לחצו על הכפתור המרכזי לתפריט, נווטו בחצים ואשרו במרכז. כפתור היהלום פותח וסוגר את הגרף. בהדמיה החופשית לחיצה של שתי שניות מכבה את המסך ולחיצה ארוכה על חזרה מובילה לבית."
    : slim
      ? "געו במסך. הכפתור שמעליו מכבה ומדליק אותו. לפתיחה לחצו 1, 2, 3. הסמל מימין מחזיר למסך הבית."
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
  const showConnection = !task || task === "auto" || s.signal === "missing";
  return (
    <section ref={lab} className="lab live-lab" data-guided={!!task} data-compact={compact} aria-label="הדמיית המכשיר">
      <div className="lab-copy">
        {task && (
          <div className="brief">
            <h2>
              <bdi>{p.short}</bdi>
              {" · " + tasks[task]}
            </h2>
            {stage && !completed && (
              <ol className="skill-phases">
                {stage.labels.map((label, i) => (
                  <li key={label} aria-current={i === stage.index ? "step" : undefined} data-past={i < stage.index}>
                    {label}
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-2" aria-live="polite">
              {completed ? (
                <div className="note">
                  <strong>התרגול הושלם</strong>
                  {task === "auto" && <p>הקריאות התחדשו. הפער בגרף נשאר במקום שבו חסרות קריאות בדוגמה.</p>}
                  <p>{scenarios[task].summary}</p>
                  {finish}
                </div>
              ) : (
                <>
                  <p>{goal}</p>
                  {(s.suspended || s.manual || s.sensorStopped) && (
                    <p className="note">המצב השתנה במהלך השיעור. אפשר לחזור צעד אחורה או להתחיל מהתחלה.</p>
                  )}
                </>
              )}
              {(!coach || !next) && s.notice && <p className="mt-2 text-alert">{s.notice}</p>}
            </div>
          </div>
        )}
        {task && !completed && (
          <div className="lesson-tools">
            <button
              type="button"
              className="focus-pump"
              onClick={() => {
                jump(".bench");
                touch((n) => n + 1);
              }}
            >
              למכשיר
            </button>
            <button type="button" aria-pressed={coach} onClick={toggleCoach}>
              {coach ? "הסתרת רמזים" : "הצגת רמזים"}
            </button>
            <button type="button" disabled={!undo} onClick={undo}>
              צעד אחורה
            </button>
            <button type="button" onClick={reset}>
              מהתחלה
            </button>
          </div>
        )}
        {task && coach && next && (
          <div className="tip">
            <span className="cue-label">
              <span>
                <bdi>{p.short}</bdi> · {tasks[task]} · הדמיה בלבד
              </span>
              <button type="button" className="link" onClick={onOptions}>
                שינוי תרגול
              </button>
            </span>
            <div role="status" aria-atomic="true">
              {s.notice && <p className="font-medium text-alert">{s.notice}</p>}
              {instruction(s, next, task)}
            </div>
            {guidedKey && (
              <button
                type="button"
                className="btn btn-quiet w-full mt-2 practice-key"
                onClick={() => press(miniPress(s, guidedKey))}
              >
                לחיצה כאן במקום על ״{keyName[guidedKey]}״
              </button>
            )}
          </div>
        )}
        {!task && (
          <>
            {!compact && <nav className="sim-jump" aria-label="מעבר בין חלקי ההדמיה">
              <button onClick={() => jump(".telemetry")}>
                ניטור
                <bdi dir="ltr">
                  {value(s) ?? "—"} {trend(s)} <span className="sr-only">mg/dL</span>
                </bdi>
              </button>
              <button onClick={() => jump(".instrument")}>
                מכשיר<bdi>{pumpClock(s)}</bdi>
              </button>
              <button onClick={() => jump(".virtual-patient")}>אירועים</button>
              <button onClick={() => jump(".device-events")}>יומן</button>
            </nav>}
            {compact ? <div className="q-mini">
              <strong><bdi>{pumpClock(s)} · {value(s)??"—"} mg/dL</bdi></strong>
              <button onClick={()=>update({...s,speed:s.speed?0:50})}>{s.speed?"השהיה":"הפעלת השעון"}</button>
              <button onClick={()=>update(advance(s,6))}>עוד חצי שעה</button>
            </div> : <SimulationControls state={s} update={update} />}
            {!compact && <><div className="sim-checkpoint">
              <button onClick={() => save(s)}>שמירת נקודת חזרה</button>
              <button disabled={!checkpoint} onClick={() => checkpoint && update(checkpoint)}>
                חזרה{checkpoint ? " ל־" + pumpClock(checkpoint) : " לנקודה"}
              </button>
              <small role="status">
                {checkpoint ? "נשמרו המסך, הגרף והיומן עד היציאה מהמצב." : "אפשר לשמור את המצב הנוכחי ולנסות דרך אחרת."}
              </small>
            </div>
            <PracticeCases state={s} update={update} /></>}
          </>
        )}
        {task && mobi && !s.phone && (
          <button className="btn btn-quiet" onClick={() => press({ ...go(s, "home"), phone: true })}>
            חיבור האייפון
          </button>
        )}
        {showConnection && (
          <>
            <div className="signal-control">
              <h3 className="mb-2">קשר בין החיישן למשאבה</h3>
              <div className="signal">
                {(["online", "missing", "recovered"] as const).map((k, i) => (
                  <button
                    key={k}
                    aria-pressed={s.signal === k}
                    data-signal={k}
                    className={coach && ((next === "disconnect" && i === 1) || (next === "reconnect" && i === 2)) ? "target" : ""}
                    disabled={!!task && ((i === 1 && next !== "disconnect") || (i === 2 && next !== "reconnect"))}
                    onClick={() => update(setSignal(s, k))}
                  >
                    {["יש קשר", "אין נתונים", "נתונים חוזרים"][i]}
                  </button>
                ))}
              </div>
            </div>
            {task && (
              <p role="status" className="note">
                <strong>{s.signal === "missing" ? "הפסקה ממושכת בדוגמה" : modeTitle(s)}</strong>
                <br />
                {msg}
              </p>
            )}
          </>
        )}
        {!task && !compact && (
          <details className="system-reaction">
            <summary>
              מה משתנה ב־<bdi>{sys.name}</bdi>?
            </summary>
            <p>
              {s.suspended
                ? "ההדגמה מושהית. השעון והחיישן ממשיכים לפעול."
                : s.manual
                  ? "מצב ידני בדוגמה. התאמה אוטומטית אינה פעילה."
                  : msg}
            </p>
            {!s.suspended && !s.manual && s.signal !== "missing" && s.mode === "regular" && (
              <p>{mini && !s.prefs.autoCorrection ? "התיקון האוטומטי כבוי בהדגמה." : sys.correction}</p>
            )}
          </details>
        )}
        {!task && (
          <>
            <label>
              <input
                type="checkbox"
                checked={s.phone}
                onChange={(e) =>
                  update(
                    record(
                      {
                        ...(mobi ? go(s, "home") : s),
                        phone: e.target.checked,
                      },
                      e.target.checked ? "חיבור טלפון" : "ניתוק טלפון",
                    ),
                  )
                }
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
        {task && !completed && (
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
        <div className="lab-tools">
          {onOptions && (
            <button className="link min-h-11" onClick={onOptions}>
              שינוי משאבה או נושא
            </button>
          )}
          {!task && (
            <button
              className="btn btn-quiet"
              onClick={() => {
                reset();
                light(false);
              }}
            >
              איפוס ההדגמה
            </button>
          )}
          {!compact && (
            <Link className="link" href={"/pumps/" + p.id}>
              למדריך
            </Link>
          )}
          <a className="link" href={manual[p.id]} target="_blank" rel="noreferrer">
            מדריך היצרן
          </a>
          <a className="link" href={guide.url} target="_blank" rel="noreferrer">
            הדמיית היצרן באנגלית · {guide.region} ↗
          </a>
        </div>
      </div>
      <div className="bench">
        <small>{device} · הדגמה בלבד</small>
        {!task && (
          <div className="bench-state">
            <span>
              {status(s)}
              {(s.until || s.remindAt) > 0 && (
                <>
                  {" "}
                  · {s.remindAt ? "תזכורת בעוד " : ""}
                  <bdi>{durationLabel((s.until || s.remindAt) - s.minute)}</bdi>
                </>
              )}
            </span>
            <span>{s.signal === "missing" ? s.lost + " דק׳ ללא חיישן" : "חיישן מחובר"}</span>
          </div>
        )}
        {canExplore && (
          <div className="control-guide" dir="rtl">
            <select aria-label="הסבר והדגשה של כפתור במסך הבית" value={control} onChange={(e) => highlight(e.target.value)}>
              <option value="">מה עושה כל כפתור?</option>
              <option value="device">איך משתמשים במכשיר?</option>
              {guide.tips.map(([key, label]) => (
                <option value={key} key={key}>
                  {label}
                </option>
              ))}
            </select>
            <div role="status">{control === "device" ? <p>{help}</p> : tip && <p>{tip[2]}</p>}</div>
            {control && (
              <button type="button" className="link" onClick={() => highlight("")}>
                סגירת ההסבר
              </button>
            )}
          </div>
        )}
        <InstrumentView key={s.id} state={s} update={press} hint={tip?.[0] ?? (coach ? next : "")} />
        {!task && s.patient && s.screen === "review" && <MealPulse state={s} update={update} />}
        {!task && (s.patient ? ["bolus", "carbs"] : ["bolus", "carbs", "review"]).includes(s.screen) && (
          <p className="bench-message" dir="rtl">
            {s.patient
              ? "הזינו כמות פחמימות בדויה. במסך הסקירה תוכלו להוסיף בולוס מדומה מתחת למכשיר."
              : "תרגיל גרף בלבד · אין הדמיית ספיגה או השפעת אינסולין."}
          </p>
        )}
        {!task && s.screen === "done" && (
          <p className="bench-message" dir="rtl">
            התרגול הסתיים. הארוחה נרשמה בדוגמה בלבד. לא ניתן אינסולין אמיתי.
          </p>
        )}
        {!task && s.notice && (
          <p dir="rtl" role="status" className="bench-message">
            {s.notice}
          </p>
        )}
        {s.quickEnabled &&
          !s.suspended &&
          (s.quickTaps === null ? (
            <button className="bench-message" onClick={() => update({ ...s, quickTaps: 0, notice: "" })}>
              תרגול Quick Bolus · לחיצה ארוכה על כפתור המשאבה או לחיצה כאן
            </button>
          ) : (
            <div className="quick-rehearsal" dir="rtl">
              <bdi>Quick Bolus</bdi>
              <p>לחצו על כפתור המשאבה. סופרים לחיצות בלבד, ללא מינון.</p>
              <strong role="status">לחיצות בתרגול · {s.quickTaps}</strong>
              <div>
                <button className="btn btn-quiet" onClick={() => update({ ...s, quickTaps: null })}>
                  ביטול
                </button>
                <button className="btn btn-main" onClick={() => update(record({ ...s, quickTaps: null }, "סיום תרגול לחיצות"))}>
                  סיום תרגול
                </button>
              </div>
            </div>
          ))}
        {!task && s.unread > 0 && s.snoozedUntil > s.minute && (
          <p className="bench-message">התראות מושהות לעוד {s.snoozedUntil - s.minute} דקות</p>
        )}
        {!task && s.unread > 0 && s.snoozedUntil <= s.minute && (
          <button type="button" className="bench-alert" onClick={() => update(acknowledge(s))}>
            {s.log.find((e) => e.pending)?.text} · אישור ({s.unread})
          </button>
        )}
        {(mobi || p.tubeless) && (
          <div className="paired">
            {mobi ? (
              <PumpKey
                state={s}
                onChange={press}
                lit={lit}
                onTap={() => {
                  light(!lit);
                  const now = performance.now();
                  taps.current = [...taps.current.filter((t) => now - t < 1500), now];
                  if (taps.current.length === 3 && s.prefs.snooze && s.unread) {
                    taps.current = [];
                    press(record({ ...s, snoozedUntil: s.minute + s.prefs.snooze }, "השהיית התראות בהדגמה"));
                  }
                }}
              >
                <PumpPortrait className="peer" pump={p} />
              </PumpKey>
            ) : (
              <PumpPortrait className="peer" pump={p} />
            )}
            <span aria-live="polite">
              {mobi
                ? lit
                  ? s.suspended || s.unread
                    ? "יש לבדוק את מצב ההדגמה"
                    : "נוריות ירוקות לסירוגין · דוגמת בזאל"
                  : "לחצו על המשאבה לבדיקת הנוריות"
                : "ה־Pod שעל הגוף"}
            </span>
          </div>
        )}
      </div>
      {!task && !compact && <DeviceEvents state={s} update={update} />}
    </section>
  );
}
