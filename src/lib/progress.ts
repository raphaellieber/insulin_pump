import { clinicDate } from "./dates";

/** Steps a patient goes through, in order. The first five are recorded by the site itself. */
export const STEPS = [
  { type: "created", label: "התיק נפתח" },
  { type: "sent", label: "הונפק קישור" },
  { type: "opened", label: "כניסה לחשבון" },
  { type: "started", label: "השאלון במילוי" },
  { type: "submitted", label: "השאלון התקבל" },
  { type: "discussed", label: "התקיימה שיחה", manual: true },
  { type: "chosen", label: "נבחרה משאבה" },
  { type: "ordered", label: "המשאבה הוזמנה", manual: true },
  { type: "connected", label: "המשאבה חוברה", manual: true },
  { type: "day30", label: "ביקורת אחרי 30 יום", manual: true },
] as const satisfies readonly { type: string; label: string; manual?: boolean }[];

export type StepType = (typeof STEPS)[number]["type"];

const shared = new Set(["created", "sent", "opened", "started", "submitted", "discussed", "review"]);
export function activeHistory<T extends { episode: number; type: string }>(history: T[], episode: number) {
  return history.filter((e) => shared.has(e.type) || e.episode === episode);
}

export function nextManualStep(done: ReadonlySet<string> | ReadonlyMap<string, unknown>) {
  if (!done.has("submitted")) return;
  if (!done.has("discussed")) return STEPS[5];
  if (!done.has("chosen")) return;
  if (!done.has("ordered")) return STEPS[7];
  if (!done.has("connected")) return STEPS[8];
  if (!done.has("day30")) return STEPS[9];
}

export const stepIndex = (type: string) => STEPS.findIndex((s) => s.type === type);
export const stepLabel = (type: string) =>
  type === "review" ? "בדיקה חוזרת" : (STEPS[stepIndex(type)]?.label ?? type);

/** The furthest step reached, whatever order the steps were recorded in. */
export function currentStep(types: string[]): StepType {
  const furthest = types.reduce((index, type) => Math.max(index, stepIndex(type)), 0);
  return STEPS[furthest]!.type;
}

const DAY = 86_400_000;
export const TRIAL_DAYS = 30;

/** Days left to return the pump under the 30-day trial, or null when it does not apply. */
export function trialDaysLeft(connectedAt: Date | undefined, now = new Date()): number | null {
  if (!connectedAt) return null;
  const left = TRIAL_DAYS - (Date.parse(clinicDate(now)) - Date.parse(clinicDate(connectedAt))) / DAY;
  return left >= 0 ? left : null;
}
