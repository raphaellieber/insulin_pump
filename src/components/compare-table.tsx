"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { FACTS, type FactId, type Pump } from "@/lib/pump-types";
import type { TopicId } from "@/lib/guide-types";
import { Icon } from "./icon";
import { PumpPortrait } from "./pump-shape";

const guideSections: Partial<Record<FactId, TopicId | "size" | "facts">> = {
  tubing: "wear",
  control: "phone",
  automation: "auto",
  extended: "extended",
  water: "water",
  power: "power",
  size: "size",
  age: "kids",
  sensor: "facts",
  data: "phone",
};

function guideLink(id: string, topic: string) {
  const section = Object.hasOwn(guideSections, topic) ? guideSections[topic as FactId] : undefined;
  return "/pumps/" + id + (section ? "#" + section : "");
}

const terms: Partial<Record<FactId, string>> = {
  tubing: "סט עירוי הוא הצינורית והחלק שמחבר אותה לגוף.",
  sensor: "חיישן סוכר מודד את רמת הסוכר לאורך היום והלילה ושולח את הנתונים למשאבה.",
  extended: "בולוס הוא מנת אינסולין נוספת, למשל לארוחה. בבולוס ממושך מקבלים את המנה בהדרגה.",
  automation: "במצב אוטומטי המשאבה מתאימה את כמות האינסולין לפי נתוני חיישן הסוכר.",
};

/** The desktop picker occupies the corner of the sticky header, leaving the full width for facts. */
function PumpPicker({ count, children }: { count: number; children: React.ReactNode }) {
  const id = useId();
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
        aria-controls={id}
        className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-mint px-1.5 whitespace-nowrap text-sm font-medium text-brand-deep hover:bg-[#d3ede5]"
        onClick={() => setOpen(!open)}
      >
        <Icon name="filters" size={18} />
        בחירת משאבות ({count})
      </button>
      <div
        id={id}
        hidden={!open}
        className="absolute z-20 end-0 md:end-auto md:start-0 top-full mt-2 max-h-[70dvh] w-[min(22rem,calc(100vw-2rem))] md:w-64 overflow-auto rounded-2xl border border-line bg-white p-3 shadow-xl"
      >
        {children}
        <button
          type="button"
          className="btn btn-main mt-3 w-full"
          onClick={() => {
            setOpen(false);
            button.current?.focus();
          }}
        >
          סיום הבחירה
        </button>
      </div>
    </div>
  );
}

/** Wide screens keep the pump names pinned. Phones pin the topic and repeat names alongside each fact. */
export function CompareTable({
  pumps,
  heading = false,
  fixed = false,
  initialTopic,
}: {
  pumps: Pump[];
  heading?: boolean;
  fixed?: boolean;
  initialTopic?: string;
}) {
  const [topic, setTopic] = useState(
    initialTopic && (Object.hasOwn(FACTS, initialTopic) || initialTopic === "all") ? initialTopic : "daily",
  );
  const selector = useRef<HTMLSelectElement>(null);
  const daily: FactId[] = ["tubing", "control", "sensor", "water", "power"];
  const topics = fixed || topic === "all" ? (Object.keys(FACTS) as FactId[]) : topic === "daily" ? daily : [topic as FactId];
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    if (!heading) return;
    try {
      const old: unknown = JSON.parse(sessionStorage.getItem("compare-hidden") ?? "[]");
      if (Array.isArray(old) && old.length < 4) setHidden(pumps.filter((p) => old.includes(p.id)).map((p) => p.id));
    } catch {}
  }, [heading, pumps]);
  const shown = pumps.filter((p) => !hidden.includes(p.id));
  function changeModels(h: string[]) {
    setHidden(h);
    if (heading)
      try {
        sessionStorage.setItem("compare-hidden", JSON.stringify(h));
      } catch {}
  }

  const choices = (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-soft">אילו משאבות להציג?</legend>
      <div className="grid grid-cols-1 gap-1.5 min-[370px]:grid-cols-2 md:grid-cols-1">
        {pumps.map((p) => (
          <label
            key={p.id}
            className="flex min-h-12 cursor-pointer items-center gap-1 rounded-xl border border-line bg-surface px-1.5 text-sm hover:bg-mint has-checked:border-[#89bab4] sm:gap-2 sm:px-3"
          >
            <input
              type="checkbox"
              checked={!hidden.includes(p.id)}
              disabled={shown.length === 1 && p.id === shown[0]?.id}
              onChange={() => changeModels(hidden.includes(p.id) ? hidden.filter((x) => x !== p.id) : [...hidden, p.id])}
            />
            <PumpPortrait pump={p} className="h-9 w-7 shrink-0 sm:w-10" />
            <bdi className="font-medium">{p.short}</bdi>
          </label>
        ))}
      </div>
      {shown.length === 1 && (
        <p role="status" className="mt-2 text-sm">
          צריך להשאיר לפחות משאבה אחת. כדי להחליף אותה, בחרו קודם משאבה נוספת.
        </p>
      )}
    </fieldset>
  );

  return (
    <div className="grid min-w-0 gap-4">
      {fixed ? null : heading ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1>השוואה בין המשאבות</h1>
          <p className="hidden text-sm text-soft md:block">ארבע מערכות היברידיות שבהסכם עם מכבי</p>
          <div className="model-picker relative z-20 shrink-0 md:hidden">
            <PumpPicker count={shown.length}>{choices}</PumpPicker>
          </div>
        </div>
      ) : (
        <div className="no-print md:hidden">{choices}</div>
      )}
      {!fixed && (
        <div className="no-print flex flex-wrap items-center gap-x-5 gap-y-2">
          <label className="flex min-w-0 flex-wrap items-center gap-2 font-medium">
            מה להשוות?
            <select
              ref={selector}
              className="max-w-full min-h-11"
              value={topic}
              onChange={(event) => {
                const next = event.target.value;
                setTopic(next);
                if (heading) window.history.replaceState(null, "", next === "daily" ? "/compare" : "/compare?topic=" + next);
              }}
            >
              <option value="daily">חיי היום־יום</option>
              {(Object.keys(FACTS) as FactId[]).map((key) => (
                <option value={key} key={key}>
                  {FACTS[key]}
                </option>
              ))}
              <option value="all">כל הנתונים</option>
            </select>
          </label>
          {hidden.length > 0 && (
            <button className="link min-h-11" onClick={() => changeModels([])}>
              הצגת כל המשאבות
            </button>
          )}
        </div>
      )}
      {heading && topic === "daily" && <p className="text-soft">מוצגים חמישה נושאים. אפשר לבחור גם נושא אחד.</p>}
      <table role="table" className="panel block w-full border-separate border-spacing-0 !p-0 md:table md:table-fixed">
        <caption className="sr-only">השוואה בין משאבות אינסולין</caption>
        <thead
          role="rowgroup"
          className="sticky top-(--nav-height) z-10 hidden bg-surface shadow-[0_2px_0_#b6dcd5,0_6px_12px_#172e480d] md:table-header-group print:static print:shadow-none"
        >
          <tr role="row">
            <td className="w-36 px-3 py-2">{fixed ? "מאפיין" : <PumpPicker count={shown.length}>{choices}</PumpPicker>}</td>
            {shown.map((p) => (
              <th
                role="columnheader"
                scope="col"
                data-device={p.id}
                key={p.id}
                className="px-2 py-2 text-start text-sm font-semibold lg:px-4 lg:text-base xl:text-lg"
              >
                <Link href={guideLink(p.id, fixed ? "all" : topic)} className="group flex items-center gap-2 lg:gap-3">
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
          {topics.map((f) => (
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
                <div className="flex items-center justify-between gap-2">
                  {FACTS[f]}
                  {heading && (
                    <button
                      type="button"
                      className="link shrink-0 text-sm min-h-11 md:hidden no-print"
                      onClick={() => {
                        selector.current?.focus({ preventScroll: true });
                        selector.current?.scrollIntoView({ block: "center", behavior: "instant" });
                      }}
                    >
                      שינוי נושא
                    </button>
                  )}
                </div>
                {heading && terms[f] && <span className="block text-sm font-normal text-ink">{terms[f]}</span>}
                {heading && f === "sensor" && (
                  <Link href="/sensors" className="link inline-block py-1 text-sm font-medium">
                    להשוואת חיישנים
                  </Link>
                )}
              </th>
              {shown.map((p) => (
                <td role="cell" key={p.id} className="block py-1.5 md:table-cell md:border-t md:border-line md:p-4 md:align-top">
                  <span className="font-medium md:hidden">
                    <Link className="link inline-flex min-h-11 items-center" href={guideLink(p.id, f)}>
                      <bdi>{p.short}</bdi>
                      <span className="sr-only"> · במדריך בנושא {FACTS[f]}</span>
                    </Link>
                    :{" "}
                  </span>
                  {heading && topic === "daily" && f === "tubing" ? (
                    <details className="inline-details">
                      <summary className="cursor-pointer font-medium">
                        {p.tubeless ? "בלי צינורית" : "עם צינורית"}{" "}
                        <span className="text-sm text-brand underline">
                          חיבור והחלפה<span className="sr-only"> · {p.short}</span>
                        </span>
                      </summary>
                      <p>{p.facts[f].text}</p>
                    </details>
                  ) : (
                    p.facts[f].text
                  )}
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
