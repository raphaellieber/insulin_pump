import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PumpShape } from "@/components/pump-shape";
import { FACTS, type FactId } from "@/lib/pump-types";
import { PUMPS, REVIEWED, SENSOR_PAIRING, findPump } from "@/lib/pumps";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PUMPS.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findPump((await params).id)?.name };
}

export default async function PumpPage({ params }: Props) {
  const pump = findPump((await params).id) ?? notFound();
  return (
    <article className="wrap grid max-w-4xl gap-8">
      <Link href="/compare" className="link justify-self-start">חזרה להשוואה</Link>
      <header className="grid items-center gap-6 sm:grid-cols-[1fr_14rem]">
        <div className="grid gap-3">
          <h1><bdi>{pump.name}</bdi></h1>
          <p className="text-lg text-soft">{pump.tagline}</p>
        </div>
        <svg viewBox={`-6 -14 ${pump.mm.w + 14} ${pump.mm.h + 18}`} className="mx-auto max-h-44 w-full" aria-hidden="true"><PumpShape pump={pump} /></svg>
      </header>
      <section className="panel" aria-labelledby="sensors">
        <h2 id="sensors" className="mb-3">עם אילו חיישנים היא עובדת?</h2>
        <ul className="flex flex-wrap gap-2">
          {SENSOR_PAIRING[pump.id].map((s) => <li key={s} className="tag !text-base"><bdi>{s}</bdi></li>)}
        </ul>
        <p className="mt-3 text-sm text-soft">לפי דף הזכאות של מכבי.</p>
      </section>
      <dl className="panel grid gap-5 sm:grid-cols-2">
        {(Object.keys(FACTS) as FactId[]).filter((f) => f !== "sensor").map((f) => (
          <div key={f}>
            <dt className="font-semibold text-brand-deep">{FACTS[f]}</dt>
            <dd>
              {pump.facts[f].text}
              {pump.facts[f].verify && <span className="tag tag-warn ms-2">{pump.facts[f].verify}</span>}{" "}
              <a href={pump.facts[f].source} className="link text-sm" target="_blank" rel="noreferrer">מקור<span className="sr-only">: {FACTS[f]}</span></a>
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-soft">
        הספק בישראל: {pump.supplier.name}, <bdi>{pump.supplier.phone}</bdi>. הנתונים נאספו ב־{REVIEWED}. הצוות הרפואי עדיין לא אישר אותם.
      </p>
    </article>
  );
}
