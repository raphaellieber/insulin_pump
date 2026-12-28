"use client";
import type { Instrument } from "@/lib/instrument";
import {
  durationLabel,
  advance,
  record,
  scenarios,
  startScene,
  status,
  timeLabel,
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
          <span className="text-sm">עברו {s.minute - s.startedAt} דקות בהדגמה. הגרף בדוי וקבוע מראש.</span>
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
  const reading = value(s);
  const dots = s.readings.slice(-37);
  const y = (n: number) => Math.max(3, Math.min(88, (220 - n) * 0.49));
  const last = dots.at(-1);
  return (
    <>
      <section className="telemetry" aria-label="נתוני ההדמיה">
        <div className="telemetry-row">
          <div>
            <span className="meter-caption">{s.signal === "missing" ? "נתונים חסרים" : "סוכר בדוגמה"}</span>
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
                  · {s.remindAt ? "תזכורת בעוד " : "נותרו "}
                  <bdi>{durationLabel((s.until || s.remindAt) - s.minute)}</bdi>
                </>
              )}
            </span>
            <time className="block" dir="ltr">
              {timeLabel(s.minute)}
            </time>
          </div>
        </div>
        <svg
          className="history-strip"
          viewBox="0 0 400 91"
          direction="ltr"
          role="img"
          aria-label="גרף שלוש השעות האחרונות בהדגמה"
        >
          <rect x="30" y={y(180)} width="363" height={y(70) - y(180)} fill="#e4fff3" opacity=".1" rx="4" />
          {[180, 70].map((v) => (
            <g key={v}>
              <path d={"M30 " + y(v) + "h363"} stroke="#b9e8d7" opacity=".5" strokeDasharray="3 4" />
              <text y={y(v) + 4} x="0" fontSize="12" fill="#daf2f2">
                {v}
              </text>
            </g>
          ))}
          {dots.map((v, i) => {
            const prev = dots[i - 1];
            if (v === null) return null;
            return (
              <g key={i}>
                {prev != null && (
                  <line x1={20 + i * 10} x2={30 + i * 10} y1={y(prev)} y2={y(v)} stroke="#79e7c5" strokeWidth="2.2" />
                )}
                <circle cx={30 + i * 10} cy={y(v)} r={i === 36 ? 4 : 2.2} fill={v > 180 || v < 70 ? "#ffc26a" : "#a9f8d8"} />
              </g>
            );
          })}
          {last != null && <circle className="live-dot" cx="390" cy={y(last)} r="8" fill="none" stroke="#94f6d0" />}
        </svg>
        <div dir="ltr" className="meter-axis">
          {[180, 120, 60, 0].map((n) => (
            <span key={n}>{timeLabel(s.minute - n)}</span>
          ))}
        </div>
        <div className="clock-row">
          <button onClick={() => update({ ...s, speed: s.speed ? 0 : 1 })} aria-label={s.speed ? "עצירת השעון" : "הפעלת השעון"}>
            <Icon name={s.speed ? "pause" : "play"} size={17} />
          </button>
          {[1, 4].map((n) => (
            <button dir="ltr" key={n} aria-pressed={s.speed === n} onClick={() => update({ ...s, speed: n })}>
              {n}×
            </button>
          ))}
          {[5, 30, 60].map((n) => (
            <button key={n} data-minutes={n} onClick={() => update(advance(s, n / 5))}>
              <bdi>+{n}</bdi> דק׳
            </button>
          ))}
        </div>
      </section>
      {!s.challenge && (
        <div className="scene-switch">
          <h3>מה קורה עכשיו?</h3>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(scenarios) as Scenario[]).map((key) => (
              <button
                key={key}
                data-scene={key}
                aria-pressed={s.scenario === key}
                onClick={() => update(advance(startScene(s, key)))}
              >
                {scenarios[key].label}
              </button>
            ))}
          </div>
          <p>
            במהירות רגילה, כל 6 שניות מייצגות 5 דקות. בחירה בלילה מדלגת לשעות הלילה. הגרף מבוסס על תרחישים קבועים ואינו חוזה תגובה
            לטיפול.
          </p>
        </div>
      )}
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
              <time>{timeLabel(e.minute)}</time>
              {e.text}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
