import Link from "next/link";
import { useId } from "react";
import type { Pump } from "@/lib/pump-types";

function Display() {
  return (
    <g>
      <rect width="44" height="32" rx="2" fill="#102335"/>
      <path d="M3 5h7m26 0h5" stroke="#faffff" strokeWidth="1.5"/>
      <path d="M3 12h38M3 23h38" stroke="#476477" strokeDasharray="2 1"/>
      <path d="M3 21q6 -1 9 -6t9 0 10 2 9 -4" fill="none" stroke="#77ead1" strokeWidth="1.8" strokeLinecap="round"/>
      <circle cx="40" cy="13" r="1.8" fill="#ffd375"/>
      <path d="M3 28h12m2 0h9m2 0h13" stroke="#62b9e8" strokeWidth="2.5"/>
    </g>
  );
}

/** Schematic cases are drawn in millimetres. Connectors sit above the case. */
export function PumpShape({ pump }: { pump: Pump }) {
  const { w, h } = pump.mm;
  const finish = useId();
  const mini = pump.id === "minimed-780g";
  return (
    <g>
      <defs>
        <linearGradient id={finish} x2=".85" y2="1">
          <stop stopColor={pump.tubeless ? "#fff" : "#516379"}/>
          <stop offset=".55" stopColor={pump.tubeless ? "#f7f8f6" : "#263448"}/>
          <stop offset="1" stopColor={pump.tubeless ? "#ccd5d9" : "#111a27"}/>
        </linearGradient>
      </defs>
      {!pump.tubeless && (
        <g transform={`translate(${w - 13} 0)`}>
          <path d="M0 0v-5q0-6 8-6" stroke="#8298a7" fill="none" strokeWidth="1.8" strokeLinecap="round"/>
          <rect x="-4" y="-5" width="8" height="6" rx="1.5" fill="#708699"/>
          <path d="M-2 -4v4m2-4v4m2-4v4" stroke="#bac9d1"/>
        </g>
      )}
      <rect width={w} height={h} rx={pump.tubeless ? 13 : 7} fill={`url(#${finish})`}
        stroke={pump.tubeless ? "#93a4b0" : "#182334"} strokeWidth=".8" />
      {pump.tubeless && (
        <>
          <rect x="2" y="2" width="35" height="47" rx="11" stroke="white" strokeWidth="1.3" fill="none"/>
          <path d="M2 17Q20 13 37 17" stroke="#c2cdd4" fill="none"/>
          <rect x="15" y="6" width="9" height="3" rx="1.5" fill="#9daebc"/>
          <path d="M9 33v-9" stroke="white" strokeLinecap="round" strokeWidth="3"/>
        </>
      )}
      {mini && (
        <>
          <rect x="3" y="3" width="52" height="96" rx="5" stroke="#536679" fill="#172333"/>
          <g transform="translate(7 12) scale(1 1.16)"><Display/></g>
          <circle cx="29" cy="74" r="19" stroke="#7890a5" fill="#34445b"/>
          <circle cx="29" cy="74" r="8" fill="#162339" stroke="#66cbf5" strokeWidth="1.8"/>
          {[0,90,180,270].map((angle) => <path key={angle} d="M26 62l3-3 3 3" transform={`rotate(${angle} 29 74)`} fill="none" stroke="#ecf6ff" strokeWidth="1.4"/>)}
        </>
      )}
      {pump.id === "tandem-tslim" && (
        <>
          <rect x="2" y="2" width="75.5" height="46.8" rx="5" fill="#111b28" stroke="#6c7c8c"/>
          <g transform="translate(13 7) scale(1.22 1.15)"><Display/></g>
          <circle cx="7" cy="25" r="2.7" stroke="#d7e1ea" fill="none"/>
          <path d="M72 8v35" stroke="#435267"/>
        </>
      )}
      {pump.id === "tandem-mobi" && (
        <>
          <path d="M3 11h45" stroke="#8295a4"/>
          <circle cx="25.65" cy="23" r="6.2" fill="#182638" stroke="#93a3b6"/>
          <circle cx="25.65" cy="23" r="4" fill="#40536b"/>
          <circle cx="43" cy="6" r="1.2" fill="#63e7c7"/>
        </>
      )}
    </g>
  );
}

export function PumpPortrait({ pump, className }: { pump: Pump; className: string }) {
  return (
    <svg viewBox={`-6 -14 ${pump.mm.w + 12} ${pump.mm.h + 18}`} className={className} aria-hidden="true">
      <PumpShape pump={pump}/>
    </svg>
  );
}

/** All five illustrations use the same column width and a 116 mm viewBox. */
export function SizeLineup({ pumps }: { pumps: Pump[] }) {
  return (
    <figure className="lineup">
      <ul className="grid grid-cols-2 items-end gap-x-2 gap-y-7 md:grid-cols-5">
        <li className="col-span-2 md:col-span-1">
          <svg viewBox="-15.2 -12 116 68" aria-hidden="true">
            <rect width="85.6" height="54" rx="4" fill="#ffbf52"/>
            <path d="M29 54Q42 18 85.6 13v37q0 4-4 4" fill="#f79354"/>
            <rect x="9" y="13" width="13" height="10" rx="2" fill="#fff3c0" stroke="#e1a23b"/>
            <path d="M9 18h13m-9-5v10m5-10v10" stroke="#e1a23b"/>
            <path d="M10 32h10m5 0h10m5 0h10m5 0h10M10 42h18" stroke="#70453a" strokeWidth="2.4" strokeLinecap="round"/>
            <circle cx="68" cy="43" r="6" fill="#ed5940"/><circle cx="75" cy="43" r="6" fill="#ffdf77" opacity=".9"/>
          </svg>
          <p className="mt-3 font-medium">כרטיס אשראי</p>
          <p className="text-sm text-soft">להשוואה</p>
        </li>
        {pumps.map((p) => (
          <li key={p.id}>
            <Link href={`/pumps/${p.id}`} className="block">
              <svg viewBox={`${p.mm.w / 2 - 58} -14 116 ${p.mm.h + 16}`} aria-hidden="true">
                <PumpShape pump={p}/>
              </svg>
              <p className="link mt-3 font-semibold"><bdi>{p.short}</bdi></p>
            </Link>
            <p className="text-sm text-soft"><bdi>{p.mm.w} × {p.mm.h} × {p.mm.d}</bdi> מ״מ</p>
          </li>
        ))}
      </ul>
      <figcaption className="mt-6 text-sm text-soft">האיורים סכמטיים, אבל היחס בין הגדלים מדויק.</figcaption>
    </figure>
  );
}
