import { matchPumps, RULES_VERSION, type Match } from "./matching";
import type { ClinicalFacts } from "./clinical";
import type { Answers } from "./questions";

export const EVIDENCE_VERSION = "IL-2026-12-28.3";
export type Report = {
  version: string;
  evidence: string;
  questionnaire: number;
  evaluated: string;
  entries: (Omit<Match, "pump"> & { id: Match["pump"]["id"]; rank: number | null })[];
};

export function makeReport(clinical: ClinicalFacts, birth: string, answers: Answers, date = new Date()): Report {
  const matches = matchPumps(clinical, birth, answers, date);
  return {
    version: RULES_VERSION,
    evidence: EVIDENCE_VERSION,
    questionnaire: 2,
    evaluated: date.toISOString(),
    entries: matches.map(({ pump, ...m }) => ({
      ...m,
      id: pump.id,
      rank: m.level === "fits" ? 1 + matches.filter((r) => r.level === "fits" && r.score > m.score).length : null,
    })),
  };
}
// Include the entire group at the cut-off, regardless of catalog order.
export function comparisonEntries(entries: Report["entries"]) {
  return entries.filter((entry) => entry.rank !== null && entry.rank <= 2);
}

export function isCurrent(result: { revision: number; report: Report }, revision: number) {
  return result.revision === revision && result.report.version === RULES_VERSION && result.report.evidence === EVIDENCE_VERSION;
}
