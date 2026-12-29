import { z } from "zod";
import { clinicDate } from "./dates";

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

export const pregnancyConflict = (c: { pregnancy: string; criteria: string[] }) =>
  c.criteria.includes("pregnancy") && c.pregnancy !== "planning" && c.pregnancy !== "pregnant";
export const reconcilePregnancy = "יש סתירה בין מצב ההיריון לתנאי הזכאות. בדקו את שני השדות ועדכנו לפני המשך הבדיקה.";

export const clinicalSchema = z.object({
  diabetesType: z.enum(["type1", "type2", "other"]),
  dailyUnits: optionalNumber(1, 400),
  weightKg: optionalNumber(5, 350),
  rapidInsulin6m: z.boolean(),
  // Older snapshots recorded sensor use only. Missing evidence must stay unconfirmed.
  cgmEntitlement: z.boolean().optional(),
  diabetesRecommendation: z.boolean().optional(),
  pregnancy: z.enum(["no", "planning", "pregnant"]),
  criteria: z.array(z.enum(["hypo", "dka", "hba1c", "unbalanced", "pregnancy", "resistance"])),
}).refine(c => !pregnancyConflict(c), { message: reconcilePregnancy, path: ["pregnancy"] });
export type ClinicalFacts = z.infer<typeof clinicalSchema>;

export function ageOn(birthDate: string, today = new Date()): number {
  const date = clinicDate(today);
  const years = Number(date.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return years - Number(date.slice(5) < birthDate.slice(5));
}
