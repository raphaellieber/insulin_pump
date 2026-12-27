"use client";

import { useState } from "react";
import type { Instrument } from "@/lib/instrument";
import { closePanel } from "@/lib/device-menu";
import { durationLabel, reconcileSleep, record, timeLabel } from "@/lib/simulation";

type Props = { state: Instrument; update: (s: Instrument) => void };

export function ExerciseTimer({ state: s, update }: Props) {
  const [digits, setDigits] = useState("");
  const minutes = Math.floor(+digits / 100) * 60 + (+digits % 100);
  const valid = minutes >= 30 && minutes <= 480 && +digits % 100 < 60;
  const display = digits.padStart(4, "0");
  return (
    <div className="timer-pad">
      <div className="controls">
        <button data-control="back" onClick={() => update(closePanel(s))} aria-label="חזרה">
          ←
        </button>
        <b aria-live="polite">{digits ? display.slice(0, 2) + ":" + display.slice(2) : "00:30 – 08:00"}</b>
        <button
          data-control="save"
          disabled={!valid}
          onClick={() => update(closePanel({ ...s, duration: minutes, timerEnabled: true }))}
          aria-label="שמירת משך הפעילות"
        >
          ✓
        </button>
      </div>
      <div className="numpad">
        {"1234567890".split("").map((n) => (
          <button key={n} data-control={n} disabled={digits.length === 4} onClick={() => setDigits(digits + n)}>
            {n}
          </button>
        ))}
        <button data-control="delete" aria-label="מחיקה" onClick={() => setDigits(digits.slice(0, -1))}>
          ⌫
        </button>
      </div>
    </div>
  );
}

export function SleepSchedule({ state: s, update }: Props) {
  const [start, setStart] = useState(s.scheduleStart);
  const [end, setEnd] = useState(s.scheduleEnd);
  const [enabled, setEnabled] = useState(s.scheduleEnabled);
  function timeField(label: string, current: number, change: (n: number) => void) {
    return (
      <label>
        {label}
        <select aria-label={label} value={current} onChange={(event) => change(+event.target.value)}>
          {Array.from({ length: 48 }, (_, i) => (
            <option key={i} value={i * 30}>
              {timeLabel(i * 30)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="sleep-plan">
      <div className="controls">
        <button data-control="back" onClick={() => update(closePanel(s))} aria-label="חזרה">
          ←
        </button>
        <b>Sleep Schedule</b>
        <button
          data-control="save"
          aria-label="שמירת לוח שינה"
          disabled={start === end}
          onClick={() => {
            const plan = closePanel({ ...s, scheduleStart: start, scheduleEnd: end, scheduleEnabled: enabled });
            update(
              reconcileSleep(
                record(plan, enabled ? "לוח שינה · " + durationLabel(start) + " – " + durationLabel(end) : "לוח השינה כבוי"),
              ),
            );
          }}
        >
          ✓
        </button>
      </div>
      <button
        type="button"
        className="plan-enabled"
        data-control="enabled"
        role="switch"
        aria-checked={enabled}
        onClick={() => setEnabled(!enabled)}
      >
        Every day <span className="device-switch" data-on={enabled} />
      </button>
      <div className="schedule-time">
        {timeField("Start", start, setStart)}
        {timeField("End", end, setEnd)}
      </div>
      {start === end && <small role="alert">Choose different times</small>}
    </div>
  );
}
