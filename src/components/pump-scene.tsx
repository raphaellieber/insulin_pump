/** Drawings for a day with one pump. Devices keep their real proportions, through PumpShape. */
import type { Pump } from "@/lib/pump-types";
import { PumpShape } from "./pump-shape";

const INK = "#172e48", BRAND = "#007971", MINT = "#e0f3ef", SUN = "#ffbb43", LINE = "#cbddd8", SKIN = "#f3c9ae", SKIN_LINE = "#c98f6c", SEA = "#8fd0d8";

type Props = { pump: Pump };

/** Draws the pump with its centre at x, y. */
function Device({ pump, x, y, scale = 1 }: Props & { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x - (pump.mm.w * scale) / 2} ${y - (pump.mm.h * scale) / 2}) scale(${scale})`}><PumpShape pump={pump} /></g>;
}

/** Head, arms and body, 150 wide, standing at y = 200. */
function Person({ x, swimming = false }: { x: number; swimming?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`} stroke={SKIN_LINE} strokeWidth="2">
      <path d="M-14 50V66H14V50" fill={SKIN} />
      <circle cy="34" r="23" fill={SKIN} />
      <path d="M-23 34Q-27 6 0 7T23 34Q14 20 -6 20 -18 22 -23 34Z" fill="#4a3530" stroke="none" />
      <path d="M-46 82Q-62 84 -66 112L-72 200H-50L-44 122ZM46 82Q62 84 66 112L72 200H50L44 122Z" fill={SKIN} />
      <path d="M-48 80Q-34 66 -14 64Q0 76 14 64Q34 66 48 80L44 122V200H-44V122Z" fill={swimming ? SKIN : "#fff"} stroke={swimming ? SKIN_LINE : INK} />
      <path d="M-8 34v2M8 34v2M-6 43q6 5 12 0" fill="none" stroke={INK} strokeLinecap="round" />
    </g>
  );
}

function InfusionSet({ x, y }: { x: number; y: number }) {
  return <g><circle cx={x} cy={y} r="8" fill="#fff" stroke={INK} strokeWidth="1.6" /><circle cx={x} cy={y} r="3" fill={SUN} stroke={INK} /></g>;
}

function Tube({ d }: { d: string }) {
  return <g fill="none" strokeLinecap="round"><path d={d} stroke="#fff" strokeWidth="6" /><path d={d} stroke={BRAND} strokeWidth="2.6" className="flow" /></g>;
}

/** A phone or the separate Omnipod controller. */
function Handset({ x, y, tap = false }: { x: number; y: number; tap?: boolean }) {
  return (
    <g transform={`translate(${x - 27} ${y - 50})`}>
      <rect width="54" height="100" rx="9" fill={INK} /><rect x="4" y="8" width="46" height="84" rx="4" fill="#fff" />
      <path d="M11 32q7 -2 11 -9t10 0 11 -2" fill="none" stroke={BRAND} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M12 44h30M12 52h20" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
      <g className={tap ? "pulse" : undefined}><circle cx="27" cy="73" r="11" fill={BRAND} /><path d="M27 66q6 7 0 13q-6 -6 0 -13" fill="#fff" /></g>
    </g>
  );
}

function Signal({ x, y, flip = false, color = BRAND }: { x: number; y: number; flip?: boolean; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round">
      {[0, 1, 2].map((i) => <path key={i} d={`M${i * 10} ${-7 - i * 5}q${6 + i * 2} ${7 + i * 5} 0 ${14 + i * 10}`} className="wave" style={{ animationDelay: `${i * 0.3}s` }} />)}
    </g>
  );
}

function Drop({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return <path d={`M${x} ${y - 10}q13 15 0 20q-13 -5 0 -20`} fill={BRAND} className="rise" style={{ animationDelay: `${delay}s` }} />;
}

function Wear({ pump }: Props) {
  return (
    <>
      <rect width="360" height="200" fill="#fff5e3" />
      <Person x={255} />
      {pump.tubeless
        ? <g className="pulse"><Device pump={pump} x={313} y={124} scale={0.42} /></g>
        : <><Tube d="M268 172Q292 158 276 146T240 140" /><InfusionSet x={238} y={140} /><Device pump={pump} x={270} y={178} scale={0.42} /></>}
      <circle cx="98" cy="102" r="76" fill="#fff" stroke={LINE} strokeWidth="2" />
      <Device pump={pump} x={98} y={106} />
    </>
  );
}

function Meal({ pump }: Props) {
  const handset = pump.bolusFrom.controller || pump.needsPhone;
  return (
    <>
      <rect width="360" height="200" fill="#fff5e3" />
      <circle cx="292" cy="104" r="50" fill="#fff" stroke={INK} strokeWidth="2.2" /><circle cx="292" cy="104" r="36" fill="none" stroke={LINE} strokeWidth="2" />
      <path d="M264 106a28 28 0 0 1 28 -28v28Z" fill={SUN} /><path d="M296 78a28 28 0 0 1 24 28h-24Z" fill="#e0725a" /><path d="M264 110h56a28 28 0 0 1 -56 0Z" fill="#7dbb72" />
      {handset ? (
        <><Handset x={190} y={104} tap /><Signal x={146} y={104} flip />{pump.tubeless ? <><Device pump={pump} x={78} y={92} scale={1.15} /><Drop x={78} y={146} delay={0.8} /><Drop x={78} y={172} delay={1.2} /></> : <><Tube d="M106 67Q124 40 96 34T38 62 32 146" /><InfusionSet x={32} y={150} /><Device pump={pump} x={86} y={98} scale={1.15} /></>}</>
      ) : (
        <>
          {pump.mm.h > 90 ? <Tube d="M152 18Q130 4 90 22T34 146" /> : <Tube d="M174 54Q160 20 104 28T34 146" />}<InfusionSet x={34} y={150} />
          <Device pump={pump} x={124} y={106} scale={pump.mm.h > 90 ? 1.35 : 1.5} />
          <circle cx={pump.mm.h > 90 ? 124 : 144} cy={pump.mm.h > 90 ? 137 : 118} r="12" fill={SUN} opacity=".75" className="pulse" />
        </>
      )}
    </>
  );
}

function Auto({ pump }: Props) {
  return (
    <>
      <rect width="360" height="200" fill={MINT} />
      <rect x="108" y="58" width="238" height="48" fill="#fff" opacity=".85" />
      <path d="M108 84C134 84 142 24 168 28S204 106 232 98 268 66 290 80 322 86 346 82" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" className="draw" pathLength="1" />
      {[[114, 14], [140, 30], [166, 40], [192, 24], [218, 7], [244, 9], [270, 17], [296, 14], [322, 15]].map(([x, h], i) => (
        <rect key={x} x={x} y={186 - h!} width="16" height={h} rx="3" fill={BRAND} className="grow" style={{ animationDelay: `${0.3 + i * 0.35}s` }} />
      ))}
      <Device pump={pump} x={52} y={106} scale={0.95} />
    </>
  );
}

function Water({ pump }: Props) {
  return (
    <>
      <rect width="360" height="200" fill="#e9f7fa" /><circle cx="150" cy="36" r="18" fill={SUN} />
      <Person x={235} swimming />
      {pump.tubeless ? <g className="pulse"><Device pump={pump} x={293} y={122} scale={0.42} /></g> : <InfusionSet x={222} y={140} />}
      <g className="sway"><path d="M-40 150q20 -12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V210H-40Z" fill={SEA} opacity=".72" /></g>
      <g className="sway" style={{ animationDelay: "-1.4s" }}><path d="M-40 172q20 -10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V210H-40Z" fill="#4fb0bf" opacity=".6" /></g>
      {!pump.tubeless && (
        <g>
          <path d="M0 134H128Q120 152 122 200H0Z" fill="#f4dcae" /><rect x="18" y="126" width="88" height="10" rx="4" fill="#e0725a" />
          <Device pump={pump} x={62} y={126 - pump.mm.h * 0.36} scale={0.72} />
        </g>
      )}
    </>
  );
}

function Sleep({ pump }: Props) {
  return (
    <>
      <rect width="360" height="200" fill="#1d3553" />
      <path d="M58 22a22 22 0 1 0 20 32a18 18 0 0 1 -20 -32" fill="#ffe1a0" />
      {[[120, 28], [168, 48], [214, 22], [330, 30]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="2.2" fill="#fff" className="wave" style={{ animationDelay: `${i * 0.4}s` }} />)}
      <rect x="16" y="150" width="328" height="34" rx="6" fill="#fff" /><rect x="8" y="104" width="10" height="92" rx="4" fill="#8a6a52" /><rect x="342" y="84" width="10" height="112" rx="4" fill="#8a6a52" />
      <rect x="268" y="126" width="68" height="28" rx="12" fill="#dbe9f4" />
      <g stroke={SKIN_LINE} strokeWidth="2"><circle cx="286" cy="112" r="21" fill={SKIN} /><path d="M306 104Q312 88 290 88T266 104Q284 96 306 104" fill="#4a3530" stroke="none" /><path d="M276 114q4 3 8 0" fill="none" stroke={INK} /></g>
      <path d="M20 152V128Q40 112 120 112H236Q262 112 264 134V152Z" fill="#6fb7b0" />
      {pump.tubeless
        ? <><path d="M262 128Q236 118 206 132L200 144Q232 136 258 148Z" fill={SKIN} stroke={SKIN_LINE} strokeWidth="2" /><g className="pulse"><Device pump={pump} x={228} y={128} scale={0.42} /></g><Signal x={238} y={88} color={SUN} /></>
        : <><Tube d="M206 134Q180 120 160 138T122 136" /><InfusionSet x={208} y={134} /><Device pump={pump} x={98} y={148 - pump.mm.h * 0.24} scale={0.48} /><Signal x={122} y={88} color={SUN} /></>}
    </>
  );
}

function Change({ pump }: Props) {
  return (
    <>
      <rect width="360" height="200" fill={MINT} />
      <g><rect x="290" y="62" width="40" height="66" rx="7" fill="#fff" stroke={INK} strokeWidth="2.2" /><rect x="296" y="50" width="28" height="13" rx="3" fill={SUN} stroke={INK} strokeWidth="2" /><path d="M292 92h36v28a6 6 0 0 1 -6 6h-24a6 6 0 0 1 -6 -6Z" fill="#a7dcd4" /><path d="M300 78h20" stroke={BRAND} strokeWidth="4" /></g>
      <Tube d="M288 100Q262 100 236 100" />
      <circle cx="176" cy="92" r="64" fill="#fff" />
      <path d="M176 24a68 68 0 1 1 -58 32M112 40l5 18 18 -5" fill="none" stroke={BRAND} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <Device pump={pump} x={176} y={95} scale={pump.mm.h > 90 ? 0.88 : 0.98} />
      {Array.from({ length: pump.wearDays }, (_, i) => (
        <g key={i} className="rise" style={{ animationDelay: `${0.4 + i * 0.7}s` }}>
          <rect x="24" y={30 + i * 46} width="46" height="36" rx="6" fill={i === pump.wearDays - 1 ? SUN : "#fff"} stroke={INK} strokeWidth="2" /><path d={`M24 ${40 + i * 46}h46`} stroke={INK} strokeWidth="2" />
          <text x="47" y={60 + i * 46} fontSize="16" fontWeight="600" textAnchor="middle" fill={INK}>{i + 1}</text>
        </g>
      ))}
    </>
  );
}

function Battery({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="9" y="-6" width="14" height="7" rx="2" fill={INK} /><rect width="32" height="58" rx="6" fill="#fff" stroke={INK} strokeWidth="2.4" />
      {[42, 28, 14].map((top, i) => <rect key={top} x="5" y={top - 2} width="22" height="11" rx="2" fill={BRAND} className="rise" style={{ animationDelay: `${0.3 + i * 0.6}s` }} />)}
    </g>
  );
}

function Power({ pump }: Props) {
  const cable = "M0 0Q0 26 -34 26H-90";
  return (
    <>
      <rect width="360" height="200" fill="#fff5e3" />
      {pump.power === "battery" && (
        <>
          <Device pump={pump} x={120} y={104} scale={1.35} />
          <g className="rise"><rect x="244" y="72" width="34" height="80" rx="5" fill={INK} /><rect x="244" y="72" width="34" height="24" rx="5" fill={SUN} /><rect x="254" y="64" width="14" height="9" rx="2" fill="#8298a7" /><text x="261" y="130" fontSize="17" fontWeight="700" textAnchor="middle" fill="#fff">AA</text></g>
          <path d="M232 112h-30m10 -10l-10 10 10 10" fill="none" stroke={BRAND} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="pulse" />
        </>
      )}
      {pump.power === "disposable" && (
        <>
          <Handset x={236} y={84} /><g transform="translate(236 134)" fill="none"><path d={cable} transform="scale(-1 1)" stroke={INK} strokeWidth="4" /><path d={cable} transform="scale(-1 1)" stroke={SUN} strokeWidth="2" className="flow" /></g>
          <Battery x={290} y={56} />
          <Device pump={pump} x={96} y={92} scale={1.4} /><g className="pulse"><circle cx="132" cy="138" r="16" fill={BRAND} /><path d="M124 138l6 6 11 -12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>
        </>
      )}
      {pump.power === "charge" && (pump.needsPhone ? (
        <>
          <ellipse cx="136" cy="150" rx="78" ry="18" fill={INK} /><ellipse cx="136" cy="145" rx="78" ry="18" fill="#516379" /><path d="M214 148H360" stroke={INK} strokeWidth="4" />
          <Device pump={pump} x={136} y={104} scale={1.5} />
          <path d="M200 84l-13 20h12l-7 18 18 -24h-12l8 -14Z" fill={SUN} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" className="pulse" /><Battery x={276} y={66} />
        </>
      ) : (
        <>
          <Device pump={pump} x={136} y={86} scale={1.6} /><g transform="translate(136 128)" fill="none"><path d={cable} transform="scale(-1.9 1.4)" stroke={INK} strokeWidth="3" /><path d={cable} transform="scale(-1.9 1.4)" stroke={SUN} strokeWidth="1.6" className="flow" /></g>
          <Battery x={276} y={54} />
        </>
      ))}
    </>
  );
}

const ART: Record<string, (props: Props) => React.ReactNode> = { wear: Wear, meal: Meal, auto: Auto, water: Water, sleep: Sleep, change: Change, power: Power };

export function PumpScene({ pump, id }: Props & { id: string }) {
  const Art = ART[id]!;
  return <svg viewBox="0 0 360 200" className="block h-auto w-full" aria-hidden="true"><Art pump={pump} /></svg>;
}
