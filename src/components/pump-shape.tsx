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

/** The pump seen from the side, front to the left: depth across, height down. */
function PumpSide({ pump }: { pump: Pump }) {
  const { d, h } = pump.mm;
  const finish = useId();
  return (
    <g>
      <defs>
        <linearGradient id={finish}>
          <stop stopColor={pump.tubeless ? "#fff" : "#516379"}/>
          <stop offset="1" stopColor={pump.tubeless ? "#dfe5e7" : "#111a27"}/>
        </linearGradient>
      </defs>
      {pump.tubeless ? (
        <>
          <path d={`M${d - 0.7} -2.5v${h + 5}`} stroke="#d9b99f" strokeWidth="1.4" strokeLinecap="round"/>
          <path d={`M7 0H${d - 4.4}q3 0 3 3V${h - 3}q0 3 -3 3H7Q.4 ${h - 1} .4 ${h - 11}V11Q.4 1 7 0Z`} fill={`url(#${finish})`} stroke="#93a4b0" strokeWidth=".8"/>
          <path d={`M${d - 5} .6V${h - 0.6}`} stroke="#b4c1ca" strokeWidth=".7"/>
          <path d={`M3.6 13V${h - 22}`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
        </>
      ) : (
        <>
          <rect x={d / 2 - 3} y="-5" width="6" height="6" rx="1.5" fill="#708699"/>
          <path d={`M${d / 2} -5v-6`} stroke="#8298a7" strokeWidth="1.8" strokeLinecap="round"/>
          <rect width={d} height={h} rx="4" fill={`url(#${finish})`} stroke="#182334" strokeWidth=".8"/>
          <path d={`M2.4 5V${h - 5}`} stroke="#8ba0b2" strokeWidth="1" strokeLinecap="round"/>
        </>
      )}
    </g>
  );
}

/** A dimension line with its length in millimetres. */
function Measure({ x, y, length }: { x: number; y: number; length: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0v4M${length} 0v4M0 2H${length}`} stroke="#007971" strokeWidth=".9" fill="none"/>
      <text x={length / 2} y="12.5" fontSize="8" fontWeight="500" textAnchor="middle" fill="#007971">{length}</text>
    </g>
  );
}

const GAP = 11;

/** Front and side views together. Every drawing has a 116 mm wide viewBox, so all share one scale. */
function TwoViews({ w, h, d, front, side }: { w: number; h: number; d: number; front: React.ReactNode; side: React.ReactNode }) {
  return (
    <svg viewBox={`${(w + GAP + d) / 2 - 58} -14 116 ${h + 32}`} aria-hidden="true">
      {front}
      <g transform={`translate(${w + GAP} 0)`}>{side}</g>
      <Measure x={0} y={h + 4} length={w}/>
      <Measure x={w + GAP} y={h + 4} length={d}/>
    </svg>
  );
}

const PumpViews = ({ pump }: { pump: Pump }) => <TwoViews {...pump.mm} front={<PumpShape pump={pump}/>} side={<PumpSide pump={pump}/>}/>;

function Dimensions({ w, h, d }: { w: number; h: number; d: number }) {
  return (
    <p className="text-sm text-soft">
      <span className="block"><bdi>{w} × {h}</bdi> מ״מ</span>
      <span className="block font-medium text-ink">עובי: <bdi>{d}</bdi> מ״מ</span>
    </p>
  );
}

const CARD = { w: 85.6, h: 54, d: 0.8 };

/** Pumps next to a credit card. One pump sits beside the card; several share a row on wide screens. */
export function SizeLineup({ pumps }: { pumps: Pump[] }) {
  const several = pumps.length > 1;
  return (
    <figure className="lineup">
      <ul className={`grid grid-cols-2 items-end gap-x-2 gap-y-7 ${several ? "md:grid-cols-5" : "mx-auto max-w-lg"}`}>
        <li className={several ? "max-md:col-span-2 max-md:w-[calc(50%-.25rem)] max-md:justify-self-center" : undefined}>
          <TwoViews {...CARD} side={<rect width={CARD.d} height={CARD.h} rx=".4" fill="#f79354"/>} front={
            <>
              <rect width="85.6" height="54" rx="4" fill="#ffbf52"/>
              <path d="M29 54Q42 18 85.6 13v37q0 4-4 4" fill="#f79354"/>
              <rect x="9" y="13" width="13" height="10" rx="2" fill="#fff3c0" stroke="#e1a23b"/>
              <path d="M9 18h13m-9-5v10m5-10v10" stroke="#e1a23b"/>
              <path d="M10 32h10m5 0h10m5 0h10m5 0h10M10 42h18" stroke="#70453a" strokeWidth="2.4" strokeLinecap="round"/>
              <circle cx="68" cy="43" r="6" fill="#ed5940"/><circle cx="75" cy="43" r="6" fill="#ffdf77" opacity=".9"/>
            </>
          }/>
          <p className="mt-2 font-medium">כרטיס אשראי, להשוואה</p>
          <Dimensions {...CARD}/>
        </li>
        {pumps.map((p) => (
          <li key={p.id}>
            {several ? (
              <Link href={`/pumps/${p.id}`} className="block">
                <PumpViews pump={p}/>
                <p className="link mt-2 font-semibold"><bdi>{p.short}</bdi></p>
              </Link>
            ) : (
              <>
                <PumpViews pump={p}/>
                <p className="mt-2 font-semibold"><bdi>{p.short}</bdi></p>
              </>
            )}
            <Dimensions {...p.mm}/>
          </li>
        ))}
      </ul>
      <figcaption className="mt-6 text-sm text-soft">כל משאבה מצוירת מלפנים ומהצד. האיורים לא מראים כל פרט, אבל היחס בין הגדלים מדויק. המידות במילימטרים.</figcaption>
    </figure>
  );
}
