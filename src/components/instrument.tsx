"use client";
import type { ReactNode } from "react";
import {
  back,
  digit,
  go,
  gridLabels,
  keyName,
  keys,
  miniItems,
  miniPress,
  nextSpan,
  sample,
  setMode,
  type Instrument,
  type Key,
  type Screen,
} from "@/lib/instrument";

type Props = { state: Instrument; update: (next: Instrument) => void; hint?: string; lit?: boolean; onLight?: () => void };
type Tap = (name: string, label: ReactNode, action: () => void, cls?: string, title?: string) => ReactNode;
const trace = [
  56, 54, 50, 46, 43, 40, 38, 37, 35, 33, 31, 30, 31, 33, 35, 38, 42, 46, 50, 53, 54, 55, 54, 53, 51, 47, 44, 42, 41, 41, 40, 39,
  38, 38, 39, 39, 39,
];
function Graph({ state: s, blue = false }: { state: Instrument; blue?: boolean }) {
  const stop = s.signal === "missing",
    dark = s.id === "minimed-780g" || s.id === "tandem-tslim";
  const points = trace.map((v, i) => [i * 6 + 1, v + (s.span === 3 ? 0 : Math.sin(((i - 36) * s.span) / 12) * 10)] as const);
  const ranges = s.signal === "online" ? [points] : stop ? [points.slice(0, 23)] : [points.slice(0, 23), points.slice(31)];
  return (
    <svg className="trace" viewBox="0 0 220 88" preserveAspectRatio="none" aria-hidden="true">
      <rect width="220" height="88" fill={dark ? "#101416" : "#f4f7fc"} />
      <rect y="24" width="220" height="42" fill={dark ? "#203421" : "#dff2e2"} />
      <path d="M0 24H220M0 66H220" stroke={dark ? "#829a74" : "#7e9982"} strokeDasharray="2 3" strokeWidth=".7" />
      {[55, 110, 165].map((x) => (
        <path key={x} d={`M${x} 0v88`} stroke="#8899ab" strokeWidth=".5" opacity=".44" />
      ))}
      {ranges.map((r, i) => (
        <g key={i} fill={blue ? "#3dbbfe" : dark ? "white" : "#34445a"}>
          <polyline
            points={r.map((x) => x.join(",")).join(" ")}
            stroke="currentColor"
            strokeWidth="1"
            fill="none"
            opacity=".58"
          />
          {r.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={dark ? 1.6 : 1.9} />
          ))}
        </g>
      ))}
      {!stop && <circle cx="217" cy="39" r="3" fill={blue ? "#50bbff" : "#43b569"} className="live-dot" />}
      {stop && (
        <text x="178" y="49" fontSize="19" textAnchor="middle" fill={dark ? "#ffca54" : "#884400"}>
          ···
        </text>
      )}
    </svg>
  );
}
const battery = (
  <span className="battery-icon" role="img" aria-label="סוללה 80%">
    <i />
  </span>
);
const menuIcons = [
  "M3 4h18M3 20h18M3 12h5l2-4 4 8 2-4h5",
  "M12 2l9 3v6c0 5-5 9-9 11-4-2-9-6-9-11V5Z",
  "M2 9h5l6-5v16l-6-5H2zM16 8q4 4 0 8M19 5q6 7 0 14",
  "M3 21V9h7v12ZM5 9V5h3v4M10 13q12 0 9-8M17 5h4v3h-4z",
  "M9 3h6v4l3 4v10H6V11l3-4ZM9 7h6M8 12h8",
  "M12 2Q3 13 5 17a8 8 0 0014 0Q21 13 12 2Z",
  "M4 4h16v16H4ZM7 11l4 4 7-8",
  "M4 4h16v5H4ZM4 15h16v5H4ZM9 12h6",
  "M10 3h4l1 3 3-1 2 3-2 3 3 1-1 4-3 1v3l-4 1-2-3-3 2-3-3 1-3-3-1 1-4 3-1V5ZM15 12a3 3 0 11-6 0 3 3 0 016 0",
];
function MiniScreen({ state: s }: { state: Instrument }) {
  const { screen, cursor } = s,
    rows = miniItems(s);
  const missing = s.signal === "missing";
  if (screen === "menu")
    return (
      <div className="mini-menu">
        <b>{gridLabels[cursor]}</b>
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
        <b>SG · {s.span} hr</b>
        <Graph state={s} blue />
        <small>{missing ? "No data" : "124 mg/dL"}</small>
      </div>
    );
  if (screen === "home")
    return (
      <div className="mini-home">
        <div className="mini-top">
          {battery}
          <span>▣ ◉</span>
          <time>12:30</time>
        </div>
        <div className="shield">
          <strong>{missing ? "—" : "124"}</strong>
          <small>mg/dL</small>
        </div>
        <small>{missing ? "Check SmartGuard" : s.mode === "exercise" ? "Temp Target · 1:00" : "Active Insulin    — U"}</small>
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
    <div className="mini-page">
      <b>{headings[screen] || gridLabels[cursor]}</b>
      {rows.map((row, i) => (
        <span key={row} data-selected={cursor === i}>
          {row}
        </span>
      ))}
      {screen === "carbs" && (
        <>
          <span data-selected>▲　{s.digits || 0} g　▼</span>
          <small>Demo · {sample} g</small>
        </>
      )}
      {screen === "review" && (
        <>
          <span>Carbs　{sample} g</span>
          <span data-selected>Finish demo</span>
        </>
      )}
      {screen === "done" && <small>No insulin delivered</small>}
      {screen === "status" && (
        <small>
          SmartGuard · {missing ? "Check" : "On"}
          <br />
          Battery · 80%
        </small>
      )}
      {(screen === "more" || screen === "basal") && (
        <small dir="rtl">
          מחוץ לתרגול
          <br />
          לחצו חזרה
        </small>
      )}
    </div>
  );
}
const keySymbols: Record<Key, string> = { up: "⌃", down: "⌄", left: "‹", right: "›", select: "◉", graph: "", back: "↰" };
function Mini({ state: s, update, hint }: Props) {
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
        const key = mapping[e.key];
        if (key) {
          e.preventDefault();
          update(miniPress(s, key));
        }
      }}
    >
      <div className="mini-neck" />
      <div className="mini-glass" aria-live="polite">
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
            data-glow={hint === k}
            onClick={() => update(miniPress(s, k))}
          >
            {k === "graph" ? (
              <svg width="23" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1L23 12 12 23 1 12Z" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M3 12h6l2-4 2 8 2-4h6" stroke="currentColor" fill="none" strokeWidth="1.6" />
              </svg>
            ) : (
              keySymbols[k]
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
function Touch({ state: s, update, hint }: Props) {
  const slim = s.id === "tandem-tslim",
    pod = s.id === "omnipod-5",
    mobi = !slim && !pod;
  const screen = s.screen,
    missing = s.signal === "missing",
    reading = missing ? "—" : "124 →";
  const mode =
    s.mode === "exercise" ? (pod ? "פעילות" : "Exercise") : s.mode === "sleep" ? "Sleep" : pod ? "אוטומטי" : "Control-IQ+";
  const nav = (screen: Screen) => () => update(go(s, screen));
  const tap: Tap = (name, label, act, cls = "", title) => (
    <button
      key={name}
      type="button"
      data-control={name}
      className={cls}
      aria-label={title}
      data-glow={name === hint}
      onClick={act}
    >
      {label}
    </button>
  );
  const cancel = tap(
    "back",
    pod ? "חזרה" : slim ? "←" : "Cancel",
    () => update(back(s)),
    "cancel",
    mobi ? "Cancel · חזרה" : "חזרה",
  );
  const graph = tap(
    "graph",
    <>
      <Graph state={s} />
      <span>
        {s.span} hr　·　{missing ? "—" : "12:30"}
      </span>
    </>,
    screen === "graph" ? () => update({ ...s, span: nextSpan(s.span) }) : nav("graph"),
    "graph-btn",
    "גרף החיישן " + s.span + " hr · " + (missing ? "—" : "12:30"),
  );
  const home = tap("home", pod ? "בית" : "Dashboard", nav("home"));
  const bolus = tap(
    "bolus",
    pod ? (
      <>
        <span className="pod-bolus">
          <svg viewBox="0 0 20 24" width="18" aria-hidden="true">
            <path d="M10 2C8 7 3 11 3 15a7 7 0 0 0 14 0c0-4-5-8-7-13Z" fill="white" />
          </svg>
        </span>
        בולוס
      </>
    ) : slim ? (
      "◆ BOLUS"
    ) : (
      "Bolus"
    ),
    nav("bolus"),
    "calc",
    pod ? "בולוס" : "Bolus",
  );
  const bar = (
    <div className="instrument-bar">
      {battery}
      <span>12:30</span>
      <span>{missing ? "—" : "▂▄▆"}　▰</span>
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
    () => (s.digits === sample ? update(go(s, "review")) : update({ ...s, notice: "בחרו תחילה בפחמימות של ארוחת הדוגמה." })),
    "forward",
    pod ? "אישור · סקירת הארוחה" : mobi ? "Next · סקירת הארוחה" : "סקירת הארוחה",
  );
  const dose = screen === "bolus";
  const content = () => {
    if (mobi && !s.phone)
      return (
        <div className="phone-off" dir="rtl">
          האייפון לא זמין
        </div>
      );
    if (screen === "lock")
      return (
        <>
          <strong>Unlock</strong>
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
        </>
      );
    if (screen === "home" && slim)
      return (
        <>
          <div className="slim-main">
            {graph}
            <strong>
              {reading}
              <small>mg/dL</small>
            </strong>
          </div>
          <div className="slim-info">
            IOB　— U <span>{missing ? "CGM —" : mode}</span>
          </div>
          <div className="slim-actions">
            {tap("menu", "⚙ OPTIONS", nav("menu"))}
            {bolus}
          </div>
        </>
      );
    if (pod && ["home", "pod", "basal"].includes(screen))
      return (
        <>
          <div className="pod-top">
            {tap("menu", "☰", nav("menu"), "", "תפריט")}
            <b>{missing ? "אוטומטי · מוגבל" : mode}</b>◉
          </div>
          <div className="pod-tabs" dir="rtl">
            {tap("home", "לוח בקרה", nav("home"), screen === "home" ? "current" : "")}
            {tap("basal", "אינסולין", nav("basal"), screen === "basal" ? "current" : "")}
            {tap("pod", <bdi>Pod</bdi>, nav("pod"), screen === "pod" ? "current" : "")}
          </div>
          <div className="pod-box" dir="rtl">
            {screen === "home" ? (
              <>
                <small>אינסולין פעיל　—</small>
                <strong dir="ltr">{reading}</strong>
                <small>mg/dL</small>
              </>
            ) : screen === "pod" ? (
              <>
                <b>מידע על ה־Pod</b>
                <small>Pod פעיל · הדגמה</small>
              </>
            ) : (
              <>
                <b>אינסולין</b>
                <small>אירועים אחרונים</small>
                <div className="basal-demo" />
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
                <span>הצגת גרף</span>
              </>,
              nav("graph"),
            )}
            <span>
              בולוס אחרון
              <br />—
            </span>
          </div>
          {bolus}
        </>
      );
    if (screen === "home")
      return (
        <>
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
          <small>{missing ? "CGM unavailable" : mode}</small>
          {graph}
          <div className="mobi-status">
            <b>Current Status</b>
            <span>Battery　80%</span>
            <span>Profile　Demo</span>
          </div>
          <div className="mobi-tabs">
            {home}
            {bolus}
            {tap("activity", "Actions", nav("activity"))}
            {tap("notifications", "Alerts", nav("notifications"))}
            {tap("status", "Settings", nav("status"))}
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
          {graph}
          <strong>{reading} mg/dL</strong>
        </>
      );
    if (screen === "menu" || screen === "activity")
      return (
        <>
          <div className="controls">
            {cancel}
            <b>{pod ? "תפריט" : mobi ? "Actions" : screen === "menu" ? "Options" : "Activity"}</b>
          </div>
          {slim && screen === "menu" ? (
            tap("activity", "Activity　›", nav("activity"), "row")
          ) : (
            <>
              {options("exercise")}
              {!pod && options("sleep")}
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
          {screen === "exercise" && <span>{pod ? "שעה אחת · הדגמה" : mobi ? "Demo · Exercise" : "Timer　Off"}</span>}
          {tap(
            "start",
            s.mode === screen ? (pod ? "סיום" : "STOP") : pod ? "הפעלה" : mobi ? "Enable" : "START",
            () => update(setMode(s, s.mode === screen ? "regular" : screen)),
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
          <p dir="rtl">שינוי הגדרות אינו חלק מההדגמה.</p>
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
            <span>
              סוכר <bdi>{missing ? "—" : "124 mg/dL"}</bdi>
            </span>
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
            <b>{pod ? "בולוס" : "Bolus"}</b>
            {next}
          </div>
          {!slim && <span>{pod ? "בולוס כולל" : "Total Bolus"}　—</span>}
          <div className="carb-pair">
            {tap(
              "carbs",
              <>
                {pod ? "פחמימות" : "CARBS"}
                <strong>{s.digits || "0"} g</strong>
              </>,
              nav("carbs"),
            )}
            <span>
              {pod ? "סוכר" : "GLUCOSE"}
              <strong>{missing ? "—" : "124"}</strong>
            </span>
          </div>
          <small dir="rtl">הדגמה בלבד · אין חישוב מינון</small>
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
              () => (s.digits === sample ? update(go(s, "bolus")) : update({ ...s, notice: "השלימו את המספר לדוגמה." })),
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
              {pod ? "פחמימות" : "Carbs"} <bdi>{sample} g</bdi>
            </span>
            {!slim && (
              <>
                <span>
                  {pod ? "סוכר" : "Glucose"}
                  <bdi>{missing ? "—" : "124 mg/dL"}</bdi>
                </span>
                <span>
                  {pod ? "סך הכול" : "Total Bolus"} <bdi>— U</bdi>
                </span>
                <small dir="rtl">הנתונים בדויים. אין מינון בתרגול.</small>
              </>
            )}
          </div>
          {tap("confirm", "סיום ההדגמה", nav("done"), "primary")}
        </>
      );
    return (
      <>
        <strong dir="rtl">התרגול הושלם</strong>
        <span dir="rtl">לא ניתן אינסולין</span>
        {home}
      </>
    );
  };
  return (
    <div className={"hardware " + (slim ? "slim-body" : pod ? "pod-body" : "mobi-body")}>
      {slim && (
        <>
          {tap("lock", "", nav("lock"), "power-toggle", "נעילת המסך")}
          {tap("home-key", "", nav("home"), "home-key", "מסך הבית")}
        </>
      )}
      <div className="touch-glass" data-screen={screen}>
        {(!mobi || s.phone) && (!slim || screen === "home" || screen === "lock") && bar}
        <div key={screen} className="touch-view" aria-live="polite">
          {content()}
        </div>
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
