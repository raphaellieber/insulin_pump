import { clinicDate } from "./dates";
import { PUMPS } from "./pumps";
import { matchPumps, RULES_VERSION, type Match } from "./matching";
import type { ClinicalFacts } from "./clinical";
import { QUESTIONNAIRE_VERSION, type Answers } from "./questions";

export const EVIDENCE_VERSION = "IL-2027-01-01.1";
export type Report = {
  version: string;
  evidence: string;
  questionnaire: number;
  evaluated: string;
  reviewOn: string | null;
  entries: (Omit<Match, "pump"> & { id: Match["pump"]["id"]; rank: number | null })[];
};

export function makeReport(clinical: ClinicalFacts, birth: string, answers: Answers, date = new Date()): Report {
  const matches = matchPumps(clinical, birth, answers, date);
  return {
    version: RULES_VERSION,
    evidence: EVIDENCE_VERSION,
    questionnaire: QUESTIONNAIRE_VERSION,
    evaluated: date.toISOString(),
    reviewOn:
      [18, ...PUMPS.map((p) => p.minAge)]
        .map((age) => String(Number(birth.slice(0, 4)) + age) + birth.slice(4))
        .filter((day) => day > clinicDate(date))
        .sort()[0] ?? null,
    entries: matches.map(({ pump, ...m }) => ({
      ...m,
      id: pump.id,
      rank: null, // Pre-v4 snapshots can contain a numeric rank.
    })),
  };
}
// Include the entire group at the cut-off, regardless of catalog order.
export function comparisonEntries(entries: Report["entries"]) {
  return entries.filter((entry) => entry.rank !== null && entry.rank <= 2);
}

export function isCurrent(
  result: { revision: number; report: Pick<Report, "version" | "evidence" | "questionnaire" | "reviewOn"> },
  revision: number,
  now = new Date(),
) {
  const { report } = result;
  return (
    (report.reviewOn === null || report.reviewOn > clinicDate(now)) &&
    result.revision === revision &&
    report.version === RULES_VERSION &&
    report.evidence === EVIDENCE_VERSION &&
    report.questionnaire === QUESTIONNAIRE_VERSION
  );
}
