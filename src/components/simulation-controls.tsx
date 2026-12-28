"use client";
import { useState, type PointerEvent } from "react";
import { pumpClock } from "@/lib/pump-preferences";
import type { Instrument } from "@/lib/instrument";
import {
  durationLabel,
  advance,
  record,
  scenarios,
  startScene,
  status,
  dayPlan,
  rangeStats,
  rampTo,
  speeds,
  trend,
  value,
  type Scenario,
} from "@/lib/simulation";
import { beginCase, cases, reviewCase, type CaseId } from "@/lib/practice-cases";
import { Icon } from "./icon";

type Props = { state: Instrument; update: (next: Instrument) => void };
export function PracticeCases({ state: s, update }: Props) {
  const id = s.challenge;
  return (
    <section className="case-picker grid gap-2">
      <label className="grid gap-1 font-semibold">
        בחירת תרחיש חדש · מאפס את ההדגמה
        <select
          className="w-full min-w-0 rounded-xl border border-line bg-surface px-3 py-2"
          value={id ?? ""}
          onChange={(e) => update(beginCase(s, (e.target.value || null) as CaseId | null))}
        >
          <option value="">התנסות חופשית</option>
          {(Object.keys(cases) as CaseId[]).map((k) => (
            <option value={k} key={k}>
              {cases[k][0]}
            </option>
          ))}
        </select>
      </label>
      {id && (
        <div className="grid gap-2 rounded-xl bg-mint p-3" key={id}>
          <strong>{cases[id][1]}</strong>
          <span className="text-sm">עברו {s.minute - s.startedAt} דקות בהדגמה. הקריאות בדויות.</span>
          <details className="case-review">
            <summary className="font-semibold">מה קרה בעקבות הבחירות שלי?</summary>
            <p>{reviewCase(s)}</p>
          </details>
          <div className="flex gap-4">
            <button
              className="link"
              onClick={(e) => {
                e.currentTarget.closest("section")?.querySelector("details")?.removeAttribute("open");
                update(beginCase(s, id));
              }}
            >
              ניסיון נוסף
            </button>
            <button className="link" onClick={() => update(beginCase(s, null))}>
              יציאה מהתרחיש
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
export function SimulationControls({ state: s, update }: Props) {
  const [hours, setHours] = useState(3);
  const [selected, inspect] = useState<number | null>(null);
  const [lastSpeed, setLastSpeed] = useState(s.speed || 50);
  const [endValue, setEndValue] = useState(165);
  const [minutes, setMinutes] = useState(30);
  const reading = value(s);
  const length = hours * 12;
  const dots = s.readings.slice(-length - 1);
  const x = (n: number) => 34 + (352 * n) / length;
  const high = Math.max(220, Math.ceil(Math.max(...dots.map((n) => n ?? 0)) / 50) * 50);
  const y = (n: number) => 95 - ((n - 40) * 86) / (high - 40);
  const stats = rangeStats(s, hours);
  const point = selected === null ? length : length - (s.minute - selected) / 5;
  const focus = point >= 0 && point < length ? point : length;
  const detail = dots[focus];
  function selectPoint(index: number) {
    inspect(index === length ? null : s.minute - (length - index) * 5);
  }
  function scrub(event: PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget;
    const transform = svg.getScreenCTM();
    if (!transform) return;
    const { x: px } = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse());
    const index = Math.round(((px - x(0)) / (x(length) - x(0))) * length);
    selectPoint(Math.max(0, Math.min(length, index)));
  }
  const at = s.minute - (length - focus) * 5;
  const local = ((s.ramp?.end ?? s.minute) + s.prefs.offset) % 1440;
  const upcoming = dayPlan.find(([minute]) => minute > local) ?? dayPlan[0]!;
  const gap = s.signal === "missing";
  const review =
    pumpClock(s, at) + " · " + (detail == null ? "אין קריאה" : detail + " mg/dL") + (s.mealTimes.includes(at) ? " · ארוחה" : "");
  const elapsed = Math.floor((s.minute + s.prefs.offset) / 1440) - Math.floor((s.startedAt + s.prefs.offset) / 1440);
  return (
    <>
      <section className="telemetry" aria-label="נתוני ההדמיה">
        <div className="telemetry-row">
          <div>
            <span className="meter-caption">{gap ? "אין נתוני חיישן" : "סוכר בדוגמה"}</span>
            <div dir="ltr" className="meter-reading">
              <b>
                {reading ?? "—"} {trend(s)}
              </b>{" "}
              mg/dL
            </div>
          </div>
          <div className="text-end">
            <span className="meter-caption">
              {status(s)}
              {(s.until || s.remindAt) > 0 && (
                <>
                  {" "}
                  · <bdi>{durationLabel((s.until || s.remindAt) - s.minute)}</bdi>
                </>
              )}
            </span>
            <time className="block" dir="ltr">
              {pumpClock(s)}
            </time>
          </div>
        </div>
        <div className="chart-period" role="group" aria-label="טווח הגרף במוניטור">
          {[1, 3, 6, 12, 24].map((h) => (
            <button
              key={h}
              aria-pressed={h === hours}
              onClick={() => {
                setHours(h);
                inspect(null);
              }}
            >
              {h} ש׳
            </button>
          ))}
        </div>
        <svg
          className="history-strip"
          viewBox="0 0 400 112"
          direction="ltr"
          role="img"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scrub(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) scrub(e);
          }}
          aria-label={`גרף של ${hours} שעות · ${stats.count} קריאות מתוך ${length} · ${stats.within} בטווח לדוגמה`}
        >
          <rect x="34" y={y(180)} width="352" height={y(70) - y(180)} fill="#e4fff3" opacity=".1" rx="4" />
          {[high, 180, 70].map((v) => (
            <g key={v}>
              <path d={"M34 " + y(v) + "h352"} stroke="#b9e8d7" opacity=".5" strokeDasharray="3 4" />
              <text y={y(v) + 4} x="2" fontSize="12" fill="#daf2f2">
                {v}
              </text>
            </g>
          ))}
          {dots.map((v, i) => {
            const prev = dots[i - 1];
            if (v === null) return null;
            return (
              <g key={i}>
                {prev != null && <line x1={x(i - 1)} x2={x(i)} y1={y(prev)} y2={y(v)} stroke="#79e7c5" strokeWidth="2" />}
                <circle cx={x(i)} cy={y(v)} r={hours > 6 ? 1.15 : 2.2} fill={v > 180 || v < 70 ? "#ffc26a" : "#a9f8d8"} />
              </g>
            );
          })}
          {s.mealTimes.map(
            (minute, i) =>
              minute >= s.minute - length * 5 && (
                <path
                  key={i}
                  d="M-5 0L0 -5L5 0L0 5Z"
                  transform={`translate(${x(length - (s.minute - minute) / 5)} 104)`}
                  fill="#ffc26a"
                />
              ),
          )}
          <path d={`M${x(focus)} 6V99`} stroke="#fff" opacity=".65" />
          {detail != null && <circle cx={x(focus)} cy={y(detail)} r="4.5" stroke="#fff" strokeWidth="2" fill="#10766b" />}
        </svg>
        <div dir="ltr" className="meter-axis">
          {[3, 2, 1, 0].map((n) => (
            <span key={n}>{pumpClock(s, s.minute - n * hours * 20)}</span>
          ))}
        </div>
        <input
          type="range"
          dir="ltr"
          className="monitor-scrub"
          min={0}
          max={length}
          value={focus}
          onChange={(e) => selectPoint(+e.target.value)}
          aria-label="בחירת קריאה במוניטור"
          aria-valuetext={review}
        />
        <div className="monitor-meta">
          {focus < length ? (
            <>
              <bdi>{review}</bdi>
              <button onClick={() => inspect(null)}>חזרה לעכשיו</button>
            </>
          ) : (
            <>
              <span>
                בטווח לדוגמה <bdi>70–180</bdi> · <bdi>{stats.within}</bdi>
              </span>
              <span>
                {stats.count} מתוך {length} קריאות
              </span>
            </>
          )}
        </div>
        <div className="clock-row">
          <button
            onClick={() => {
              if (s.speed) setLastSpeed(s.speed);
              update({ ...s, speed: s.speed ? 0 : lastSpeed });
            }}
            aria-label={s.speed ? "עצירת השעון" : "הפעלת השעון"}
          >
            <Icon name={s.speed ? "pause" : "play"} size={19} />
          </button>
          <select
            aria-label="קצב ההדמיה"
            value={s.speed || lastSpeed}
            onChange={(e) => {
              setLastSpeed(+e.target.value);
              if (s.speed) update({ ...s, speed: +e.target.value });
            }}
          >
            {speeds.map((speed) => (
              <option key={speed} value={speed}>
                {speed === 1 ? "זמן אמת" : "פי " + speed}
              </option>
            ))}
          </select>
          {[5, 30, 60].map((n) => (
            <button key={n} data-minutes={n} onClick={() => update(advance(s, n / 5))} aria-label={"קידום " + n + " דקות"}>
              <bdi>+{n}</bdi>
            </button>
          ))}
        </div>
        <p className="monitor-rate">
          יום {elapsed + 1} ·{" "}
          {!s.speed ? "השעון עצור" : s.speed === 1 ? "קריאה בכל 5 דקות" : "5 דקות בכל " + 300 / s.speed + " שניות"} · הדילוגים
          בדקות
        </p>
      </section>
      <div className="scene-switch">
        <h3>מה קורה עכשיו?</h3>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(scenarios) as Scenario[]).map((key) => (
            <button
              key={key}
              data-scene={key}
              aria-pressed={!s.ramp && s.scenario === key}
              onClick={() => update(advance(startScene(s, key)))}
            >
              {scenarios[key].label}
            </button>
          ))}
        </div>
        <p>בחירה מקדמת את ההדמיה ב־5 דקות. לילה מדלג לשעות הלילה.</p>
        <label className="day-toggle">
          <input
            type="checkbox"
            checked={s.dayRunning}
            onChange={(e) =>
              update(record({ ...s, dayRunning: e.target.checked }, e.target.checked ? "הפעלת יום לדוגמה" : "עצירת אירועי היום"))
            }
          />
          יום שלם עם אירועים אוטומטיים
        </label>
        {s.dayRunning && (
          <p>
            האירוע הבא · {upcoming[2]} ב־<bdi>{pumpClock(s, upcoming[0] - s.prefs.offset)}</bdi>. האירועים משנים את הגרף בלבד.
            מסלול מותאם מקבל קדימות.
          </p>
        )}
        <details className="custom-trace">
          <summary>יצירת מסלול סוכר בדוי</summary>
          <label>
            ערך בסוף המסלול <bdi>{endValue} mg/dL</bdi>
            <input
              type="range"
              min="40"
              max="400"
              step="5"
              dir="ltr"
              value={endValue}
              onChange={(e) => setEndValue(+e.target.value)}
            />
          </label>
          <label>
            משך המסלול
            <select value={minutes} onChange={(e) => setMinutes(+e.target.value)}>
              {[15, 30, 60, 120].map((n) => (
                <option value={n} key={n}>
                  {n} דקות
                </option>
              ))}
            </select>
          </label>
          <button disabled={gap} onClick={() => update(rampTo(s, endValue, minutes))}>
            התחלת המסלול
          </button>
          {gap && <p>כדי להתחיל מסלול חדש יש להחזיר את נתוני החיישן.</p>}
        </details>
        {s.ramp && (
          <p>
            מסלול בדוי עד <bdi>{pumpClock(s, s.ramp.end)}</bdi> · נותרו {s.ramp.end - s.minute} דקות.
          </p>
        )}
        <p>המסלולים נועדו לתרגול קריאת גרף. הם אינם חוזים תגובה לטיפול.</p>
      </div>
    </>
  );
}

export function DeviceEvents({ state: s, update }: Props) {
  const pod = s.id === "omnipod-5",
    mini = s.id === "minimed-780g";
  return (
    <section className="device-events" aria-label="יומן ההדמיה">
      <div className="event-supplies">
        <div>
          <span>{pod ? "סוללת השלט" : "סוללה"}</span>
          <b>{s.battery}%</b>
          <meter min="0" max="100" value={s.battery} aria-label="מצב הסוללה" />
          <button onClick={() => update(record({ ...s, battery: 100 }, mini ? "החלפת סוללה" : "טעינה מלאה"))}>
            {mini ? "החלפת סוללה" : "טעינה"}
          </button>
          <button onClick={() => update(record({ ...s, battery: 10 }, "סוללה חלשה בדוגמה", true))}>הדמיית סוללה חלשה</button>
        </div>
        <div>
          <span>{pod ? "Pod" : "מכל"}</span>
          <b>{s.supply}%</b>
          <meter min="0" max="100" value={s.supply} aria-label="יתרה בדוגמה" />
          <button onClick={() => update(record({ ...s, supply: 8 }, "יתרה נמוכה בדוגמה", true))}>הדמיית יתרה נמוכה</button>
        </div>
      </div>
      <div className="event-log">
        <h3>יומן ההדמיה</h3>
        <ol>
          {s.log.map((e, i) => (
            <li key={i} data-alert={e.alert}>
              <time>{pumpClock(s, e.minute)}</time>
              {e.text}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
