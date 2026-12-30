/** The same moments for every pump, in this order, so that pumps can be compared. Drawn in pump-scene.tsx. */
export const SCENE_IDS = ["wear", "meal", "auto", "water", "sleep", "change", "power"] as const;
export type SceneId = (typeof SCENE_IDS)[number];

/** The topics of daily life, in reading order. */
export const TOPICS = {
  wear: "איפה שמים את המשאבה",
  meal: "אינסולין לארוחה",
  extended: "בולוס ממושך (מנת אינסולין שמתפזרת לאורך זמן)",
  auto: "מה המערכת עושה לבד",
  sport: "ספורט ופעילות",
  sleep: "שינה והתראות",
  water: "מקלחת, בריכה וים",
  phone: "טלפון ואפליקציות",
  change: "החלפת ציוד",
  power: "סוללה וטעינה",
  travel: "טיסות, חום ובדיקות הדמיה",
  kids: "ילדים ומשפחה",
  backup: "כשמשהו משתבש",
} as const;
export type TopicId = keyof typeof TOPICS;

/** `short` is always on screen; `more` opens. `verify` stays visible until the clinical team confirms the topic. */
export type Topic = { short: string; more: string[]; sources: string[]; verify?: string };

export type Guide = {
  /** Which user guide most of the topics rest on. Shown to readers. */
  basis: string;
  scenes: Record<SceneId, { title: string; text: string; note?: string }>;
  /** Conditions of use in pregnancy, shown with the pump's facts. */
  pregnancy?: { text: string; source: string };
  fits: string[];
  consider: string[];
  topics: Record<TopicId, Topic>;
};
