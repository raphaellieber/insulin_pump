"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { InstrumentView } from "@/components/instrument";
import { PumpPortrait } from "@/components/pump-shape";
import { PUMPS } from "@/lib/pumps";
import { systems } from "@/lib/systems";
import { connection, advance, timeLabel, status } from "@/lib/simulation";
import { answer, clockTasks, cue, events, interact, lesson, newRound, type EventKey, type Lane, type Mode } from "@/lib/lab";

import { stops, schedules } from "@/lib/day";
import { usePicks } from "@/lib/reflections";
import { trainingStage } from "@/lib/training";
import type { Task } from "@/lib/practice";
import { practiceMeals } from "@/lib/carb-examples";

const modes = { watch: "צפייה", try: "תרגול", explore: "התנסות חופשית" };
const controls = ["שלט", "מסך מגע", "אייפון", "לחצנים"];
export function Lab({ professional }: { professional: boolean }) {
  const [key, pick] = useState<EventKey>("meal");
  const [mode, setMode] = useState<Mode>("try");
  const [lanes, set] = useState(() => newRound("meal", "try", 780));
  const [playing, play] = useState(false);
  const [focus, select] = useState(-1);
  const [staff, teach] = useState(false);
  const [ratings, rate] = usePicks("comfort");
  const [plan, choosePlan] = useState("מסלול קצר");
  const [custom, customize] = useState([0, 5, 10]);
  const sequence = schedules[plan] ?? custom;
  const [station, setStation] = useState(-1);
  const position = sequence.indexOf(station);
  const [saved, save] = useState<Record<string, Lane[]>>({});
  const [food, setFood] = useState("");
  const meal = practiceMeals.find((m) => m.id === food);
  const id = (at: number, m: Mode) => [at, m, stops[at]?.[1] === "meal" ? food : ""].join("/");
  function fresh(event: EventKey, m: Mode, time: number, grams = meal?.grams) {
    return newRound(event, m, time).map((l) => ({
      ...l,
      s: { ...l.s, mealTarget: event === "meal" ? grams?.toString() : undefined },
    }));
  }
  function overview(l: Lane, i: number) {
    if (l.done) return "הושלם";
    if (mode === "explore") return status(l.s);
    if (!clockTasks.includes(key)) return lesson(PUMPS[i]!, key).steps[l.step]?.cue;
    if (key === "auto" && cue(l, key) !== "reconnect") return "קריאת הגרף";
    const stage = trainingStage(l.s, key as Task);
    return stage.labels[stage.index] + (key === "meal" && l.s.digits ? " · " + l.s.digits : "");
  }
  function visit(at: number, m = mode) {
    if (at === station && m === mode) return;
    if (station >= 0) save({ ...saved, [id(station, mode)]: lanes });
    const [time, event] = stops[at]!;
    setStation(at);
    setMode(m);
    play(false);
    pick(event);
    set(saved[id(at, m)] ?? fresh(event, m, time));
  }
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const scenario = query.get("scenario");
    if (query.get("staff") === "1" && professional) teach(true);
    if (query.get("day") === "1") visit(0);
    else if (scenario && Object.hasOwn(events, scenario)) start(scenario as EventKey, "try");
    else {
      const selected = practiceMeals.find((m) => m.id === query.get("meal"));
      if (selected) {
        setFood(selected.id);
        set(fresh("meal", "try", 780, selected.grams));
      }
    }
  }, []);
  const grid = useRef<HTMLDivElement>(null);
  const swipe = useRef(0);
  const watch = mode === "watch",
    trying = mode === "try";
  const complete = lanes.every((l) => l.done);
  const minute = lanes[0]!.s.minute;

  function start(event: EventKey, next: Mode, time = stops[station]?.[0] ?? 780) {
    play(false);
    pick(event);
    setMode(next);
    set(fresh(event, next, time));
  }
  function update(i: number, fn: (l: Lane) => Lane) {
    set((all) => all.map((l, j) => (j === i ? fn(l) : l)));
  }
  function tick(n: number) {
    set((all) => all.map((l) => ({ ...l, s: advance(l.s, n) })));
  }
  // Use the same highlighted controls as a learner, including the actual hardware keys.
  function showStep() {
    grid.current
      ?.querySelectorAll<HTMLButtonElement>('button[data-glow="true"],button[data-demo="true"]')
      .forEach((b) => b.click());
  }
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(
      () => {
        if (!document.hidden) watch ? showStep() : tick(1);
      },
      watch ? 1500 : 6000,
    );
    return () => clearInterval(id);
  }, [playing, watch]);
  useEffect(() => {
    if (watch && complete) play(false);
  }, [watch, complete]);

  return (
    <div className="quartet">
      <header className="q-heading">
        <div>
          <Link href="/compare" className="link">
            השוואת משאבות
          </Link>{" "}
          ·{" "}
          <a href="#devices" className="link">
            מעבר למכשירים
          </a>
          <h1>ארבע משאבות בתרגול אחד</h1>
          <p>
            נתונים בדויים בלבד. אין חיבור למשאבה או מתן אינסולין. משווים את התפעול בלבד. הגרפים אינם מדמים את האלגוריתמים של
            היצרנים.
          </p>
        </div>
        {professional && (
          <button className="btn btn-quiet" aria-pressed={staff} onClick={() => teach(!staff)}>
            הסברים לצוות {staff ? "✓" : ""}
          </button>
        )}
      </header>
      <section className="q-day">
        <div className="q-row">
          <h2>יום עם ארבע משאבות</h2>
          <select
            aria-label="בחירת סדר יום"
            value={plan}
            onChange={(e) => {
              choosePlan(e.target.value);
              if (station >= 0) visit((schedules[e.target.value] ?? custom)[0]!);
            }}
          >
            {[...Object.keys(schedules), "יום משלי"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          {station < 0 ? (
            <button className="btn btn-main" onClick={() => visit(sequence[0]!)}>
              התחלת היום
            </button>
          ) : (
            <>
              <button disabled={position <= 0} onClick={() => visit(sequence[position - 1]!)}>
                הקודם
              </button>
              <strong>
                {position + 1} / {sequence.length} · {stops[station]![2]}
              </strong>
              {position === sequence.length - 1 ? (
                <a className="link" href="#reflect">
                  סיכום היום
                </a>
              ) : (
                <button onClick={() => visit(sequence[position + 1]!)}>הבא</button>
              )}
            </>
          )}
        </div>
        {plan === "יום משלי" && (
          <div className="q-row">
            {stops.map(([t, , title], n) => (
              <label key={t}>
                <input
                  type="checkbox"
                  checked={custom.includes(n)}
                  disabled={custom.length === 1 && custom.includes(n)}
                  onChange={() => {
                    if (station >= 0) {
                      save({ ...saved, [id(station, mode)]: lanes });
                      setStation(-1);
                      play(false);
                    }
                    customize(custom.includes(n) ? custom.filter((v) => v !== n) : [...custom, n].sort((a, b) => a - b));
                  }}
                />{" "}
                {title}
              </label>
            ))}
          </div>
        )}
        <div className="q-stations">
          {sequence.map((n) => (
            <button key={n} aria-pressed={station === n} onClick={() => visit(n)}>
              <bdi>{timeLabel(stops[n]![0])}</bdi> {stops[n]![2]}{" "}
              {(station === n ? lanes : saved[id(n, mode)])?.every((x) => x.done) ? "✓" : ""}
            </button>
          ))}
        </div>
        <small>כל תחנה מתחילה בדוגמה נפרדת. אפשר לדלג ולחזור לתחנה באותו עמוד. הצפייה והתרגול נשמרים בנפרד.</small>
      </section>
      <section className="q-console">
        <div className="q-row">
          <label>
            תרחיש{" "}
            <select
              value={key}
              onChange={(e) => {
                if (station >= 0) save({ ...saved, [id(station, mode)]: lanes });
                setStation(-1);
                start(e.target.value as EventKey, mode, 780);
              }}
            >
              {Object.entries(events).map(([k, v]) => (
                <option value={k} key={k}>
                  {v[0]}
                </option>
              ))}
            </select>
          </label>
          <div className="q-switch">
            {(Object.keys(modes) as Mode[]).map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => {
                  if (m !== mode) {
                    if (station >= 0) visit(station, m);
                    else start(key, m);
                  }
                }}
              >
                {modes[m]}
              </button>
            ))}
          </div>
        </div>
        {key === "meal" && mode !== "explore" && (
          <div className="q-row">
            <select
              aria-label="ארוחה לתרגול"
              value={food}
              onChange={(e) => {
                const value = e.target.value;
                setFood(value);
                play(false);
                const grams = practiceMeals.find((m) => m.id === value)?.grams;
                set(
                  newRound(key, mode, stops[station]?.[0] ?? 780).map((l) => ({
                    ...l,
                    s: { ...l.s, mealTarget: grams?.toString() },
                  })),
                );
              }}
            >
              <option value="">ארוחה לדוגמה · 36 גרם</option>
              {practiceMeals.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} · {m.grams} גרם
                </option>
              ))}
            </select>
            <Link target="_blank" rel="noopener" href="/carbs" className="link">
              תרגול ספירת פחמימות בחלון חדש
            </Link>
          </div>
        )}
        <p>
          {mode === "explore"
            ? "נסו את הפקדים בכל דגם בקצב שלכם. השעון משותף לכולם."
            : events[key][1].replace("36", String(meal?.grams ?? 36))}{" "}
          <small>שינוי תרחיש או מצב מתחיל את התרגיל מחדש.</small>
        </p>
      </section>
      <div className="q-dock" id="devices">
        <div className="q-row q-clock">
          <time dir="ltr">{timeLabel(minute)}</time>
          <button
            disabled={watch && complete}
            onClick={() => {
              if (watch && !playing) document.getElementById("devices")?.scrollIntoView({ block: "start" });
              play(!playing);
            }}
          >
            {playing ? "השהיה" : watch ? "הפעלת הדגמה" : "הפעלת השעון"}
          </button>
          {watch ? (
            <button
              disabled={complete}
              onClick={() => {
                play(false);
                showStep();
              }}
            >
              הצעד הבא
            </button>
          ) : (
            [5, 30].map((n) => (
              <button key={n} dir="ltr" onClick={() => tick(n / 5)}>
                +{n} דק׳
              </button>
            ))
          )}
          <button onClick={() => start(key, mode)}>
            איפוס<span className="q-long"> התרגיל</span>
          </button>
        </div>
        <nav className="q-strip" aria-label="בחירת מכשיר להגדלה">
          <button aria-pressed={focus === -1} onClick={() => select(-1)}>
            <span className="q-long">כל הדגמים</span>
            <span className="q-short">הכול</span>
          </button>
          {PUMPS.map((p, i) => (
            <button key={p.id} aria-label={p.short} aria-pressed={focus === i} onClick={() => select(focus === i ? -1 : i)}>
              <bdi className="q-long">{p.short}</bdi>
              <bdi className="q-short">{["Omnipod", "t:slim", "Mobi", "780G"][i]}</bdi>{" "}
              {lanes[i]!.done && <span className="q-long">✓</span>}
            </button>
          ))}
        </nav>
      </div>
      <div className="q-overview" hidden={focus !== -1}>
        {PUMPS.map((p, i) => (
          <button key={p.id} onClick={() => select(i)}>
            <PumpPortrait pump={p} className="h-16 w-20" />
            <bdi>{p.short}</bdi>
            <small>{overview(lanes[i]!, i)}</small>
          </button>
        ))}
      </div>
      <div
        className="q-grid"
        data-focus={focus >= 0}
        ref={grid}
        onTouchStart={(e) => {
          swipe.current = e.touches[0]!.clientX;
        }}
        onTouchEnd={(e) => {
          const delta = e.changedTouches[0]!.clientX - swipe.current;
          if (focus >= 0 && Math.abs(delta) > 90 && !(e.target as HTMLElement).closest("button,svg,input,select"))
            select((focus + 4 + Math.sign(delta)) % 4);
        }}
      >
        {lanes.map((l, i) => {
          const p = PUMPS[i]!,
            s = l.s,
            sys = systems[p.id],
            scene = lesson(p, key);
          const target = cue(l, key),
            tip = watch || l.show,
            step = scene.steps[l.step];
          const showQuiz = !clockTasks.includes(key) && mode !== "explore";
          const off = focus >= 0 && i !== focus;
          return (
            <article key={p.id} data-card={p.id} data-off={off} data-done={l.done} className="q-card">
              <header>
                <h2>
                  <bdi>{p.short}</bdi>
                </h2>
                <small>
                  {controls[i]} · {status(s)}
                </small>
              </header>
              <div className="q-surface live-lab" data-watch={watch}>
                <div className="q-controls" inert={watch}>
                  <InstrumentView
                    state={s}
                    update={(next) => update(i, (old) => interact(old, next, key))}
                    hint={tip ? target : ""}
                  />
                  {key === "auto" && (
                    <button
                      className="btn btn-quiet"
                      disabled={s.signal !== "missing" || (mode !== "explore" && target !== "reconnect")}
                      data-demo={watch && target === "reconnect"}
                      onClick={() => update(i, (x) => interact(x, connection(x.s, "recovered"), key))}
                    >
                      חזרת נתוני החיישן
                    </button>
                  )}
                  {!s.phone && (
                    <button className="link" onClick={() => update(i, (x) => ({ ...x, s: { ...x.s, phone: true } }))}>
                      החזרת הטלפון
                    </button>
                  )}
                </div>
                {key === "alert" && (
                  <details>
                    <summary>יומן ההדגמה</summary>
                    {s.log.slice(0, 4).map((r, n) => (
                      <p key={n}>
                        {timeLabel(r.minute)} · {r.text}
                      </p>
                    ))}
                  </details>
                )}
              </div>
              <div className="q-response">
                {s.notice && <p role="status">{s.notice}</p>}
                {showQuiz && step && (
                  <>
                    <strong>{step.cue}</strong>
                    {(watch ? [true] : (i + l.step) % 2 ? [true, false] : [false, true]).map((ok) => (
                      <button
                        key={String(ok)}
                        tabIndex={watch ? -1 : 0}
                        data-demo={watch && ok}
                        onClick={() => update(i, (x) => answer(x, p, key, ok))}
                      >
                        {ok ? step.action : step.other}
                      </button>
                    ))}
                    {(l.error || tip) && <p>{step.hint}</p>}
                  </>
                )}
                {l.done ? (
                  <p role="status">
                    <strong>✓ {watch ? "סיום ההדגמה" : "התרגול הושלם"}</strong> · {scene.summary}
                  </p>
                ) : trying ? (
                  <div className="q-row">
                    <button onClick={() => update(i, (x) => ({ ...x, show: !x.show, hints: x.hints + Number(!x.show) }))}>
                      {l.show ? "הסתרת רמז" : "רמז"}
                    </button>
                    <small>רמזים · {l.hints}</small>
                  </div>
                ) : null}
                {!watch && (
                  <button className="link" onClick={() => update(i, () => fresh(key, mode, minute)[i]!)}>
                    התחלה מחדש בדגם הזה
                  </button>
                )}
                {staff && (
                  <div className="q-teach">
                    <bdi>{sys.edition}</bdi>
                    <p>
                      {key === "auto"
                        ? sys.lost
                        : key === "sport"
                          ? sys.activity
                          : key === "sleep"
                            ? sys.sleep
                            : sys.regular}
                    </p>
                    {key === "auto" && <p>{sys.recovery}</p>}
                    <a className="link" href={sys.source} rel="noreferrer" target="_blank">
                      מדריך היצרן
                    </a>{" "}
                    ·{" "}
                    <Link className="link" href={"/staff/knowledge/" + p.id}>
                      לשיעור לצוות
                    </Link>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <section className="q-reflection" id="reflect">
        {station >= 0 && (
          <div>
            <h2>סיכום היום · {modes[mode]}</h2>
            {sequence.map((n) => (
              <p key={n}>
                {stops[n]![2]} · {(station === n ? lanes : saved[id(n, mode)])?.filter((l) => l.done).length ?? 0} מתוך 4
                דגמים
              </p>
            ))}
          </div>
        )}
        <h2>מה היה לכם נוח?</h2>
        <p>אפשר לסמן התרשמות אישית מכל דגם. אין ציון כולל. נסו גם דגם אחר לפני שמחליטים.</p>
        <div className="q-row">
          {PUMPS.map((p, i) => (
            <label key={p.id}>
              <bdi>{p.short}</bdi>
              <small>
                {watch ? "צפייה" : lanes[i]!.done ? "הושלם" : "בתרגול"} · {lanes[i]!.hints} רמזים
              </small>
              <select value={ratings[key + p.id] ?? ""} onChange={(e) => rate({ ...ratings, [key + p.id]: e.target.value })}>
                <option value="">טרם החלטתי</option>
                <option>נוח לי</option>
                <option>צריך עוד תרגול</option>
                <option>קשה לי</option>
              </select>
            </label>
          ))}
        </div>
        <p>
          ההתרשמות נשמרת בלשונית הזו בלבד ותופיע בדף ההכנה לפגישה.{" "}
          <button className="link" onClick={() => rate({})}>
            מחיקת כל ההתרשמויות
          </button>
        </p>
        <Link href="/visit" className="btn btn-main">
          הכנה לפגישה
        </Link>
      </section>
    </div>
  );
}
