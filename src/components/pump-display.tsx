import { pumpClock } from "@/lib/pump-preferences";
import type { Instrument } from "@/lib/instrument";
import { timeLabel, trend, value } from "@/lib/simulation";

// Display geometry follows the two Tandem displays. Only pre-scripted CGM
// readings and timestamps go on the graph. Never infer a rate or dose.
export function TandemPlot({ s }: { s: Instrument }) {
  const app = s.id === "tandem-mobi";
  const series = s.readings.slice(-12 * s.span - 1);
  const top = 6,
    bottom = app ? 192 : 118,
    edge = app ? 266 : 220;
  const y = (v: number) => top + ((bottom - top) * (400 - Math.max(40, Math.min(400, v)))) / 360;
  const x = (i: number) => 2 + ((edge - 4) * i) / (series.length - 1);
  const high = app ? s.prefs.graphHigh : 180,
    low = app ? s.prefs.graphLow : 70;
  const ink = app ? "#45596f" : "#dadcde";
  return (
    <svg
      className="trace dashboard-plot"
      viewBox={app ? "0 0 290 230" : "0 0 260 136"}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <rect width={edge} y={y(high)} height={y(low) - y(high)} fill={app ? "#a6ec6d33" : "#55565a"} />
      {!app && (
        <>
          {!s.manual && !s.suspended && (
            <path d="M8 17l8 -8 8 8 -8 8Z M13 17l3 -3 3 3 -3 3Z" stroke="#62c7ef" fill="none" strokeWidth="2" />
          )}
          {[1, 2].map((n) => (
            <path key={n} d={`M${(n * edge) / 3} 124v10`} stroke="#999" />
          ))}
        </>
      )}
      {[low, high].map((v) => (
        <path key={v} d={`M0 ${y(v)}H${edge}`} stroke={v === low ? "#df594a" : "#dc9b2c"} strokeWidth="1.2" />
      ))}
      {(app ? [400, high, low] : [400, 350, 300, 250, 200, 150, 100, 50]).map((v) => (
        <g key={v} fill={ink}>
          <text x={edge + 5} y={y(v) + 4} fontSize={app ? 11 : 13}>
            {v}
          </text>
          <path d={`M${edge} ${y(v)}l4 -3v6z`} />
        </g>
      ))}
      {app &&
        [0, 1, 2, 3].map((n) => (
          <g key={n}>
            <path d={`M${(n * edge) / 3} 0V210`} stroke="#89bde866" />
            <text x={(n * edge) / 3} y={226} textAnchor={n === 0 ? "start" : n === 3 ? "end" : "middle"} fill={ink} fontSize="11">
              {pumpClock(s, s.minute - (3 - n) * 20 * s.span)}
            </text>
          </g>
        ))}
      {series.map((v, i) =>
        v == null ? null : !app ? (
          <rect
            key={i}
            x={x(i) - (s.span > 6 ? 1 : 1.6)}
            y={y(v) - 1.6}
            width={s.span > 6 ? 2 : 3.2}
            height="3.2"
            fill={v < low ? "#ff4f53" : v > high ? "#ffc142" : "#fff"}
          />
        ) : (
          <circle
            key={i}
            cx={x(i)}
            cy={y(v)}
            r={s.span > 6 ? 1.05 : 2.4}
            fill={v > high ? "#da942f" : v < low ? "#cc3833" : "#63cc38"}
          />
        ),
      )}
      {s.mealTimes.map((t, i) => {
        const pos = series.length - 1 - (s.minute - t) / 5;
        return pos < 0 ? null : (
          <path key={i} transform={`translate(${x(pos)} ${bottom + 2})`} d="M0 -13Q-13 1 0 2Q13 1 0 -13" fill="#289aef" />
        );
      })}
      {app && <path d="M0 208H266" stroke="#418ada" />}
    </svg>
  );
}

export function PumpMeters({ s }: { s: Instrument }) {
  return (
    <>
      <span className="pump-level">
        <i style={{ width: s.battery + "%" }} />
        {s.battery}%
      </span>
      <span className="pump-band-center">
        {s.id === "tandem-tslim" ? pumpClock(s) : s.signal === "missing" ? "No CGM data" : "Refreshed just now"}
        {s.unread > 0 && <b> ! {s.unread}</b>}
      </span>
      <span className="pump-level cartridge">
        <i style={{ width: s.supply + "%" }} />
        {s.supply}%
      </span>
    </>
  );
}
export function MobiIcon({ name }: { name: string }) {
  const icons: Record<string, string> = {
    exercise: "M13 4a1.6 1.6 0 1 0 3 0a1.6 1.6 0 1 0-3 0M4 10l4-4 6 2 3 4 4-2M13 8l-4 7 5 2-2 5m-2-9-5 6H2",
    sleep: "M3 10h6l-6 7h6m0-11h6l-6 7h6m0-10h6l-6 7h6",
    schedule: "M3 6h18v14H3zM3 10h18M7 3v5m10-5v5M7 14h1m4 0h1m4 0h1M7 17h1m4 0h1",
    load: "M9 5V2h6v3M8 6h8v15H8zM9 10h4m-4 4h4m-4 4h4",
    pump: "M6 4h12v16H6zM9 8h6m-6 4h6m-6 4h6",
    sensor: "M2 12h5l2-7 5 15 2-8h6",
    sound: "M5 17q2-2 2-8a5 5 0 0 1 10 0q0 6 2 8ZM10 20q2 2 4 0",
    app: "M7 2h10v20H7zM10 19h4",
    help: "M8 8a4 4 0 1 1 6 3q-2 1-2 4m0 3v1",
  };
  return icons[name] ? (
    <svg className="mobi-row-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[name]} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
    </svg>
  ) : null;
}

export function PodReading({ s }: { s: Instrument }) {
  const n = value(s);
  return (
    <>
      <span className="pod-iob">
        אינסולין פעיל <bdi>—</bdi> יחידות
      </span>
      <strong dir="ltr" className="pod-reading">
        {n ?? "—"}
        {n !== null && trend(s) && <i>{trend(s)}</i>}
      </strong>
      <small dir="ltr">{n === null ? "אין נתוני חיישן" : "mg/dL"}</small>
    </>
  );
}
