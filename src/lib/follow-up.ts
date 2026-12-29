import { clinicDate } from "./dates";
export const pageSize = 25;

export const plans = {
  later: "להחליט בהמשך",
  current: "להמשיך בטיפול הנוכחי",
  clarify: "נדרש בירור רפואי",
  training: "נדרשת הדרכה",
  issue: "קושי שדורש טיפול",
  clear: "הבירור הסתיים",
};
export const queues = {
  stale: "אין התקדמות כמה ימים",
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
export function planLabel(type: string) {
  if (type.startsWith("plan-")) return plans[type.slice(5) as keyof typeof plans];
  return milestones.find(([d]) => type === "visit-" + d)?.[1];
}
