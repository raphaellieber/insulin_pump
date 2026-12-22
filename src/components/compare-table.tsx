"use client";
import Link from "next/link";
import { PumpPortrait } from "./pump-shape";
import { useState } from "react";
import { FACTS, type FactId, type Pump } from "@/lib/pump-types";

/** A table on wide screens; on phones each row becomes a heading with one line per pump. */
export function CompareTable({ pumps }: { pumps: Pump[] }) {
  const [hidden, setHidden] = useState<string[]>([]);
  const shown = pumps.filter((p) => !hidden.includes(p.id));
  const toggle = (id: string) =>
    setHidden((h) => (h.includes(id) ? h.filter((x) => x !== id) : shown.length > 1 ? [...h, id] : h));

  return (
    <div className="grid gap-5">
      <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <legend className="mb-3 text-xl font-semibold">אילו משאבות להציג?</legend>
        {pumps.map((p) => (
          <label key={p.id} className="choice group relative flex-col justify-end !gap-2 !p-3 text-center text-sm font-semibold sm:text-base">
            <input type="checkbox" className="absolute start-3 top-3" checked={!hidden.includes(p.id)}
              disabled={shown.length === 1 && p.id === shown[0]?.id} onChange={() => toggle(p.id)} />
            <PumpPortrait pump={p} className="h-20 w-3/4 drop-shadow-md transition-transform group-hover:-translate-y-1 sm:h-24" />
            <bdi>{p.short}</bdi>
          </label>
        ))}
      </fieldset>
      <p className="md:hidden">
        לפרטים על כל משאבה: {shown.map((p, i) => <span key={p.id}>{i > 0 && ", "}<Link href={`/pumps/${p.id}`} className="link inline-block py-1"><bdi>{p.short}</bdi></Link></span>)}
      </p>
      <table role="table" className="panel block w-full overflow-clip border-separate border-spacing-0 !p-0 md:table md:table-fixed">
        <caption className="sr-only">השוואה בין משאבות אינסולין</caption>
        <thead role="rowgroup" className="hidden md:table-header-group">
          <tr role="row">
            <td className="w-36 p-4" />
            {shown.map((p) => (
              <th role="columnheader" scope="col" key={p.id} className="p-4 text-start align-bottom font-semibold lg:text-lg">
                <Link href={`/pumps/${p.id}`} className="link"><bdi>{p.short}</bdi></Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {(Object.keys(FACTS) as FactId[]).map((f) => (
            <tr role="row" key={f} className="block border-t border-line p-4 even:bg-[#f7fafb] first:border-t-0 md:table-row md:p-0">
              <th role="rowheader" scope="row" className="block pb-2 text-start text-lg font-semibold text-brand-deep md:table-cell md:border-t md:border-line md:p-4 md:align-top md:text-base">{FACTS[f]}</th>
              {shown.map((p) => (
                <td role="cell" key={p.id} className="block py-1.5 md:table-cell md:border-t md:border-line md:p-4 md:align-top">
                  <span className="font-medium md:hidden"><bdi>{p.short}</bdi>: </span>
                  {p.facts[f].text}
                  {p.facts[f].verify && <span className="tag tag-warn mt-1 ms-1 md:ms-0 md:mt-2">{p.facts[f].verify}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
