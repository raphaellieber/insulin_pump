"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { PumpMeters, TandemPlot, MobiIcon, PodReading } from "./pump-display";
import { ExerciseTimer, SleepSchedule } from "./pump-timers";
import {
  back,
  digit,
  go,
  gridLabels,
  inspectedReading,
  keyName,
  keys,
  miniItems,
  miniHold,
  miniPress,
  nextSpan,
  podExpiry,
  sample,
  setMode,
  validCarbs,
  type Instrument,
  type Key,
  type Screen,
} from "@/lib/instrument";

import { menuFor, openPanel, type Panel } from "@/lib/device-menu";
import type { DemoScreen } from "@/lib/demos";
import { pumpClock } from "@/lib/pump-preferences";
import { PumpKey } from "./pump-key";
import { durationLabel, rangeStats, trend, value } from "@/lib/simulation";

type Props = { state: Instrument; update: (next: Instrument) => void; hint?: string; lit?: boolean; onLight?: () => void };
type Tap = (name: string, label: ReactNode, action: () => void, cls?: string, title?: string) => ReactNode;
const graphEdge = (s: Instrument) => (s.id === "omnipod-5" || s.id === "minimed-780g" ? 191 : 218);
function Graph({ state: s }: { state: Instrument }) {
  if (s.id.startsWith("tandem") && (s.screen === "home" || s.screen === "lock")) return <TandemPlot s={s} />;
  const stop = s.signal === "missing",
    mini = s.id === "minimed-780g",
    pod = s.id === "omnipod-5",
    dark = mini || s.id === "tandem-tslim";
  const series = s.readings.slice(-s.span * 12 - 1);
  const edge = graphEdge(s);
  const current = value(s);
  const x = (i: number) => 2 + ((edge - 2) * i) / (series.length - 1);
  const y = (v: number) => 89 - ((Math.max(40, Math.min(400, v)) - 40) * 71) / 360;
  const ink = mini ? "#30e2e6" : pod ? "#17161c" : dark ? "white" : "#34445a";
  const divisions = mini && s.span > 3 ? 6 : 3;
  const ranges: [number, number][][] = [[]];
  series.forEach((v, i) => {
    if (
      v === null ||
      (stop && !s.live && i >= series.length * 0.6) ||
      (!s.live && s.signal === "recovered" && i > series.length * 0.6 && i < series.length * 0.85)
    ) {
      if (ranges.at(-1)!.length) ranges.push([]);
    } else ranges.at(-1)!.push([x(i), y(v)]);
  });
  return (
    <svg className="trace" viewBox={pod ? "0 10 220 106" : "0 0 220 102"} preserveAspectRatio="none" aria-hidden="true">
      <rect width="220" height="116" fill={dark ? "#040505" : pod ? "#fff" : "#f4f7fc"} />
      <rect y={y(180)} width={edge} height={y(70) - y(180)} fill={dark ? "#173511" : pod ? "#eceaf3" : "#dff2e2"} />
      {mini || pod ? (
        <g fill={pod ? "#484453" : "#cbcbcb"} fontSize="10">
          {mini &&
            Array.from(
              { length: s.span },
              (_, i) =>
                i % 2 === 0 && <rect key={i} x={(i * edge) / s.span} width={edge / s.span} y="16" height="74" fill="#ffffff19" />,
            )}
          {[400, 300, 200, 100, 40].map((n) => (
            <text key={n} x="196" y={y(n) + 3}>
              {n}
            </text>
          ))}
          {pod ? (
            <>
              <path d={`M0 ${y(180)}H191`} stroke="#dc9807" />
              <path d={`M0 ${y(70)}H191`} stroke="#dc3135" />
              <path d="M0 90H193V16" fill="none" stroke="#777" />
            </>
          ) : (
            <path d={`M194 16v74M194 ${y(180)}l-4 -3v6zM194 ${y(70)}l-4 -3v6z`} stroke="#aaa" />
          )}
        </g>
      ) : (
        <path
          d={`M0 ${y(180)}H220M0 ${y(70)}H220`}
          stroke={dark ? "#829a74" : "#7e9982"}
          strokeDasharray="2 3"
          strokeWidth=".7"
        />
      )}
      {Array.from({ length: divisions }, (_, i) => {
        const t = s.minute - ((divisions - 1 - i) * s.span * 60) / divisions;
        return (
          <text
            key={i}
            x={(edge * (i + 1)) / divisions}
            y={pod ? 113 : 11}
            fontSize="10"
            textAnchor="end"
            fill={dark ? "#ddd" : "#42516a"}
          >
            {pumpClock(s, t).split(" ")[0]}
          </text>
        );
      })}
      {ranges.map(
        (r, i) =>
          r.length > 0 && (
            <g key={i} fill={ink} data-series>
              {!pod && (
                <polyline
                  points={r.map((x) => x.join(",")).join(" ")}
                  stroke={ink}
                  strokeWidth={mini ? 1.5 : 1}
                  fill="none"
                  opacity={mini ? 1 : 0.58}
                />
              )}
              {!mini && r.map(([x, y]) => <circle key={x} cx={x} cy={y} r={s.span > 6 ? 0.85 : dark ? 1.6 : 1.9} />)}
            </g>
          ),
      )}
      {s.mealTimes.map((minute, i) => {
        const position = series.length - 1 - (s.minute - minute) / 5;
        return position < 0 ? null : (
          <path
            key={i}
            data-event="meal"
            transform={`translate(${x(position)} 96)`}
            d="M0 -5L4 0L0 5L-4 0Z"
            fill={dark ? "#ffca54" : "#894e12"}
          >
            <title>ארוחה · {pumpClock(s, minute)}</title>
          </path>
        );
      })}
      {s.offset > 0 && (
        <path d={"M" + x(series.length - 1 - s.offset) + " 15v85"} stroke={mini ? "#fff" : "#f6a420"} strokeWidth="1.5" />
      )}
      {current !== null && <circle cx={edge} cy={y(current)} r="2" fill={mini || pod ? ink : "#43b569"} className="live-dot" />}
      {stop && (
        <text x="178" y="49" fontSize="19" textAnchor="middle" fill={dark ? "#ffca54" : "#884400"}>
          ···
        </text>
      )}
    </svg>
  );
}
function Battery({ s }: { s: Instrument }) {
  return (
    <span className="battery-icon" role="img" aria-label={"סוללה " + s.battery + "%"}>
      <i style={{ width: s.battery + "%" }} />
    </span>
  );
}
const menuIcons = [
  "M3 4h18M3 20h18M3 12h5l2-4 4 8 2-4h5",
  "M12 2l9 3v6c0 5-5 9-9 11-4-2-9-6-9-11V5Z",
  "M2 9h5l6-5v16l-6-5H2zM16 8q4 4 0 8M19 5q6 7 0 14",
  "M3 21V9h7v12ZM5 9V5h3v4M10 13q12 0 9-8M17 5h4v3h-4z",
  "M9 3h6v4l3 4v10H6V11l3-4ZM9 7h6M8 12h8",
  "M12 2Q3 13 5 17a8 8 0 0014 0Q21 13 12 2Z",
  "M4 4h16v16H4ZM7 11l4 4 7-8",
  "M3 6Q12 -1 21 6M6 9Q12 4 18 9M9 12Q12 9 15 12M12 14v4M5 18h14v4H5Z",
  "M10 3h4l1 3 3-1 2 3-2 3 3 1-1 4-3 1v3l-4 1-2-3-3 2-3-3 1-3-3-1 1-4 3-1V5ZM15 12a3 3 0 11-6 0 3 3 0 016 0",
];
function MiniScreen({ state: s }: { state: Instrument }) {
  const { screen, cursor } = s,
    rows = miniItems(s);
  const missing = s.signal === "missing";
  if (screen === "asleep") return <span className="sr-only">מסך כבוי</span>;
  if (screen === "panel") {
    const panel = menuFor(s);
    if (s.panel === "testPattern") return <div className="mini-test">Select · OK</div>;
    if (s.panel === "duration") {
      return (
        <div className="mini-page">
          <b>Duration</b>
          <span data-selected>▲　{durationLabel((cursor + 1) * 30)}　▼</span>
          <small>30 min – 24 hr</small>
        </div>
      );
    }
    if (s.panel === "summary") {
      const stats = rangeStats(s, 24);
      const above = parseInt(stats.above);
      const end = 100 - parseInt(stats.below);
      return (
        <div className="mini-range" data-page={cursor}>
          <header>
            Time in Range <time>{pumpClock(s)}</time>
          </header>
          <small>Last 24 hours</small>
          {cursor === 0 ? (
            <div
              className="range-ring"
              style={{
                background: stats.count
                  ? `conic-gradient(#ffb000 ${above}%, #24ed21 ${above}% ${end}%, #fa1846 ${end}%)`
                  : "#555",
              }}
            >
              <strong>{stats.within}</strong>
            </div>
          ) : (
            <div className="range-details">
              <div>
                Above <small>(&gt;180)</small> <b>{stats.above}</b>
              </div>
              <div>
                In range <small>(70–180)</small> <b>{stats.within}</b>
              </div>
              <div>
                Below <small>(&lt;70)</small> <b>{stats.below}</b>
              </div>
              <div>
                SmartGuard <b>—</b>
              </div>
            </div>
          )}
          <i aria-hidden="true" />
        </div>
      );
    }
    const visibleRows = s.panel === "graphs" ? 4 : 3;
    const start = Math.max(0, cursor - visibleRows + 1);
    return (
      <div className="mini-page mini-list" dir={s.panel === "demo" ? "rtl" : undefined}>
        <b>
          {panel.title}{" "}
          <small>
            {s.panel === "demo" ? null : s.panel === "status" || s.panel === "graphs" ? pumpClock(s) : (cursor + 1) + "/" + panel.rows.length}
          </small>
        </b>
        {panel.rows.slice(start, start + visibleRows).map((item, i) => (
          <span key={item.key} data-selected={start + i === cursor} dir={s.panel === "demo" ? "rtl" : "auto"}>
            {item.label}
            {s.panel === "status" && item.key === "pumpInfo" && (
              <small className="mini-levels">{s.supply}% <Battery s={s} /></small>
            )}
            {s.panel === "status" && item.key === "sensor" && (
              <small className="mini-levels">{missing ? "—" : value(s)} mg/dL</small>
            )}
          </span>
        ))}
      </div>
    );
  }
  if (screen === "menu")
    return (
      <div className="mini-menu">
        <b>{s.demo?.title ?? gridLabels[cursor]}</b>
        {gridLabels.map((label, i) => (
          <span key={label} data-selected={cursor === i}>
            <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">
              <path
                d={menuIcons[i]}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </span>
        ))}
      </div>
    );
  if (screen === "graph")
    return (
      <div className="mini-graph">
        <small data-history={s.offset > 0}>
          <span>{s.mealTimes.includes(s.minute - s.offset * 5) ? "Carbs" : s.span + " hr"}</span>
          {pumpClock(s, s.minute - s.offset * 5)} · {inspectedReading(s) ?? "—"} mg/dL
        </small>
        <Graph state={s} />
      </div>
    );
  if (screen === "home")
    return (
      <div className="mini-home">
        <div className="mini-top">
          <Battery s={s} />
          <i className="mini-reservoir" style={{ backgroundSize: "100% " + s.supply + "%" }} />
          <i className="mini-signal" data-missing={missing} />
          {!!s.unread && <span>! {s.unread}</span>}
          <time>{pumpClock(s)}</time>
        </div>
        <div className="shield" data-manual={s.manual || s.suspended}>
          <strong>
            {value(s) ?? "—"}
            <small>{s.live && trend(s)}</small>
          </strong>
          <small>mg/dL</small>
        </div>
        <div className="mini-footer">
          <i aria-hidden="true" />{" "}
          <span>
            {s.suspended ? (
              "Suspended"
            ) : s.manual ? (
              "Manual"
            ) : missing ? (
              "Check SmartGuard"
            ) : (
              <>
                — U<br />
                {s.demo ? "אינסולין פעיל" : "Act. Insulin"}
              </>
            )}
          </span>
        </div>
        {s.mode === "exercise" && (
          <div className="temp-banner" dir={s.demo ? "rtl" : undefined}>
            {s.demo ? "יעד זמני" : "Temp Target"}　{durationLabel(s.live ? s.until - s.minute : 60)} {s.demo ? "ש׳" : "hr"}
          </div>
        )}
      </div>
    );
  const headings: Partial<Record<Screen, string>> = {
    insulin: "Insulin",
    guard: "SmartGuard",
    exercise: "Temp Target",
    bolus: "Bolus",
    carbs: "Carbs",
    review: "Review · Demo",
    done: "Demo complete",
    status: "Status",
    basal: "Basal",
  };
  return (
    <div className="mini-page" data-view={screen}>
      <b>{headings[screen] || gridLabels[cursor]}</b>
      {rows.map((row, i) => (
        <span key={row} data-selected={cursor === i}>
          {screen === "exercise" && s.live && s.mode !== "exercise"
            ? i === 1
              ? "Duration　　 " + durationLabel(s.duration) + " hr"
              : "Start"
            : row}
        </span>
      ))}
      {screen === "carbs" && (
        <>
          <span data-selected>▲　{s.digits || 0} g　▼</span>
          <small>{s.live ? "Demo · grams" : "Demo · " + sample + " g"}</small>
        </>
      )}
      {screen === "review" && (
        <>
          <span>Carbs　{s.digits} g</span>
          <span data-selected>{s.mealPulse ? "Demo + "+s.mealPulse+" U" : "Finish demo"}</span>
        </>
      )}
      {screen === "done" && <small>No real insulin</small>}
      {screen === "status" && (
        <small>
          SmartGuard · {s.suspended ? "Paused" : s.manual ? "Off" : missing ? "Check" : "On"}
          <br />
          Battery · {s.battery}%
        </small>
      )}
      {(screen === "more" || screen === "basal") && (
        <small dir="rtl">
          זמין בסימולטור החופשי
          <br />
          לחצו חזרה
        </small>
      )}
    </div>
  );
}
function Mini({ state: s, update, hint }: Props) {
  const repeat = useRef<ReturnType<typeof setInterval> | null>(null);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  const latest = useRef({ s, update });
  useEffect(() => {
    latest.current = { s, update };
  });
  function stop() {
    if (repeat.current !== null) clearInterval(repeat.current);
    repeat.current = null;
    if (hold.current !== null) clearTimeout(hold.current);
    hold.current = null;
  }
  useEffect(() => stop, []);
  const mapping: Record<string, Key> = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowRight: "right",
    ArrowLeft: "left",
    Escape: "back",
    g: "graph",
  };
  return (
    <div
      className="hardware mini-body"
      role="group"
      aria-label="כפתורי המשאבה"
      onKeyDown={(e) => {
        if (s.live && e.shiftKey && (e.key==="G" || e.key==="Escape")) {
          e.preventDefault();
          if (!e.repeat) update(s.screen==="asleep" ? miniPress(s,"graph") : miniHold(s,e.key==="G" ? "graph" : "back"));
          return;
        }
        const key = mapping[e.key];
        if (key) {
          e.preventDefault();
          update(miniPress(s, key));
        }
      }}
    >
      {s.live && <div className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:z-50 focus-within:bg-white">
        <button type="button" aria-keyshortcuts="Shift+G" onClick={()=>update(s.screen==="asleep" ? miniPress(s,"graph") : miniHold(s,"graph"))}>
          {s.screen==="asleep" ? "הפעלת מסך המשאבה" : "כיבוי מסך המשאבה"}
        </button>
        <button type="button" aria-keyshortcuts="Shift+Escape" onClick={()=>update(miniHold(s,"back"))}>חזרה למסך הבית של המשאבה</button>
      </div>}
      <div className="mini-neck" />
      {s.unread > 0 && <i className="mini-light" aria-hidden="true" />}
      <div
        className="mini-glass"
        data-panel={s.screen === "panel" ? s.panel : undefined}
        data-screen={s.screen}
        style={{ filter: "brightness(" + s.prefs.brightness + "%)" }}
        aria-live={s.live ? "off" : "polite"}
      >
        <MiniScreen state={s} />
      </div>
      <div className="mini-pad">
        {keys.map((k) => (
          <button
            type="button"
            key={k}
            aria-label={keyName[k]}
            title={keyName[k]}
            className={"key key-" + k}
            data-control={k}
            data-glow={hint === k}
            onPointerDown={(e) => {
              held.current = false;
              if (!s.live || s.screen === "asleep" || k === "select") return;
              e.currentTarget.setPointerCapture(e.pointerId);
              stop();
              if (k === "graph" || k === "back") {
                hold.current = setTimeout(
                  () => {
                    held.current = true;
                    latest.current.update(miniHold(latest.current.s, k));
                  },
                  k === "graph" ? 2000 : 850,
                );
                return;
              }
              let steps = 0;
              repeat.current = setInterval(() => {
                if (++steps < 4) return;
                held.current = true;
                const { s: state, update: apply } = latest.current;
                apply(miniPress(state, k));
              }, 120);
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => {
              if (!held.current || e.detail === 0) update(miniPress(s, k));
              held.current = false;
            }}
          >
            {k === "graph" ? (
              <svg width="23" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1l5 5-5 5-5-5ZM6 7l5 5-5 5-5-5ZM18 7l5 5-5 5-5-5ZM12 13l5 5-5 5-5-5Z" fill="currentColor" />
              </svg>
            ) : k === "select" ? null : k === "back" ? (
              <svg width="20" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M11 3 2 12l9 9v-5c6-1 9 1 11 5 0-9-3-13-11-13Z" />
              </svg>
            ) : (
              <svg width="15" viewBox="0 0 16 16" aria-hidden="true">
                <path stroke="currentColor" strokeWidth="1.6" fill="none" d="M2 11 8 5l6 6" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
const tabPaths: Record<string, string> = {
  home: "M3 20V4M3 20H22M6 14L11 8L15 12L21 5",
  bolus: "M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM8.5 15q0 3 3 3",
  activity: "M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1",
  notifications: "M4 17q2-2 2-7a6 6 0 1 1 12 0q0 5 2 7ZM10 20q2 3 4 0M12 2v2",
  status: "M3 7h3m6 0h9M3 17h9m6 0h3M6 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M12 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
};
function PodInfo({ state: s, details = false }: { state: Instrument; details?: boolean }) {
  const { minutes, expiry, days, banner } = podExpiry(s);
  const day = days === 0 ? "היום" : days === 1 ? "מחר" : "בעוד " + days + " ימים";
  return (
    <div className="pod-expiry" dir="rtl">
      {banner && !details && (
        <b data-expiry={banner}>
          {banner === "expired" ? "תוקף ה־Pod פג" : banner === "change" ? "החלפת Pod" : "החלפת Pod בקרוב"}
        </b>
      )}
      <span>
        יתרה ב־Pod · <bdi>{s.supply}%</bdi>
      </span>
      {minutes > 0 ? (
        <span>
          התוקף יפוג {day} ב־<bdi>{pumpClock(s, expiry)}</bdi>
        </span>
      ) : (
        <span>
          התוקף פג ב־<bdi>{pumpClock(s, expiry)}</bdi>
        </span>
      )}
      {details ? (
        <span>
          תזכורת <bdi>{durationLabel(s.prefs.podExpiry * 60)}</bdi> שעות לפני הפקיעה
        </span>
      ) : (
        minutes > 0 && <strong dir="ltr">{durationLabel(minutes)}</strong>
      )}
    </div>
  );
}
function Touch({ state: s, update, hint }: Props) {
  const slim = s.id === "tandem-tslim",
    pod = s.id === "omnipod-5",
    mobi = !slim && !pod;
  const screen = s.screen,
    missing = s.signal === "missing",
    reading = missing ? "—" : value(s) + " " + trend(s);
  const mode = s.suspended
    ? pod
      ? "מושהה"
      : "Stopped"
    : s.manual
      ? pod
        ? "ידני"
        : "Manual"
      : s.lost >= 20
        ? pod
          ? "אוטומטי מוגבל"
          : "Profile"
        : s.mode === "exercise"
          ? pod
            ? "פעילות"
            : "Exercise"
          : s.mode === "sleep"
            ? "Sleep"
            : pod
              ? "אוטומטי"
              : "Control-IQ+";
  const mobiActivity = !s.manual && !s.suspended && s.mode !== "regular";
  const panel = (name: Panel) => () => update(openPanel(s, name));
  const rootTab = (name: Panel) => () => update(openPanel(go(s, "home"), name));
  const nav = (screen: Screen) => () => {
    if (s.live) {
      if (screen === "menu") return panel("options")();
      if (screen === "activity" && mobi) return rootTab("actions")();
      if (screen === "notifications") return rootTab("alerts")();
      if (screen === "status") return rootTab("settings")();
      if (screen === "bolus" && s.suspended) return update({ ...s, notice: "יש לחדש את ההדגמה לפני פתיחת המחשבון." });
    }
    update(go(mobi && screen === "bolus" ? go(s, "home") : s, screen));
  };
  const alertSwipe = useRef<number | null>(null);
  const edgeStart = useRef<number | null>(null);
  const tabStart = useRef<number | null>(null);
  const dragStart = useRef<number | null>(null);
  const didDrag = useRef(false);
  const inactiveTaps = useRef(0);
  const tap: Tap = (name, label, act, cls = "", title) => (
    <button
      key={name}
      type="button"
      data-control={name}
      disabled={mobi && name === "review" && !validCarbs(s)}
      className={cls}
      aria-label={title}
      data-glow={name === hint}
      onPointerDown={
        name === "graph" && screen === "graph" && s.live
          ? (e) => {
              dragStart.current = e.clientX;
              didDrag.current = false;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          : undefined
      }
      onPointerMove={
        name === "graph" && screen === "graph" && s.live
          ? (e) => {
              if (dragStart.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              if (!didDrag.current && Math.abs(e.clientX - dragStart.current) < 4) return;
              didDrag.current = true;
              const box = (e.currentTarget.querySelector(".trace") ?? e.currentTarget).getBoundingClientRect();
              const position = ((e.clientX - box.left) * 220) / box.width;
              const x = Math.max(0, Math.min(1, (position - 2) / (graphEdge(s) - 2)));
              update({ ...s, offset: Math.round((1 - x) * s.span * 12) });
            }
          : undefined
      }
      onLostPointerCapture={() => {
        dragStart.current = null;
      }}
      onClick={(e) => {
        if (name === "graph" && screen === "graph" && e.detail && didDrag.current) {
          didDrag.current = false;
          return;
        }
        act();
      }}
    >
      {mobi && (screen === "home" || screen === "panel") && tabPaths[name] && (
        <svg
          aria-hidden="true"
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={tabPaths[name]} />
        </svg>
      )}
      {label}
    </button>
  );
  const cancel = tap(
    "back",
    pod ? "חזרה" : slim || screen === "panel" ? "←" : "Cancel",
    () => update(back(s)),
    "cancel",
    mobi && screen !== "panel" ? "Cancel · חזרה" : "חזרה",
  );
  const graph = tap(
    "graph",
    <>
      <Graph state={s} />
      <bdi className="sr-only">גרף החיישן {screen !== "graph" && s.span + " hr · " + pumpClock(s)}</bdi>
      {screen === "graph" && !pod && (
        <span>
          {s.span} hr　·　{pumpClock(s)}
        </span>
      )}
    </>,
    screen === "graph" ? () => update({ ...s, offset: 0, span: nextSpan(s.span, pod) }) : nav("graph"),
    "graph-btn",
  );
  const home = tap("home", pod ? "בית" : "Dashboard", nav("home"));
  const bolus = tap(
    "bolus",
    pod ? (
      <>
        <span className="pod-bolus">
          <svg viewBox="0 0 20 24" width="18" aria-hidden="true">
            <path d="M6 2h8M8 3v3l-4 4v11h12V10l-4-4V3" fill="none" stroke="white" strokeWidth="1.8" />
          </svg>
        </span>
        <span className="sr-only">בולוס</span>
      </>
    ) : slim ? (
      <>
        <svg width="14" viewBox="0 0 16 24" aria-hidden="true">
          <path d="M8 0Q6 5 2 11a7 7 0 1 0 12 0Q9 4 8 0" fill="#159bde" />
          <path d="M4 14q-1 5 5 6" fill="none" stroke="white" />
        </svg>{" "}
        BOLUS
      </>
    ) : (
      "Bolus"
    ),
    nav("bolus"),
    "calc",
    pod ? "בולוס" : "Bolus",
  );
  const meters = <PumpMeters s={s} />;
  const bar = slim ? (
    <div className="instrument-bar slim-band">
      {s.live && screen !== "lock"
        ? tap(
            "status",
            <>
              {meters}
              <span className="sr-only">Current Status</span>
            </>,
            panel("status"),
            "slim-meter",
          )
        : meters}
    </div>
  ) : (
    <div className="instrument-bar">
      {pod ? (
        <>
          <span>
            {s.battery}% <Battery s={s} /> ᛒ
          </span>
          <time>{pumpClock(s)}</time>
        </>
      ) : (
        <>
          <time>{pumpClock(s)}</time>
          <span>
            ▂▄▆　
            <Battery s={s} />
          </span>
        </>
      )}
    </div>
  );
  const options = (k: "exercise" | "sleep") =>
    tap(
      k,
      <>
        {k === "exercise" ? (pod ? "פעילות" : "Exercise") : "Sleep"}
        <span>{s.mode === k ? "On" : "›"}</span>
      </>,
      nav(k),
      "row",
    );
  const next = tap(
    "review",
    pod ? "אישור" : slim ? "✓" : "Next",
    () => (validCarbs(s) ? update(go(s, "review")) : update({ ...s, notice: "בחרו תחילה בפחמימות של ארוחת הדוגמה." })),
    "forward",
    pod ? "אישור · סקירת הארוחה" : mobi ? "Next · סקירת הארוחה" : "סקירת הארוחה",
  );
  const dose = screen === "bolus";
  const glucose = s.glucose ?? value(s);
  const glucoseControl = pod ? (
    <>
      <b>סוכר</b>
      <bdi>{glucose === null ? "—" : glucose + " mg/dL"}</bdi>
    </>
  ) : (
    <>
      {mobi ? "Glucose" : "GLUCOSE"}
      <strong>{glucose ?? "—"}</strong>
      <small>mg/dL</small>
    </>
  );
  const glucoseField = s.live ? (
    tap("glucose", glucoseControl, panel("glucose"), pod ? "row" : "")
  ) : (
    <span>{glucoseControl}</span>
  );
  const still = () => {};
  const demoScreen = (screen: DemoScreen) => (
    <>
      <div className="controls">
        {cancel}
        <b>{screen.title}</b>
        {screen.ok && tap("ok", screen.ok, still, "forward")}
      </div>
      {screen.pad ? (
        <>
          <strong className="demo-value" dir="ltr">{screen.pad}</strong>
          <div className="numpad">
            {[..."1234567890", "⌫"].map((n) => tap("pad-" + n, n, still))}
          </div>
        </>
      ) : (
        <div className="device-list" dir={pod ? "rtl" : "ltr"}>
          {menuFor(s).rows.map(({ key, label, checked, run }) =>
            !run ? (
              <div key={key} dir="auto">{label}</div>
            ) : (
              tap(
                key,
                <>
                  <span className="demo-label" dir={pod ? "rtl" : "ltr"}>{label}</span>
                  {checked === undefined ? <span>{pod ? "‹" : "›"}</span> : <span className="device-switch" dir="ltr" data-on={checked} />}
                </>,
                still,
                "row",
              )
            ),
          )}
        </div>
      )}
      {screen.primary && tap("primary", screen.primary, still, "primary")}
    </>
  );
  const content = () => {
    if (slim && screen === "asleep") return <span className="sr-only">מסך כבוי</span>;
    if (mobi && !s.phone)
      return (
        <div className="phone-off" dir="rtl">
          האייפון לא זמין
        </div>
      );
    if (screen === "panel") {
      if (s.panel === "schedule") return <SleepSchedule state={s} update={update} />;
      if (s.panel === "duration" && slim) return <ExerciseTimer state={s} update={update} />;
      if (s.panel === "demo" && s.demo) return demoScreen(s.demo);
      const menu = menuFor(s);
      const editing = s.panel === "choice";
      const list = editing ? menu.rows.slice(0, -1) : menu.rows;
      const pages = slim && list.length > 4;
      const first = pages ? Math.min(s.cursor, Math.floor((list.length - 1) / 4) * 4) : 0;
      return (
        <>
          <div className="controls">
            {cancel}
            <b>{mobi && s.panel === "alerts" ? "Notifications" : menu.title}</b>
            {editing &&
              tap("save", pod ? "שמירה" : slim ? "✓" : "Save", () => update(menu.rows.at(-1)!.run!()), "forward", "שמירה")}
            {pages &&
              (["up", "down"] as const).map((direction) => {
                const up = direction === "up",
                  last = first + 4 >= list.length;
                return (
                  <button
                    key={direction}
                    type="button"
                    className={"page-arrow page-" + direction}
                    data-glow={hint === "page-" + direction}
                    data-control={up === last ? "page" : up ? "previous" : "next"}
                    disabled={up ? first === 0 : last}
                    aria-label={up ? "העמוד הקודם" : "העמוד הבא"}
                    onClick={() => update({ ...s, cursor: first + (up ? -4 : 4) })}
                  >
                    {up ? "▲" : "▼"}
                  </button>
                );
              })}
          </div>
          <div key={s.panel + first} className="device-list" dir={pod ? "rtl" : "ltr"}>
            {pod && s.panel === "load" && <PodInfo state={s} details />}
            {editing && pod && s.editor?.key === "brightness" ? (
              <label className="pod-dimmer">
                בהירות {s.editor.selected}%
                <input
                  aria-label="בהירות"
                  dir="rtl"
                  type="range"
                  value={s.editor.selected}
                  min={60}
                  max={100}
                  step={10}
                  onChange={(e) => update({ ...s, editor: { ...s.editor!, selected: Number(e.target.value) } })}
                />
              </label>
            ) : (
              list.slice(first, pages ? first + 4 : undefined).map(({ key, label, run, checked }) =>
                mobi && s.panel === "alerts" && key.startsWith("item-") && run ? (
                  <div
                    className="mobi-notice"
                    key={key + label}
                    onPointerDown={(e) => {
                      alertSwipe.current = e.clientX;
                    }}
                    onPointerCancel={() => {
                      alertSwipe.current = null;
                    }}
                    onPointerUp={(e) => {
                      const start = alertSwipe.current;
                      if (start !== null && Math.abs(e.clientX - start) > 24)
                        e.currentTarget.dataset.reveal = String(e.clientX < start);
                      alertSwipe.current = null;
                    }}
                  >
                    <span dir="auto">{label}</span>
                    <button className="dismiss" data-control={key} onClick={() => update(run())}>
                      Dismiss
                    </button>
                  </div>
                ) : run && checked !== undefined ? (
                  <button
                    type="button"
                    className="row"
                    key={key}
                    data-control={key}
                    role="switch"
                    data-glow={key === hint}
                    aria-checked={checked}
                    onClick={() => update(run())}
                  >
                    {mobi && <MobiIcon name={key} />}
                    {label}
                    <span className="device-switch" data-on={checked} />
                  </button>
                ) : run ? (
                  tap(
                    key,
                    <>
                      {mobi && <MobiIcon name={key} />}
                      {label}
                      {!slim && !editing && <span>{pod ? "‹" : "›"}</span>}
                    </>,
                    () => update(run()),
                    "row",
                  )
                ) : (
                  <div key={key} dir="auto">
                    {label}
                  </div>
                ),
              )
            )}
          </div>
        </>
      );
    }
    if (slim && (screen === "home" || screen === "lock")) {
      const locked = screen === "lock";
      const spanLabel = (
        <>
          {s.span} <small>HRS</small>
        </>
      );
      return (
        <>
          <div className="slim-main">
            {locked ? (
              <div className="graph-btn">
                <Graph state={s} />
              </div>
            ) : (
              graph
            )}
            <strong>
              <b>{value(s) ?? "—"}</b>
              <small>mg/dL</small>
              <span>{trend(s)}</span>
              {!locked && s.live ? (
                tap(
                  "span",
                  spanLabel,
                  () => update({ ...s, offset: 0, span: nextSpan(s.span) }),
                  "span-cycle",
                  "שינוי טווח הגרף · " + s.span + " hr",
                )
              ) : (
                <small>{s.span} HRS</small>
              )}
            </strong>
          </div>
          <div className="slim-info">
            <span>INSULIN ON BOARD</span>
            <b>— U</b>
            <span>{mode}</span>
          </div>
          {locked ? (
            <div className="unlock">
              {[1, 2, 3].map((n) =>
                tap(
                  String(n),
                  n,
                  () => {
                    if (n !== s.unlock + 1) update({ ...s, unlock: 0, notice: "נסו שוב לפי הסדר." });
                    else update(n === 3 ? go(s, "home") : { ...s, unlock: n, notice: "" });
                  },
                  s.unlock >= n ? "touched" : "",
                ),
              )}
            </div>
          ) : (
            <div className="slim-actions">
              {tap("menu", "⚙ OPTIONS", nav("menu"))}
              {bolus}
            </div>
          )}
        </>
      );
    }
    if (pod && ["home", "pod", "basal"].includes(screen))
      return (
        <>
          <div className="pod-top">
            {tap("menu", "☰", nav("menu"), "", "תפריט")}
            <b>
              {missing && !s.live ? "אוטומטי · מוגבל" : mode} <i />
            </b>
            {s.live
              ? tap(
                  "alerts",
                  <>
                    <MobiIcon name="sound" />
                    {s.unread || ""}
                  </>,
                  panel("alerts"),
                  "",
                  "התראות",
                )
              : "◉"}
          </div>
          <div className="pod-tabs" dir="rtl">
            {tap("home", "לוח מחוונים", nav("home"), screen === "home" ? "current" : "")}
            {tap(
              "basal",
              s.mode === "exercise" ? "פעילות" : "אינסולין",
              nav("basal"),
              (screen === "basal" ? "current " : "") + (s.mode === "exercise" ? "pod-active" : ""),
            )}
            {tap(
              "pod",
              <>
                <span>
                  מידע אודות
                  <br />
                  ה־<bdi>Pod</bdi>
                </span>
              </>,
              nav("pod"),
              screen === "pod" ? "current" : "",
            )}
          </div>
          <div
            className="pod-box"
            dir="rtl"
            data-tab={screen}
            key={screen}
            onPointerDown={(e) => {
              tabStart.current = e.clientX;
            }}
            onPointerCancel={() => {
              tabStart.current = null;
            }}
            onPointerUp={(e) => {
              const start = tabStart.current;
              tabStart.current = null;
              if (start === null || Math.abs(e.clientX - start) < 36) return;
              const tabs = ["home", "basal", "pod"] as const;
              const current = tabs.findIndex((t) => t === screen);
              const next = tabs[current + (e.clientX > start ? 1 : -1)];
              if (next) nav(next)();
            }}
          >
            {screen === "home" ? (
              <PodReading s={s} />
            ) : screen === "pod" ? (
              <>
                <PodInfo state={s} />
                {s.live && tap("load", "הצגת פרטי ה־Pod", panel("load"))}
              </>
            ) : s.live && s.mode === "exercise" ? (
              <>
                <b>פעילות · נותרו {durationLabel(s.until - s.minute)}</b>
                {tap("stop-activity", "סיום פעילות", nav("exercise"))}
              </>
            ) : (
              <>
                <b>{mode}</b>
                <i className="pod-orbit" />
                {s.live ? tap("history", "אירועים אחרונים", panel("history")) : <small>אירועים אחרונים</small>}
              </>
            )}
          </div>
          <div className="pod-recent">
            {tap(
              "graph",
              <>
                <svg width="29" viewBox="0 0 40 24" aria-hidden="true">
                  <path d="M2 1v20h36M7 16l8-10 7 5 9-8" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
                <span>תרשים חיישן</span>
              </>,
              nav("graph"),
            )}
            {s.live ? (
              tap(
                "last",
                <span>
                  ארוחה אחרונה
                  <br />
                  {s.lastMeal === null ? "—" : pumpClock(s, s.lastMeal)}
                </span>,
                panel("log"),
              )
            ) : (
              <span>
                בולוס אחרון
                <br />—
              </span>
            )}
          </div>
          {bolus}
        </>
      );
    if (screen === "home")
      return (
        <>
          <div className="mobi-dashboard">
            <div className="mobi-band">
              <PumpMeters s={s} />
            </div>
            <div className="mobi-value">
              <strong>
                {reading}
                <small>mg/dL</small>
              </strong>
              <span>
                Insulin On Board
                <br />— U
              </span>
            </div>
            <div className="activity-band">
              ◈　{s.manual || s.suspended || s.lost >= 20 ? mode : missing ? "CGM unavailable" : "Control-IQ+: ON"}
              {mobiActivity && (
                <span>
                  <MobiIcon name={s.mode} />
                  {s.mode === "exercise" ? "Exercise" : "Sleep"}
                </span>
              )}
            </div>
            {graph}
            {s.live &&
              tap(
                "summary",
                <>
                  <span>
                    Time in Range<small>Past 24 hr (70–180 mg/dL)</small>
                  </span>
                  <b>{rangeStats(s, 24).within}</b>
                </>,
                panel("summary"),
                "tir-tile",
              )}
            <div className="mobi-status">
              {s.live ? tap("pump-status", <b>Current Status　›</b>, panel("status")) : <b>Current Status</b>}
              {s.live &&
                tap(
                  "last",
                  <>
                    Last meal · Demo <b>{s.lastMeal === null ? "—" : pumpClock(s, s.lastMeal)}　›</b>
                  </>,
                  panel("log"),
                  "last-meal",
                )}
              <span>Battery　{s.battery}%</span>
              <span>Profile　{s.profiles[s.profile]}</span>
              <span>CGM　{s.sensorStopped ? "Stopped" : missing ? "No data" : "Connected"}</span>
            </div>
          </div>
        </>
      );
    if (screen === "graph")
      return (
        <>
          <div className="controls">
            {cancel}
            <b>{pod ? "גרף החיישן" : "CGM Graph"}</b>
          </div>
          {pod && (
            <div className="pod-chart-status">
              <b>{mode}</b>
              <bdi>{reading} mg/dL</bdi>
              <span>— U IOB</span>
            </div>
          )}
          {s.live && pod && (
            <div className="pod-span">
              {[3, 6, 12, 24].map((n) => (
                <button
                  key={n}
                  data-control={"span-" + n}
                  data-glow={hint === "span-" + n}
                  aria-pressed={s.span === n}
                  onClick={() => update({ ...s, span: n, offset: 0 })}
                >
                  {n} hr
                </button>
              ))}
            </div>
          )}
          {graph}
          {pod && (
            <details className="pod-legend" dir="rtl">
              <summary aria-label="מקרא גרף החיישן">?</summary>
              <div>
                <span>● קריאת חיישן לדוגמה</span>
                <span>
                  שטח מוצל · <bdi>70–180 mg/dL</bdi>
                </span>
                <span>קו צהוב · גבול עליון</span>
                <span>קו אדום · גבול תחתון</span>
                <span>◆ רישום ארוחה בתרגול</span>
                <span>פער בנקודות · אין נתונים</span>
              </div>
            </details>
          )}
          {s.live ? (
            <div className="inspect-graph">
              <input
                type="range"
                min={0}
                max={s.span * 12}
                dir="ltr"
                value={s.span * 12 - s.offset}
                onChange={(e) => update({ ...s, offset: s.span * 12 - Number(e.target.value) })}
                aria-label="בחירת זמן בגרף"
                aria-valuetext={pumpClock(s, s.minute - 5 * s.offset) + " · " + (inspectedReading(s) ?? "אין נתון")}
              />
              <strong>
                {pumpClock(s, s.minute - 5 * s.offset)} · {inspectedReading(s) ?? "—"} mg/dL
              </strong>
            </div>
          ) : (
            <strong>{reading} mg/dL</strong>
          )}
        </>
      );
    if (screen === "menu" || screen === "activity")
      return (
        <>
          <div className="controls">
            {cancel}
            <b>{pod ? "תפריט" : mobi ? "Actions" : screen === "menu" ? "Options" : "Activity"}</b>
          </div>
          {s.live && (s.suspended || s.manual) ? (
            <p dir="rtl">מצב פעילות זמין בהדגמה במצב אוטומטי.</p>
          ) : slim && screen === "menu" ? (
            tap("activity", "Activity　›", nav("activity"), "row")
          ) : (
            <>
              {options("exercise")}
              {!pod && options("sleep")}
              {s.live && slim && tap("schedule", "Sleep Schedules　›", panel("schedule"), "row")}
            </>
          )}
          {pod && tap("pod", "מידע על ה־Pod", nav("pod"), "row")}
          {slim && screen === "menu" && tap("status", "My Pump　›", nav("status"), "row")}
        </>
      );
    if (screen === "exercise" || screen === "sleep")
      return (
        <>
          <div className="controls">
            {cancel}
            <b>{pod ? "פעילות" : screen === "exercise" ? "Exercise" : "Sleep"}</b>
          </div>
          {screen === "exercise" && s.live && s.mode !== "exercise" ? (
            <>
              {slim &&
                tap(
                  "timer",
                  <>
                    Set a Timer <span className="device-switch" data-on={s.timerEnabled} />
                  </>,
                  () => update({ ...s, timerEnabled: !s.timerEnabled }),
                  "row",
                )}
              {(!slim || s.timerEnabled) &&
                tap("duration", (pod ? "משך הפעילות" : "Duration") + " · " + durationLabel(s.duration), panel("duration"), "row")}
            </>
          ) : (
            screen === "exercise" && (
              <span>
                {s.live
                  ? s.until
                    ? durationLabel(s.until - s.minute)
                    : "Timer　Off"
                  : pod
                    ? "שעה אחת · הדגמה"
                    : mobi
                      ? "Demo · Exercise"
                      : "Timer　Off"}
              </span>
            )
          )}
          {tap(
            "start",
            s.mode === screen ? (pod ? "סיום" : "STOP") : pod ? (s.live ? "המשך" : "הפעלה") : mobi ? "Enable" : "START",
            () =>
              pod && s.live && s.mode !== screen
                ? panel("activityConfirm")()
                : update(setMode(s, s.mode === screen ? "regular" : screen)),
            "primary",
          )}
        </>
      );
    if (screen === "notifications")
      return (
        <>
          <div className="controls">
            {cancel}
            <b>Notifications</b>
          </div>
          <div className="mobi-status">
            <b>CGM</b>
            <span>{missing ? "No sensor data" : "No active alerts"}</span>
          </div>
        </>
      );
    if (screen === "status")
      return (
        <>
          <div className="controls">
            {cancel}
            <b>{mobi ? "Settings" : "My Pump"}</b>
          </div>
          <strong>Demo</strong>
          <p dir="rtl">כדי לנסות את ההגדרות עברו לסימולטור החופשי.</p>
        </>
      );
    if (dose && pod)
      return (
        <>
          <div className="controls">
            {cancel}
            <b>בולוס</b>
          </div>
          <div className="pod-data" dir="rtl">
            {tap(
              "carbs",
              <>
                <b>פחמימות</b>
                <bdi>{s.digits || "0"} g</bdi>
              </>,
              nav("carbs"),
              "row",
            )}
            {glucoseField}
            <span>
              אינסולין פעיל <bdi>— U</bdi>
            </span>
          </div>
          <div className="pod-total">
            סך הכול בולוס <strong>—</strong>
          </div>
          {next}
        </>
      );
    if (dose)
      return (
        <>
          <div className="controls">
            {cancel}
            <b>{slim ? "— U" : "Bolus"}</b>
            {next}
          </div>
          {!slim && (
            <div className="meal-total">
              —<small>units</small>
            </div>
          )}
          <div className="carb-pair">
            {tap(
              "carbs",
              <>
                {slim ? "CARBS" : "Carbs"}
                <strong>{s.digits || "0"}</strong>
                <small>grams</small>
              </>,
              nav("carbs"),
            )}
            {glucoseField}
          </div>
          {mobi && (
            <div className="meal-breakdown">
              <b>Delivery Calculation</b>
              {["Correction", "Food", "Insulin On Board", "Total Units to Deliver"].map((text) => (
                <div key={text}>
                  {text}
                  <span>— U</span>
                </div>
              ))}
            </div>
          )}
          {slim && s.live ? (
            tap("calculation", "View Calculation", panel("calculation"), "calculation")
          ) : (
            <small dir="rtl">הדגמה בלבד · אין חישוב מינון</small>
          )}
        </>
      );
    if (screen === "carbs")
      return (
        <>
          <div className="controls">
            {cancel}
            <strong>{s.digits || "0"} g</strong>
            {tap(
              "accept",
              "✓",
              () => (validCarbs(s) ? update(go(s, "bolus")) : update({ ...s, notice: "השלימו את המספר לדוגמה." })),
              "forward",
              "אישור פחמימות",
            )}
          </div>
          <div className="numpad">
            {"1234567890".split("").map((n) => tap(n, n, () => update(digit(s, n))))}
            {tap("delete", "⌫", () => update(digit(s, "delete")), "", "מחיקה")}
          </div>
        </>
      );
    if (screen === "review")
      return (
        <>
          <div className="controls">
            {cancel}
            <strong>{pod ? "סקירה" : "Confirm"}</strong>
          </div>
          <div className="review-values" dir={pod ? "rtl" : "ltr"}>
            <span>
              {pod ? "פחמימות" : "Carbs"} <bdi>{s.digits} g</bdi>
            </span>
            {slim && s.live && (
              <span>
                Glucose <bdi>{glucose ?? "—"} mg/dL</bdi>
              </span>
            )}
            {!slim && (
              <>
                <span>
                  {pod ? "סוכר" : "Glucose"}
                  <bdi>{glucose === null ? "—" : glucose + " mg/dL"}</bdi>
                </span>
                <span>
                  {pod ? "סך הכול" : "Total Bolus"} <bdi>{s.mealPulse||"—"} U</bdi>
                </span>
                <small dir="rtl">{s.patient?"הדמיה בלבד · בחירה מתחת למכשיר":"הנתונים בדויים. אין מינון בתרגול."}</small>
              </>
            )}
          </div>
          {tap("confirm", s.mealPulse ? "הדמיה עם בולוס · "+s.mealPulse+" U" : "סיום ההדגמה", nav("done"), "primary")}
        </>
      );
    return (
      <>
        <strong dir="rtl">התרגול הושלם</strong>
        <span dir="rtl">לא ניתן אינסולין אמיתי</span>
        {home}
      </>
    );
  };
  return (
    <div className={"hardware " + (slim ? "slim-body" : pod ? "pod-body" : "mobi-body")}>
      {slim && (
        <>
          <PumpKey
            state={s}
            onChange={update}
            hint={hint}
            onTap={() => {
              inactiveTaps.current = 0;
              nav(screen === "asleep" ? "lock" : "asleep")();
            }}
          />
          {tap(
            "home-key",
            "",
            s.quickTaps !== null
              ? () => update({ ...s, quickTaps: null, notice: "תרגול הלחיצות בוטל." })
              : screen === "asleep"
                ? () => update({ ...s, notice: "להדלקה לחצו על הכפתור העליון." })
                : screen === "lock"
                  ? () => update({ ...s, notice: "לפתיחה לחצו 1, 2, 3." })
                  : nav("home"),
            "home-key",
            "מסך הבית",
          )}
        </>
      )}
      <div
        className="touch-glass"
        onClickCapture={(e) => {
          if (!slim || !s.live || screen === "asleep") return;
          if ((e.target as Element).closest("button, input, select, label")) inactiveTaps.current = 0;
          else if (++inactiveTaps.current === 3) {
            inactiveTaps.current = 0;
            update(go(s, "asleep"));
          }
        }}
        onPointerDownCapture={(e) => {
          if (!pod || !s.live) return;
          const opening =
            ["home", "basal", "pod"].includes(screen) && e.currentTarget.getBoundingClientRect().right - e.clientX < 26;
          edgeStart.current = opening || (screen === "panel" && s.panel === "options") ? e.clientX : null;
        }}
        onPointerUpCapture={(e) => {
          if (edgeStart.current === null) return;
          const delta = e.clientX - edgeStart.current;
          edgeStart.current = null;
          const closing = screen === "panel";
          if (closing ? delta < 50 : delta > -50) return;
          tabStart.current = null;
          e.stopPropagation();
          update(closing ? back(s) : openPanel(s, "options"));
        }}
        inert={s.quickTaps !== null}
        style={{
          filter: "brightness(" + (s.editor?.key === "brightness" && pod ? s.editor.selected : s.prefs.brightness) + "%)",
        }}
        data-screen={screen}
      >
        {(!mobi || s.phone) && (!slim || screen === "home" || screen === "lock") && bar}
        <div
          key={screen === "panel" ? s.panel : pod && ["home", "pod", "basal"].includes(screen) ? "tabs" : screen}
          data-panel={screen === "panel" ? s.panel : undefined}
          data-editor={s.editor?.key}
          data-wallpaper={s.prefs.wallpaper}
          className="touch-view"
          aria-live={s.live ? "off" : "polite"}
        >
          {content()}
        </div>
        {mobi && s.phone && (screen === "home" || screen === "panel") && (
          <div className="mobi-tabs" data-tab={screen === "home" ? "home" : (s.stack[1]?.panel ?? s.panel)}>
            {home}
            {bolus}
            {tap("activity", "Actions", nav("activity"))}
            {tap(
              "notifications",
              <>{s.unread > 0 && <i className="mobi-badge">{s.unread}</i>}Notifications</>,
              nav("notifications"),
            )}
            {tap("status", "Settings", nav("status"))}
          </div>
        )}
      </div>
    </div>
  );
}
export function InstrumentView(props: Props) {
  const s = props.state;
  return (
    <div className="instrument" dir="ltr" data-pump={s.id}>
      {s.id === "minimed-780g" ? <Mini {...props} /> : <Touch {...props} />}
    </div>
  );
}
