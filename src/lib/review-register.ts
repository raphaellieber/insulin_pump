import { z } from "zod";
import { createHash } from "node:crypto";
import { PUMPS, sensorWearSources } from "./pumps";
import { FACTS, type FactId } from "./pump-types";
import { systems } from "./systems";
import { GUIDES } from "./guides";
import { TOPICS, type TopicId } from "./guide-types";
import { RULES } from "./matching";
import { clinicDate } from "./dates";
import { coverage } from "./israel";
import records from "./review-signoffs.json";
import checks from "./source-checks.json";
import evidence from "./review-sources.json";
import recordings from "./recordings.json";

const routes = z.enum(["verified", "clinical", "supplier", "product"]);
const items = z.record(z.string(), z.object({ route: routes, refs: z.array(z.string()).min(1) })).parse(evidence.items);
const sources: Record<string, { name: string; url: string }> = evidence.sources;
const snapshot: Record<string, string> = checks;
const audioIndex: Record<string, string> = recordings;

export const reviewLabels = {
  verified: "נבדק מול המקור",
  editorial: "לבדיקה חוזרת מול המקור",
  supplier: "לבירור עם הספק",
  clinical: "להחלטת הצוות",
  product: "להחלטת מוצר",
  approved: "אושר קלינית",
};

function reference(code: string) {
  const key = sources[code] ? code : code.replace(/\d+$/, "");
  const source = sources[key];
  if (!source) throw Error("Unknown evidence key " + code);
  const page = code.slice(key.length);
  return { name: source.name + (page ? " · PDF " + page : ""), url: source.url + (page ? "#page=" + page : "") };
}

type Claim = { id: string; area: string; title: string; text: string; sources: string[]; impacts: string };
export function sourceCheck(item: Claim, ruleRevision: string) {
  const plan = items[item.id];
  const references = plan?.refs.map(reference) ?? [];
  const key = item.id.split("/audio/").join("/");
  const revision = createHash("sha256")
    .update(
      JSON.stringify([
        item.id,
        item.area,
        item.title,
        item.text,
        item.sources,
        references.map((r) => [r.name, r.url]),
        item.id.startsWith("rule/") ? ruleRevision : "",
        item.id.includes("/audio/") ? audioIndex[key] : "",
      ]),
    )
    .digest("hex");
  const route: z.infer<typeof routes> | "editorial" =
    plan?.route === "verified" && snapshot[item.id] !== revision ? "editorial" : (plan?.route ?? "editorial");
  return { references, revision, route, checkedOn: route === "verified" ? evidence.checkedOn : null };
}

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
export function claims(digest: string, ruleRevision = process.env.RULE_DIGEST ?? "") {
  const list: Claim[] = [];
  for (const p of PUMPS) {
    const sys = systems[p.id];
    const scope = p.short + " · " + sys.edition + " · " + p.facts.sensor.text;
    for (const [key, fact] of Object.entries(p.facts)) {
      const more = key === "pregnancy" ? GUIDES[p.id].pregnancy : undefined;
      list.push({
        id: p.id + "/fact/" + key,
        area: scope,
        title: FACTS[key as FactId],
        text: [fact.text, more?.text].filter(Boolean).join(". "),
        sources: [fact.source, ...(more ? [more.source] : []), ...(key === "sensor" ? sensorWearSources[p.id].map(([, url]) => url) : [])],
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
        text: [scene.text, scene.note].filter(Boolean).join(" "),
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
    ["learn", "הדרכה למטופלים", "מבוא וקריינות, בחירת טיפול ומשפחה", "/start"],
    ["sensors", "חיישני סוכר", "שילוב עם משאבה, משך השימוש, אתחול ופירוש הקריאות", "/sensors"],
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
  return list.map((item) => {
    const status = state(register[item.id], digest);
    const check = sourceCheck(item, ruleRevision);
    return {
      ...item,
      ...check,
      entry: register[item.id],
      status,
      queue: status === "approved" ? ("approved" as const) : check.route,
    };
  });
}
