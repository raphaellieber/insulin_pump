import type { Pump } from "@/lib/pump-types";

/** Simple drawing of a pump in millimetres, so every pump on a page is at the same scale. */
export function PumpShape({ pump, x = 0, y = 0 }: { pump: Pump; x?: number; y?: number }) {
  const { w, h } = pump.mm;
  const screen = pump.id === "minimed-780g" || pump.id === "tandem-tslim";
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx={pump.tubeless ? 9 : 6} fill={pump.tubeless ? "#ffffff" : "#12302f"} stroke="#12302f" strokeWidth="1" />
      {screen && <rect x={w * 0.12} y={h * 0.14} width={w * 0.62} height={h * 0.62} rx="2" fill="#dcefe8" />}
      {screen && <path d={`M${w * 0.16} ${h * 0.52} q ${w * 0.1} ${-h * 0.25} ${w * 0.22} ${-h * 0.05} t ${w * 0.3} ${-h * 0.05}`} fill="none" stroke="#0b6b63" strokeWidth="1.4" />}
      {pump.id === "tandem-mobi" && <circle cx={w / 2} cy={h / 2} r="4.5" fill="none" stroke="#f4b63f" strokeWidth="1.5" />}
      {pump.tubeless && <path d={`M${w * 0.62} 5 v ${h - 10}`} stroke="#d3dfdb" strokeWidth="1.4" />}
      {!pump.tubeless && <path d={`M${w * 0.86} 0 v -5 q 0 -5 5 -5`} fill="none" stroke="#0b6b63" strokeWidth="1.6" />}
    </g>
  );
}

const CARD = { w: 85.6, h: 54 };

/** All pumps next to a bank card, at one scale. */
export function SizeLineup({ pumps }: { pumps: Pump[] }) {
  return (
    <figure>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-5 items-end">
        <li className="col-span-2 sm:col-span-1">
          <Scaled w={CARD.w} h={CARD.h}><rect y={86 - CARD.h} width={CARD.w} height={CARD.h} rx="3.2" fill="#f4b63f" /><rect y={86 - CARD.h + 9} width={CARD.w} height="9" fill="#6b4700" opacity=".55" /></Scaled>
          <p className="mt-2 text-center font-medium">כרטיס אשראי</p>
          <p className="text-center text-sm text-soft">להשוואה</p>
        </li>
        {pumps.map((p) => (
          <li key={p.id}>
            <Scaled w={p.mm.w} h={p.mm.h}><PumpShape pump={p} y={86 - p.mm.h} /></Scaled>
            <p className="mt-2 text-center font-medium"><bdi>{p.short}</bdi></p>
            <p className="text-center text-sm text-soft"><bdi>{p.mm.w} × {p.mm.h} × {p.mm.d}</bdi> מ״מ</p>
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 text-sm text-soft">האיורים סכמטיים, אבל המידות נכונות זו ביחס לזו.</figcaption>
    </figure>
  );
}

/** Every drawing is 116 mm wide, which is what keeps the scale equal; the height follows the pump. */
function Scaled({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  return (
    <svg viewBox={`${w / 2 - 58} ${74 - h} 116 ${h + 14}`} className="mx-auto w-full max-w-44" aria-hidden="true">{children}</svg>
  );
}
