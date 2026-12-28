import { z } from "zod";
import { PUMPS } from "./pumps";
import { FACTS, type FactId } from "./pump-types";
import { systems } from "./systems";
import { GUIDES } from "./guides";
import { TOPICS, type TopicId } from "./guide-types";
import { RULES } from "./matching";
import { clinicDate } from "./dates";
import { coverage } from "./israel";
import records from "./review-signoffs.json";

export const signoff = z.object({
  status: z.enum(["approved", "hold"]),
  reviewerRef: z.string().trim().min(1),
  date: z.iso.date(),
  next: z.iso.date(),
  section: z.string().trim().min(1),
  localScope: z.string().trim().min(1),
  digest: z.string().length(64),
});
const register = z.record(z.string(), signoff).parse(records);
export function state(
  entry: z.infer<typeof signoff> | undefined,
  digest: string,
  today = clinicDate(),
): "hold" | "expired" | "changed" | "approved" {
  if (!entry || entry.status === "hold") return "hold";
  if (entry.digest !== digest) return "changed";
  if (entry.date > today || entry.next <= today) return "expired";
  return "approved";
}
export function claims(digest: string) {
  const list: { id: string; area: string; title: string; text: string; sources: string[]; impacts: string }[] = [];
  for (const p of PUMPS) {
    const sys = systems[p.id];
    const scope = p.short + " · " + sys.edition + " · " + p.facts.sensor.text;
    for (const [key, fact] of Object.entries(p.facts)) {
      list.push({
        id: p.id + "/fact/" + key,
        area: scope,
        title: FACTS[key as FactId],
        text: fact.text,
        sources: [fact.source],
        impacts: "השוואה, כללי התאמה, הסברים בתיק ובדף הדגם",
      });
    }
    for (const [key, topic] of Object.entries(GUIDES[p.id].topics)) {
      list.push({
        id: p.id + "/topic/" + key,
        area: scope,
        title: TOPICS[key as TopicId],
        text: [topic.short, ...topic.more].join(" "),
        sources: topic.sources,
        impacts: "מדריך למטופלים, שיעורי הצוות ותרגילי היום",
      });
    }
    for (const [key, scene] of Object.entries(GUIDES[p.id].scenes)) {
      list.push({
        id: p.id + "/audio/" + key,
        area: scope,
        title: scene.title,
        text: scene.text,
        sources: [sys.source, "/audio/" + p.id + "/" + key + ".mp3"],
        impacts: "תסריט, קריינות ותצוגת המכשיר",
      });
    }
    for (const [key, title] of Object.entries({
      regular: "אוטומציה",
      sleep: "שינה",
      activity: "פעילות",
      lost: "אובדן נתונים",
      recovery: "חזרת הנתונים",
      correction: "תיקון",
    })) {
      list.push({
        id: p.id + "/system/" + key,
        area: scope,
        title,
        text: sys[key as keyof typeof sys].toString(),
        sources: [sys.source],
        impacts: "מנגנון, תרחישי צוות, תרגול והשוואת ארבעת הדגמים",
      });
    }
  }
  for (const r of RULES)
    list.push({
      id: "rule/" + r.id,
      area: "כללי התאמה",
      title: r.id,
      text: r.describe,
      sources: r.source === "maccabi" ? [coverage] : r.source === "maker" ? PUMPS.map((p) => systems[p.id].source) : [],
      impacts: "שאלון, סיכום, דוחות והחלטות צוות",
    });
  for (const [id, title, impacts, source] of [
    ["clinic", "תהליך במרפאה", "שאלון, תוכנית ומעקב, תמיכה וזכאות", coverage],
    ["learn", "הדרכה למטופלים", "מבוא וקריינות, בחירת טיפול, משפחה ודף פגישה", "/start"],
    ["lab", "תרגול וסימולציה", "מסכי הדגמים, גרפים, דמויות מדומות ומגבלות המודל", "/lab"],
    ["staff", "הכשרה לצוות", "שיעורים, מצבי בטיחות, הערכה והנחיות", "/staff/knowledge"],
    ["carbs", "ספירת פחמימות", "מזונות, מידות, דוגמאות, סריקה ותרגול", "/carbs"],
  ] as const)
    list.push({
      id: "area/" + id,
      area: "בדיקה רוחבית",
      title,
      text: "דרושה בדיקה נפרדת של כל החומרים בתחום.",
      sources: [source],
      impacts,
    });
  return list.map((item) => ({ ...item, entry: register[item.id], status: state(register[item.id], digest) }));
}
