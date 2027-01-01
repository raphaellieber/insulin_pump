import { RULES, type Finding } from "./matching";
import type { PumpId } from "./pump-types";

const preferenceRules = new Set(RULES.filter((r) => r.group === "preference").map((r) => r.id));
type Entry = { id: PumpId; findings: Finding[] };
export type Ranked = { id: PumpId; place: number; shared: boolean; good: string[]; less: string[] };

/**
 * The patient's top three (staff see every place), from the questionnaire preferences only. Every preference that the pump
 * meets adds a point and every one it does not meet takes one off. Equal scores share a place, so a
 * shared third place can list more than three pumps. A pump that is ruled out is left out.
 */
export function rankPumps(entries: Entry[]) {
  const out = (e: Entry) => e.findings.some((f) => f.kind === "block" || f.rule === "needs-phone");
  const scored = entries
    .filter((e) => !out(e))
    .map((e) => {
      const texts = (kind: Finding["kind"]) =>
        e.findings.filter((f) => f.kind === kind && preferenceRules.has(f.rule)).map((f) => f.text);
      const good = texts("plus"), less = texts("minus");
      return { id: e.id, good, less, score: good.length - less.length };
    });
  // Keep the explanation short: first the reasons that fewer of the other pumps share.
  const brief = (key: "good" | "less", texts: string[], limit: number) => {
    const shared = (text: string) => scored.filter((x) => x[key].includes(text)).length;
    return [...texts].sort((a, b) => shared(a) - shared(b)).slice(0, limit);
  };
  const placed = scored
    .map(({ score, ...e }): Ranked => ({
      id: e.id,
      good: brief("good", e.good, 3),
      less: brief("less", e.less, 2),
      place: 1 + scored.filter((x) => x.score > score).length,
      shared: scored.filter((x) => x.score === score).length > 1,
    }))
    .sort((a, b) => a.place - b.place);
  return {
    ranked: placed.filter((e) => e.place <= 3),
    /** Every pump that is not ruled out, for the staff view. */
    placed,
    /** False when the answers do not separate the pumps, so there is nothing to rank. */
    decided: new Set(scored.map((e) => e.score)).size > 1 || scored.length === 1,
    noPhone: entries.filter((e) => e.findings.some((f) => f.rule === "needs-phone")).map((e) => e.id),
  };
}
