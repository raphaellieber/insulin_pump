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

export function nextManualStep(done: ReadonlySet<string> | ReadonlyMap<string, unknown>) {
  return STEPS.find((step, i) => "manual" in step && !done.has(step.type) && done.has(STEPS[i - 1]!.type));
}

export const stepIndex = (type: string) => STEPS.findIndex((s) => s.type === type);
export const stepLabel = (type: string) => type==="review" ? "בדיקה חוזרת" : STEPS[stepIndex(type)]?.label ?? type;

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
