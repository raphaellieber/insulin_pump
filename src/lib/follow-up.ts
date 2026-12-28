import { clinicDate } from "./dates";
import { currentStep } from "./progress";

export const plans = {
  later: "להחליט בהמשך",
  current: "להמשיך בטיפול הנוכחי",
  clarify: "נדרש בירור רפואי",
  training: "נדרשת הדרכה",
  issue: "קושי שדורש טיפול",
  clear: "הבירור הסתיים",
};
export const queues = {
  submitted: "לתיאום שיחה",
  clarify: "בירור רפואי",
  pending: "החלטה בהמשך",
  training: "הדרכה",
  trial: "סיום ניסיון",
  review: "בדיקה חוזרת",
  issue: "קושי פתוח",
  due: "מעקב שהגיע מועדו",
};
export type Queue = keyof typeof queues;
export const milestones = [
  [3, "ימים ראשונים"],
  [7, "שבוע"],
  [14, "שבועיים"],
  [25, "לקראת סוף הניסיון"],
  [90, "שלושה חודשים"],
] as const;
export const experiences = {
  comfort: "נוחות הנשיאה",
  confidence: "ביטחון בתפעול",
  sleep: "שינה והתראות",
  skin: "עור ומדבקות",
  control: "קריאה והפעלת הפקדים",
  surprises: "התמודדות עם קשיים בלתי צפויים",
  satisfaction: "שביעות רצון ביחס לציפיות",
};
export const ratings = { fine: "מסתדרים", support: "נדרשת עזרה", unknown: "טרם בדקנו" };
type History = { type: string; at: Date }[];
export function timeline(history: History, now = new Date()) {
  const connected = history.findLast((e) => e.type === "connected");
  if (!connected) return [];
  const start = Date.parse(clinicDate(connected.at));
  return milestones.map(([day, title]) => {
    const date = new Date(start + day * 86400000).toISOString().slice(0, 10);
    const code = "visit-" + day;
    return { date, title, code, due: date <= clinicDate(now), done: history.some((e) => e.type === code) };
  });
}
export function queueFor(history: History, needsReview: boolean, now = new Date()): Queue[] {
  const keys = new Set<Queue>();
  const step = currentStep(history.map((e) => e.type));
  if (needsReview) keys.add("review");
  // Resolving a support request must not reopen or replace a treatment decision.
  const decision = history.findLast((e) => ["plan-later", "plan-current", "chosen"].includes(e.type))?.type;
  if (step === "submitted" && !decision) keys.add("submitted");
  if (decision === "plan-later" || (step === "discussed" && decision !== "plan-current")) keys.add("pending");
  for (const code of ["clarify", "training", "issue"] as const) {
    if (history.findLast((e) => e.type === "plan-" + code || e.type === "plan-clear")?.type === "plan-" + code)
      keys.add(code);
  }
  if (step === "ordered") keys.add("training");
  const slots = timeline(history, now);
  if (slots.some((v) => v.due && !v.done)) keys.add("due");
  if (step === "connected" && slots.some((v) => v.code === "visit-25" && v.due)) keys.add("trial");
  return [...keys];
}
export function planLabel(type: string) {
  if (type.startsWith("plan-")) return plans[type.slice(5) as keyof typeof plans];
  return milestones.find(([d]) => type === "visit-" + d)?.[1];
}
