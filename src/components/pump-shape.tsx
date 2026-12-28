import Link from "next/link";
import { useId } from "react";
import type { Pump } from "@/lib/pump-types";

/** Schematic cases are drawn in millimetres. Connectors sit above the case. */
export function PumpShape({ pump }: { pump: Pump }) {
  const { w, h } = pump.mm;
  const finish = useId();
  const mini = pump.id === "minimed-780g";
  const mobi = pump.id === "tandem-mobi";
  return (
    <g>
      <defs>
        <linearGradient id={finish} x2=".85" y2="1">
          <stop stopColor={pump.tubeless ? "#fff" : "#54575c"} />
          <stop offset=".55" stopColor={pump.tubeless ? "#f7f8f6" : "#17191e"} />
          <stop offset="1" stopColor={pump.tubeless ? "#ccd5d9" : "#060708"} />
        </linearGradient>
      </defs>
      {mini && (
        <g>
          <rect x="3" y="-10" width="20" height="13" rx="3" fill={`url(#${finish})`} />
          <path d="M6 -8v7m3-8v8m9-8v8" stroke="#606062" strokeWidth="1.4" />
          <path d="M22 -3L45 0H22" fill="#131415" />
        </g>
      )}
      {mobi && (
        <g>
          <rect x="35" y="-6" width="9" height="9" rx="2" fill="#bdcdd9" stroke="#768894" />
          <path d="M39 -6v-7M36 -2h7" fill="none" stroke="#8298a7" strokeWidth="1.8" />
        </g>
      )}
      {!pump.tubeless && !mini && !mobi && <rect x="8" y="-2" width="15" height="4" rx="1.6" fill="#858685" />}
      <rect
        width={w}
        height={h}
        rx={pump.tubeless ? 13 : 7}
        fill={`url(#${finish})`}
        stroke={pump.tubeless ? "#93a4b0" : "#182334"}
        strokeWidth=".8"
      />
      {pump.tubeless && (
        <>
          <rect x="2" y="2" width="35" height="47" rx="11" stroke="white" strokeWidth="1.3" fill="none" />
          <path d="M2 17Q20 13 37 17" stroke="#c2cdd4" fill="none" />
          <rect x="15" y="6" width="9" height="3" rx="1.5" fill="#9daebc" />
          <path d="M9 33v-9" stroke="white" strokeLinecap="round" strokeWidth="3" />
        </>
      )}
      {mini && (
        <>
          <rect x="3" y="3" width="52" height="51" rx="4" fill="black" stroke="#35373a" />
          <path d="M8 9h6m2 0h3" stroke="#72e469" strokeWidth="2.5" />
          <path d="M44 9h6M34 49h15" stroke="#fff" strokeWidth="1.5" />
          <path d="M29 13l14 4Q43 36 29 44 15 36 15 17Z" stroke="#44c4cf" strokeWidth="1.2" fill="#163e46" />
          <text x="29" y="31" fontSize="9" fontWeight="600" fill="#fff" textAnchor="middle">
            124
          </text>
          <rect x="14" y="62" width="30" height="30" rx="8" transform="rotate(45 29 77)" stroke="#888" fill="#0b0c10" />
          <circle cx="29" cy="77" r="6.6" fill="white" stroke="#777" strokeWidth="1.6" />
          <circle cx="29" cy="77" r="1.7" stroke="#333" fill="none" strokeWidth="1.1" />
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M26 64l3-3 3 3" transform={`rotate(${a} 29 77)`} fill="none" stroke="#eee" strokeWidth="1.6" />
          ))}
          <path d="M50 57l4 4-4 4-4-4zM6 59h5v5H7m0-3-2-2 2-2" stroke="#ddd" strokeWidth="1.3" fill="none" />
          <circle cx="7" cy="70" r="1" fill="#b83332" />
        </>
      )}
      {!mobi && !mini && !pump.tubeless && (
        <>
          <rect x="1" y="1" width="77.5" height="48.8" rx="6" stroke="#b7bdc1" strokeWidth="1.2" fill="#08090c" />
          <rect x="5" y="6" width="61" height="39" rx="2" fill="#17191a" />
          <path d="M7 9h9" stroke="#82ce51" strokeWidth="2.4" />
          <path d="M55 9h8" stroke="#67cde8" strokeWidth="2.4" />
          <path d="M6 19h41v11H6z" fill="#273429" />
          <path
            d="M7 27q6 -1 9 -6t9 0 10 2 10 -4"
            fill="none"
            stroke="#fff"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeDasharray=".55 2.1"
          />
          <text x="56" y="25" fontSize="6.7" fontWeight="600" textAnchor="middle" fill="#aedd62">
            124
          </text>
          <path d="M6 39h59" stroke="#313536" strokeWidth="7" />
          <text x="20" y="40.5" fontSize="4" textAnchor="middle" fill="#ffd68e">
            OPTIONS
          </text>
          <text x="50" y="40.5" fontSize="4" textAnchor="middle" fill="#6cddff">
            BOLUS
          </text>
          <rect x="68" y="22" width="8" height="6" rx="1" fill="#8e9092" />
          <path d="M69 23.5h6M72 24v3" stroke="#111" strokeWidth="1.5" />
        </>
      )}
      {mobi && (
        <>
          <rect x="28" y="0" width="23" height="19" rx="3" fill="#ced6d9" fillOpacity=".78" stroke="#90959c" strokeWidth=".7" />
          <path d="M31 2v11h17V2M30 15h19" stroke="#767b81" strokeWidth="1" fill="none" />
          <path d="M30 5h15" stroke="white" strokeWidth="1.3" />
          <rect x="1" y="7" width="4.3" height="14" rx="2.1" fill="#4b4c53" stroke="#a3a5a8" strokeWidth=".7" />
          <circle className="light-a" cx="8" cy="4" r="1.3" fill="#bbc8ce" />
          <circle className="light-b" cx="13" cy="4" r="1.3" fill="#bbc8ce" />
          <path d="M6 31h38" stroke="#232427" strokeWidth=".8" />
        </>
      )}
    </g>
  );
}

export function PumpPortrait({ pump, className }: { pump: Pump; className: string }) {
  return (
    <svg viewBox={`-6 -14 ${pump.mm.w + 12} ${pump.mm.h + 18}`} className={className} aria-hidden="true">
      <PumpShape pump={pump} />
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
          <stop stopColor={pump.tubeless ? "#fff" : "#516379"} />
          <stop offset="1" stopColor={pump.tubeless ? "#dfe5e7" : "#111a27"} />
        </linearGradient>
      </defs>
      {pump.tubeless ? (
        <>
          <path d={`M${d - 0.7} -2.5v${h + 5}`} stroke="#d9b99f" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d={`M7 0H${d - 4.4}q3 0 3 3V${h - 3}q0 3 -3 3H7Q.4 ${h - 1} .4 ${h - 11}V11Q.4 1 7 0Z`}
            fill={`url(#${finish})`}
            stroke="#93a4b0"
            strokeWidth=".8"
          />
          <path d={`M${d - 5} .6V${h - 0.6}`} stroke="#b4c1ca" strokeWidth=".7" />
          <path d={`M3.6 13V${h - 22}`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x={d / 2 - 3} y="-5" width="6" height="6" rx="1.5" fill="#708699" />
          <path d={`M${d / 2} -5v-6`} stroke="#8298a7" strokeWidth="1.8" strokeLinecap="round" />
          <rect width={d} height={h} rx="4" fill={`url(#${finish})`} stroke="#182334" strokeWidth=".8" />
          <path d={`M2.4 5V${h - 5}`} stroke="#8ba0b2" strokeWidth="1" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

/** A dimension line with its length in millimetres. */
function Measure({ x, y, length }: { x: number; y: number; length: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0v4M${length} 0v4M0 2H${length}`} stroke="#007971" strokeWidth=".9" fill="none" />
      <text x={length / 2} y="12.5" fontSize="8" fontWeight="500" textAnchor="middle" fill="#007971">
        {length}
      </text>
    </g>
  );
}

function HeightMeasure({ h }: { h: number }) {
  return (
    <g transform="translate(-11 0)" data-dimension="height">
      <path d={`M-2 0h4M0 0V${h / 2 - 6}M0 ${h / 2 + 6}V${h}M-2 ${h}h4`} stroke="#007971" strokeWidth=".9" fill="none" />
      <text y={h / 2 + 2.8} fontSize="8" fontWeight="500" textAnchor="middle" fill="#007971">
        {h}
      </text>
    </g>
  );
}

const GAP = 11;

/** Front and side views together. Every drawing has a 132 mm wide viewBox, so all share one scale. */
function TwoViews({ w, h, d, front, side }: { w: number; h: number; d: number; front: React.ReactNode; side: React.ReactNode }) {
  return (
    <svg viewBox={`${(w + GAP + d) / 2 - 75} -14 132 ${h + 34}`} aria-hidden="true">
      <HeightMeasure h={h} />
      {front}
      <g transform={`translate(${w + GAP} 0)`}>{side}</g>
      <Measure x={0} y={h + 4} length={w} />
      <Measure x={w + GAP} y={h + 4} length={d} />
    </svg>
  );
}

const PumpViews = ({ pump }: { pump: Pump }) => (
  <TwoViews {...pump.mm} front={<PumpShape pump={pump} />} side={<PumpSide pump={pump} />} />
);

function Dimensions({ w, h, d }: { w: number; h: number; d: number }) {
  return (
    <p className="text-sm text-soft">
      <span className="block">
        רוחב <bdi>{w}</bdi> מ״מ
      </span>
      <span className="block">
        גובה <bdi>{h}</bdi> מ״מ
      </span>
      <span className="block font-medium text-ink">
        עובי <bdi>{d}</bdi> מ״מ
      </span>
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
          <TwoViews
            {...CARD}
            side={<rect width={CARD.d} height={CARD.h} rx=".4" fill="#f79354" />}
            front={
              <>
                <rect width="85.6" height="54" rx="4" fill="#ffbf52" />
                <path d="M29 54Q42 18 85.6 13v37q0 4-4 4" fill="#f79354" />
                <rect x="9" y="13" width="13" height="10" rx="2" fill="#fff3c0" stroke="#e1a23b" />
                <path d="M9 18h13m-9-5v10m5-10v10" stroke="#e1a23b" />
                <path d="M10 32h10m5 0h10m5 0h10m5 0h10M10 42h18" stroke="#70453a" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="68" cy="43" r="6" fill="#ed5940" />
                <circle cx="75" cy="43" r="6" fill="#ffdf77" opacity=".9" />
              </>
            }
          />
          <p className="mt-2 font-medium">כרטיס אשראי, להשוואה</p>
          <Dimensions {...CARD} />
        </li>
        {pumps.map((p) => (
          <li key={p.id}>
            {several ? (
              <Link href={`/pumps/${p.id}`} className="block">
                <PumpViews pump={p} />
                <p className="link mt-2 font-semibold">
                  <bdi>{p.short}</bdi>
                </p>
              </Link>
            ) : (
              <>
                <PumpViews pump={p} />
                <p className="mt-2 font-semibold">
                  <bdi>{p.short}</bdi>
                </p>
              </>
            )}
            <Dimensions {...p.mm} />
          </li>
        ))}
      </ul>
    </figure>
  );
}
