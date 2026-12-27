import type { Pump } from "@/lib/pump-types";
import { PumpPortrait } from "./pump-shape";

export function DeviceArt({ pump }: { pump: Pump }) {
  return (
    <div className="device-art" data-device={pump.id} aria-hidden="true">
      <svg viewBox="0 0 360 220" className="landscape" preserveAspectRatio="xMidYMid slice" fill="none">
        <circle cx="178" cy="116" r="88" fill="white" opacity=".58"/>
        <circle cx="268" cy="57" r="17" fill="var(--sun)" />
        <path d="M0 115Q58 106 123 154T271 151T380 137V237H0Z" fill="var(--sea)" opacity=".48"/>
        <path d="M0 183Q56 110 186 178T370 133V220H0Z" fill="var(--sea)" opacity=".65"/>
        <g stroke="white" strokeWidth="2" strokeLinecap="round">
          <path d="M-5 196Q49 137 176 192T379 153" />
          <path d="M53 65q8-2 12 4 1-7 10-9m-1-16q6 0 9 4 2-5 8-7M276 163l19 -2m-7 8 14-2" />
        </g>
      </svg>
      <PumpPortrait pump={pump} className="device" />
    </div>
  );
}
