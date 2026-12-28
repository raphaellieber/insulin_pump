"use client";
import { useRef, type ReactNode } from "react";
import type { Instrument } from "@/lib/instrument";

// Long presses rehearse the hardware interaction only. No unit conversion or delivery.
export function PumpKey({
  state: s,
  onChange,
  onTap,
  hint,
  children,
  lit,
}: {
  state: Instrument;
  onChange: (next: Instrument) => void;
  onTap: () => void;
  hint?: string;
  children?: ReactNode;
  lit?: boolean;
}) {
  const start = useRef<number | null>(null);
  const mobi = s.id === "tandem-mobi";
  const label = mobi ? "בדיקת נוריות המשאבה" : s.screen === "asleep" ? "הדלקת המסך" : "כיבוי המסך";
  return (
    <button
      type="button"
      className={mobi ? "peer-key" : "power-toggle"}
      aria-label={label}
      data-control={mobi ? "lamp" : "lock"}
      data-glow={!mobi && hint === "lock"}
      aria-pressed={lit}
      data-lit={lit}
      data-warning={!!s.unread || s.suspended}
      onPointerDown={() => {
        start.current = performance.now();
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) start.current = performance.now();
      }}
      onContextMenu={(e) => {
        if (s.quickEnabled) e.preventDefault();
      }}
      onClick={() => {
        const held = start.current !== null && performance.now() - start.current >= 700;
        start.current = null;
        if (s.live && s.quickEnabled && !s.suspended && (s.quickTaps !== null || held)) {
          onChange({ ...s, quickTaps: s.quickTaps === null ? 0 : s.quickTaps + 1, notice: "" });
        } else onTap();
      }}
    >
      {children}
    </button>
  );
}
