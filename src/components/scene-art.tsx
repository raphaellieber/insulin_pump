/** Drawings for the narrated lesson. Motion is CSS only and stops when the lesson is paused. */
const INK = "#12302f", BRAND = "#0b6b63", MINT = "#dcefe8", SUN = "#f4b63f", LINE = "#d3dfdb";

function Torso() {
  return <path d="M70 200 V120 Q70 70 120 66 V52 A24 24 0 1 1 156 52 V66 Q206 70 206 120 V200 Z" fill="#fff" stroke={INK} strokeWidth="2.5" />;
}

export function SceneArt({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 360 200" className="block h-auto w-full" aria-hidden="true">
      <rect width="360" height="200" fill={MINT} />
      {id === "body" && (
        <>
          <line x1="30" x2="330" y1="165" y2="165" stroke={INK} strokeWidth="2" />
          <path d="M30 165 V145 H330 V165 Z" fill={BRAND} opacity=".35" />
          {[85, 180, 275].map((x, i) => (
            <g key={x}>
              <path d={`M${x - 26} 146 Q${x - 10} 60 ${x} 60 Q${x + 12} 60 ${x + 30} 146 Z`} fill={BRAND} className="grow" style={{ animationDelay: `${i * 0.8}s` }} />
              <circle cx={x} cy="34" r="13" fill="#fff" stroke={INK} strokeWidth="1.5" /><circle cx={x} cy="34" r="7.5" fill={SUN} />
              <path d={`M${x - 21} 22 v24 M${x - 24} 22 v7 q3 4 6 0 v-7 M${x + 21} 46 v-24 q-5 5 0 14`} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
            </g>
          ))}
        </>
      )}
      {id === "pump" && (
        <>
          <rect x="40" y="55" width="92" height="66" rx="9" fill={INK} /><rect x="52" y="67" width="52" height="42" rx="3" fill={MINT} />
          <rect x="0" y="150" width="360" height="50" fill="#f3c9ae" /><rect x="0" y="150" width="360" height="7" fill="#e0ab8a" />
          <path d="M132 82 C200 70 210 120 252 136" fill="none" stroke="#fff" strokeWidth="7" />
          <path d="M132 82 C200 70 210 120 252 136" fill="none" stroke={BRAND} strokeWidth="3.5" className="flow" />
          <rect x="232" y="136" width="48" height="14" rx="6" fill="#fff" stroke={INK} strokeWidth="2" />
          <path d="M256 150 v24" stroke={BRAND} strokeWidth="4" /><circle cx="256" cy="184" r="5" fill={BRAND} className="pulse" />
        </>
      )}
      {id === "types" && (
        <>
          <g transform="translate(142 0)"><Torso /><rect x="150" y="150" width="34" height="24" rx="4" fill={INK} /><path d="M150 160 Q118 160 116 136" fill="none" stroke={BRAND} strokeWidth="3" className="flow" /><rect x="108" y="126" width="16" height="10" rx="4" fill={SUN} stroke={INK} /></g>
          <g transform="translate(-54 0)"><Torso /><rect x="72" y="104" width="26" height="34" rx="8" fill="#fff" stroke={INK} strokeWidth="2.5" className="pulse" /><path d="M89 108 v26" stroke={LINE} strokeWidth="2" /></g>
        </>
      )}
      {id === "sensor" && (
        <>
          <g transform="translate(-20 0)"><Torso /><ellipse cx="186" cy="112" rx="13" ry="10" fill="#fff" stroke={INK} strokeWidth="2.5" /></g>
          {[0, 1, 2].map((i) => <path key={i} d={`M${192 + i * 16} ${98 - i * 8} q ${12 + i * 3} ${14 + i * 8} 0 ${28 + i * 16}`} fill="none" stroke={BRAND} strokeWidth="3.5" className="wave" style={{ animationDelay: `${i * 0.35}s` }} />)}
          <rect x="260" y="78" width="80" height="60" rx="8" fill={INK} /><rect x="270" y="88" width="48" height="40" rx="3" fill={MINT} /><path d="M274 116 q8 -18 18 -8 t22 -6" fill="none" stroke={BRAND} strokeWidth="2.5" />
        </>
      )}
      {id === "loop" && (
        <>
          <rect x="24" y="72" width="312" height="52" fill="#fff" opacity=".8" />
          <text x="330" y="66" fontSize="12" fill={INK} textAnchor="start" direction="rtl">טווח המטרה</text>
          <path d="M24 98 C60 98 70 40 104 44 S150 118 186 110 S236 78 262 96 S310 100 336 98" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" className="draw" pathLength="1" />
          {[[58, 14], [92, 34], [126, 30], [160, 12], [194, 7], [228, 13], [262, 17], [296, 14]].map(([x, h], i) => (
            <rect key={x} x={x} y={184 - h!} width="16" height={h} rx="3" fill={BRAND} className="grow" style={{ animationDelay: `${0.3 + i * 0.35}s` }} />
          ))}
        </>
      )}
      {id === "you" && (
        <>
          <g><circle cx="290" cy="95" r="40" fill="#fff" stroke={INK} strokeWidth="2.5" /><path d="M268 100 h44 a22 22 0 0 1 -44 0 Z" fill={SUN} stroke={INK} strokeWidth="2" /><path d="M278 88 q4 -8 0 -14 M292 88 q4 -8 0 -14" fill="none" stroke={BRAND} strokeWidth="3" className="wave" /></g>
          <g><circle cx="180" cy="95" r="40" fill="#fff" stroke={INK} strokeWidth="2.5" /><path d="M200 95 a20 20 0 1 1 -7 -15 M196 70 v12 h-12" fill="none" stroke={BRAND} strokeWidth="4" strokeLinecap="round" className="turn" /></g>
          <g><circle cx="70" cy="95" r="40" fill="#fff" stroke={INK} strokeWidth="2.5" /><path d="M70 72 L94 114 H46 Z" fill={SUN} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" className="pulse" /><path d="M70 86 v14 M70 106 v2" stroke={INK} strokeWidth="3.5" strokeLinecap="round" /></g>
        </>
      )}
      {id === "choose" && (
        <>
          {[62, 298].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy="84" r="20" fill="#fff" stroke={INK} strokeWidth="2.5" />
              <path d={`M${x - 38} 200 v-44 a38 38 0 0 1 76 0 v44 Z`} fill={i ? BRAND : "#fff"} stroke={INK} strokeWidth="2.5" />
            </g>
          ))}
          <rect x="125" y="40" width="110" height="126" rx="8" fill="#fff" stroke={INK} strokeWidth="2.5" />
          <rect x="158" y="32" width="44" height="16" rx="5" fill={SUN} stroke={INK} strokeWidth="2" />
          {[74, 104, 134].map((y, i) => (
            <g key={y} className="rise" style={{ animationDelay: `${0.4 + i * 0.7}s` }}>
              <path d={`M142 ${y} h48`} stroke={LINE} strokeWidth="6" strokeLinecap="round" />
              <path d={`M204 ${y} l5 6 l10 -13`} fill="none" stroke={BRAND} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
