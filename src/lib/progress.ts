/** Steps a patient goes through, in order. The first five are recorded by the site itself. */
export const STEPS = [
  { type: "created", label: "נוסף למערכת" },
  { type: "sent", label: "קישור נשלח" },
  { type: "opened", label: "קישור נפתח" },
  { type: "started", label: "התחיל למלא" },
  { type: "submitted", label: "שאלון הוגש" },
  { type: "discussed", label: "נערכה שיחה", manual: true },
  { type: "chosen", label: "נבחרה משאבה" },
  { type: "ordered", label: "הוזמנה", manual: true },
  { type: "connected", label: "חובר למשאבה", manual: true },
  { type: "day30", label: "בדיקת 30 יום", manual: true },
] as const satisfies readonly { type: string; label: string; manual?: boolean }[];

export type StepType = (typeof STEPS)[number]["type"];

export const stepIndex = (type: string) => STEPS.findIndex((s) => s.type === type);
export const stepLabel = (type: string) => STEPS[stepIndex(type)]?.label ?? type;

/** The furthest step reached, whatever order the steps were recorded in. */
export function currentStep(types: string[]): StepType {
  const furthest = Math.max(0, ...types.map(stepIndex));
  return STEPS[furthest]!.type;
}

const DAY = 86_400_000;
export const TRIAL_DAYS = 30;

/** Days left to return the pump under the 30-day trial, or null when it does not apply. */
export function trialDaysLeft(connectedAt: Date | undefined, now = new Date()): number | null {
  if (!connectedAt) return null;
  const left = TRIAL_DAYS - Math.floor((now.getTime() - connectedAt.getTime()) / DAY);
  return left >= 0 ? left : null;
}

export type Attention = "submitted" | "stale" | "trial" | null;

/** What a staff member should act on now. `events` are in time order. */
export function attention(events: { type: string; at: Date }[], now = new Date()): Attention {
  const step = currentStep(events.map((e) => e.type));
  const last = (type: string) => events.findLast((e) => e.type === type)?.at;
  if (step === "submitted") return "submitted";
  if (step === "sent" || step === "opened" || step === "started") {
    const latest = events.at(-1)?.at;
    return latest && now.getTime() - latest.getTime() > 4 * DAY ? "stale" : null;
  }
  if (step === "connected") {
    const connected = last("connected");
    return connected && now.getTime() - connected.getTime() > 21 * DAY ? "trial" : null;
  }
  return null;
}
