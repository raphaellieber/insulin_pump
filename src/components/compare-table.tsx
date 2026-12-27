"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FACTS, type FactId, type Pump } from "@/lib/pump-types";
import { Icon } from "./icon";
import { PumpPortrait } from "./pump-shape";

/** The desktop picker occupies the corner of the sticky header, leaving the full width for facts. */
function PumpPicker({ count, children }: { count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!panel.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return (
    <div
      ref={panel}
      className="relative no-print"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="pump-picker"
        className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-mint px-1.5 whitespace-nowrap text-sm font-medium text-brand-deep hover:bg-[#d3ede5]"
        onClick={() => setOpen(!open)}
      >
        <Icon name="filters" size={18} />
        משאבות ({count})
      </button>
      <div
        id="pump-picker"
        hidden={!open}
        className="absolute start-0 top-full mt-2 max-h-[70dvh] w-64 overflow-auto rounded-2xl border border-line bg-white p-3 shadow-xl"
      >
        {children}
      </div>
    </div>
  );
}

/** Wide screens keep the pump names pinned. Phones pin the topic and repeat names alongside each fact. */
export function CompareTable({ pumps }: { pumps: Pump[] }) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [differences, setDifferences] = useState(false);
  useEffect(() => {
    if (pumps.length !== 4) return;
    try {
      const old: unknown = JSON.parse(sessionStorage.getItem("compare-hidden") ?? "[]");
      if (Array.isArray(old) && old.length < 4) setHidden(pumps.filter((p) => old.includes(p.id)).map((p) => p.id));
    } catch {}
  }, [pumps]);
  const shown = pumps.filter((p) => !hidden.includes(p.id));
  function toggle(id: string) {
    const h = hidden.includes(id) ? hidden.filter((x) => x !== id) : shown.length > 1 ? [...hidden, id] : hidden;
    setHidden(h);
    if (pumps.length === 4)
      try {
        sessionStorage.setItem("compare-hidden", JSON.stringify(h));
      } catch {}
  }

  const choices = (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-soft">אילו משאבות להציג?</legend>
      <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
        {pumps.map((p) => (
          <label
            key={p.id}
            className="flex min-h-12 cursor-pointer items-center gap-1 rounded-xl border border-line bg-surface px-1.5 text-sm hover:bg-mint has-checked:border-[#89bab4] sm:gap-2 sm:px-3"
          >
            <input
              type="checkbox"
              checked={!hidden.includes(p.id)}
              disabled={shown.length === 1 && p.id === shown[0]?.id}
              onChange={() => toggle(p.id)}
            />
            <PumpPortrait pump={p} className="h-9 w-7 shrink-0 sm:w-10" />
            <bdi className="font-medium">{p.short}</bdi>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className="grid gap-4">
      <div className="no-print md:hidden">{choices}</div>
      <label className="no-print flex items-center gap-2">
        <input
          type="checkbox"
          disabled={shown.length < 2}
          checked={differences && shown.length > 1}
          onChange={(e) => setDifferences(e.target.checked)}
        />
        רק הבדלים בין המשאבות
      </label>
      <table
        role="table"
        className="panel block w-full overflow-clip border-separate border-spacing-0 !p-0 md:table md:table-fixed"
      >
        <caption className="sr-only">השוואה בין משאבות אינסולין</caption>
        <thead
          role="rowgroup"
          className="sticky top-(--nav-height) z-10 hidden bg-surface shadow-[0_2px_0_#b6dcd5,0_6px_12px_#172e480d] md:table-header-group print:static print:shadow-none"
        >
          <tr role="row">
            <td className="w-36 p-3">
              <PumpPicker count={shown.length}>{choices}</PumpPicker>
            </td>
            {shown.map((p) => (
              <th
                role="columnheader"
                scope="col"
                  data-device={p.id}
                key={p.id}
                className="px-2 py-3 text-start text-sm font-semibold lg:px-4 lg:text-base xl:text-lg"
              >
                <Link href={`/pumps/${p.id}`} className="group flex items-center gap-2 lg:gap-3">
                  <PumpPortrait pump={p} className="h-11 w-9 shrink-0 drop-shadow-sm lg:h-12 lg:w-14" />
                  <bdi className="text-brand-deep underline decoration-[#9ec9c3] underline-offset-4 group-hover:decoration-brand">
                    {p.short}
                  </bdi>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {(Object.keys(FACTS) as FactId[])
            .filter(
              (f) =>
                !differences ||
                shown.length < 2 ||
                new Set(shown.map((p) => p.facts[f].text + (p.facts[f].verify ?? ""))).size > 1,
            )
            .map((f) => (
              <tr
                role="row"
                key={f}
                className="block border-t border-line px-4 pb-4 even:bg-[#f7fafb] first:border-t-0 md:table-row md:p-0"
              >
                <th
                  role="rowheader"
                  scope="row"
                  className="sticky top-(--nav-height) z-10 -mx-4 mb-1 block bg-mint px-4 py-2.5 text-start text-lg font-semibold text-brand-deep md:static md:m-0 md:table-cell md:border-t md:border-line md:bg-transparent md:p-4 md:align-top md:text-base print:static"
                >
                  {FACTS[f]}
                </th>
                {shown.map((p) => (
                  <td
                    role="cell"
                    key={p.id}
                    className="block py-1.5 md:table-cell md:border-t md:border-line md:p-4 md:align-top"
                  >
                    <span className="font-medium md:hidden">
                      <Link className="link" href={`/pumps/${p.id}`}>
                        <bdi>{p.short}</bdi>
                      </Link>
                      :{" "}
                    </span>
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
