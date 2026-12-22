"use client";
import Link from "next/link";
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
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 font-medium">אילו משאבות להציג?</legend>
        {pumps.map((p) => (
          <label key={p.id} className="choice !min-h-11 !py-2">
            <input type="checkbox" checked={!hidden.includes(p.id)} onChange={() => toggle(p.id)} /><bdi>{p.short}</bdi>
          </label>
        ))}
      </fieldset>
      <p className="md:hidden">
        לפרטים על כל משאבה: {shown.map((p, i) => <span key={p.id}>{i > 0 && ", "}<Link href={`/pumps/${p.id}`} className="link inline-block py-1"><bdi>{p.short}</bdi></Link></span>)}
      </p>
      <table role="table" className="panel block w-full border-separate border-spacing-0 !p-0 md:table md:table-fixed">
        <caption className="sr-only">השוואה בין משאבות אינסולין</caption>
        <thead role="rowgroup" className="hidden md:table-header-group">
          <tr role="row">
            <td className="w-36 p-4" />
            {shown.map((p) => (
              <th role="columnheader" scope="col" key={p.id} className="p-4 text-start align-bottom text-lg font-semibold">
                <Link href={`/pumps/${p.id}`} className="link"><bdi>{p.short}</bdi></Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {(Object.keys(FACTS) as FactId[]).map((f) => (
            <tr role="row" key={f} className="block border-t border-line p-4 first:border-t-0 md:table-row md:p-0">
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
