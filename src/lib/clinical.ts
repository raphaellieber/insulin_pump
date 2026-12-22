import { z } from "zod";

/** Maccabi's published criteria for a pump, any one of which is enough for type 1. */
export const CRITERIA = {
  hypo: "אירועים חוזרים של היפוגליקמיה עם תסמינים נוירולוגיים",
  dka: "אירועים חוזרים של קטואצידוזיס והיפוגליקמיה שהצריכו אשפוז",
  hba1c: "המוגלובין מסוכרר (HbA1c) 7.5 ומעלה",
  unbalanced: "חוסר איזון למרות מיצוי חלופות הטיפול, כולל 3 זריקות אינסולין ביום או יותר",
  pregnancy: "היריון מתוכנן או קיים (סוכרת סוג 1)",
  resistance: "סוכרת סוג 2: תנגודת קשה לאינסולין וחוסר איזון",
} as const;
export type CriterionId = keyof typeof CRITERIA;

export const DIABETES_TYPES = { type1: "סוג 1", type2: "סוג 2", other: "סוג אחר" } as const;
export const PREGNANCY = { no: "לא רלוונטי", planning: "היריון מתוכנן", pregnant: "בהיריון" } as const;

const optionalNumber = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().min(min).max(max).nullable());

export const clinicalSchema = z.object({
  diabetesType: z.enum(["type1", "type2", "other"]),
  dailyUnits: optionalNumber(1, 400),
  weightKg: optionalNumber(5, 350),
  rapidInsulin6m: z.boolean(),
  regularCgm: z.boolean(),
  pregnancy: z.enum(["no", "planning", "pregnant"]),
  criteria: z.array(z.enum(["hypo", "dka", "hba1c", "unbalanced", "pregnancy", "resistance"])),
});
export type ClinicalFacts = z.infer<typeof clinicalSchema>;

export function ageOn(birthDate: string, today = new Date()): number {
  const [y = 0, m = 1, d = 1] = birthDate.split("-").map(Number);
  const beforeBirthday = today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d);
  return today.getFullYear() - y - (beforeBirthday ? 1 : 0);
}
