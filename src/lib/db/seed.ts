import type { Db } from "./open";
import * as t from "./schema";
import type { Answers } from "../questions";
import type { ClinicalFacts } from "../clinical";
import { STEPS, stepIndex, type StepType } from "../progress";
import { hashPassword } from "../crypto";

/** Password of every invented staff account. A hosted demo can override it with DEMO_PASSWORD. */
export const DEMO_PASSWORD = "Rimon-Sharon-4827";

const DAY = 86_400_000;

const base: ClinicalFacts = {
  diabetesType: "type1", dailyUnits: 40, weightKg: 70, rapidInsulin6m: true,
  cgmEntitlement: true, diabetesRecommendation: true, pregnancy: "no", criteria: ["hba1c"],
};

const answers = (over: Answers = {}): Answers => ({
  filledBy: "self", tubing: "any", size: "somewhat", control: "phone", phone: "iphone", water: "sometimes",
  sensor: "dexcom", keepSensor: "open", power: "charge", handling: ["none"], skin: "no", concerns: ["alarms"], ...over,
});

type SeedPatient = {
  first: string; last: string; birth: string; clinic: number; by: number; step: StepType; daysAgo: number;
  clinical?: Partial<ClinicalFacts>; answers?: Answers; chosen?: [string, string];
};

// Every person here is invented.
const PATIENTS: SeedPatient[] = [
  { first: "נועה", last: "דוגמה", birth: "1994-03-12", clinic: 0, by: 0, step: "submitted", daysAgo: 3,
    clinical: { pregnancy: "planning", criteria: ["pregnancy"], dailyUnits: 38, weightKg: 61 },
    answers: answers({ tubing: "unsure", size: "very", keepSensor: "important", questions: "איך משתמשים במשאבה בהיריון?" }) },
  { first: "איתי", last: "לדוגמה", birth: "2015-09-02", clinic: 0, by: 0, step: "submitted", daysAgo: 5,
    clinical: { dailyUnits: 18, weightKg: 34, criteria: ["hypo"] },
    answers: answers({ filledBy: "together", tubing: "tubeless", size: "very", phone: "android", water: "often", sensor: "libre", keepSensor: "important", concerns: ["attached", "visible"] }) },
  { first: "משה", last: "ניסיון", birth: "1961-11-25", clinic: 0, by: 1, step: "submitted", daysAgo: 1,
    clinical: { diabetesType: "type2", dailyUnits: 110, weightKg: 98, criteria: ["resistance"] },
    answers: answers({ control: "pump", phone: "android", water: "rarely", sensor: "libre", power: "battery", handling: ["vision"], concerns: ["learning"] }) },
  { first: "רונית", last: "הדגמה", birth: "1988-06-30", clinic: 0, by: 1, step: "connected", daysAgo: 48,
    clinical: { dailyUnits: 46 }, answers: answers({ power: "any" }), chosen: ["tandem-tslim", "מעדיפה מסך על המשאבה, וכבר משתמשת בדקסקום"] },
  { first: "דניאל", last: "בדוי", birth: "1999-01-17", clinic: 0, by: 0, step: "started", daysAgo: 2,
    answers: { filledBy: "self", tubing: "tubeless", size: "very" } },
  { first: "אסתר", last: "מבחן", birth: "1972-08-08", clinic: 1, by: 2, step: "sent", daysAgo: 6 },
  { first: "עומר", last: "דמיוני", birth: "2004-12-01", clinic: 1, by: 2, step: "chosen", daysAgo: 20,
    clinical: { dailyUnits: 62, weightKg: 81 }, answers: answers({ tubing: "tubeless", water: "often", phone: "android" }),
    chosen: ["omnipod-5", "שוחה שלוש פעמים בשבוע ומעדיף משאבה בלי צינורית"] },
  { first: "מרים", last: "פלונית", birth: "1983-04-19", clinic: 2, by: 3, step: "created", daysAgo: 0 },
];

/** Fills an empty database with a demo region. Does nothing once there is any data. */
export async function seed(db: Db): Promise<void> {
  if (process.env.DEMO_DATA === "off") return;
  if ((await db.select({ id: t.regions.id }).from(t.regions).limit(1)).length) return;

  const passwordHash = await hashPassword(process.env.DEMO_PASSWORD || DEMO_PASSWORD);
  await db.transaction(async (tx) => {
    const [region] = await tx.insert(t.regions).values({ demo: true, name: "מחוז השרון (הדגמה)" }).returning();
    const regionId = region!.id;
    const clinics = await tx.insert(t.clinics).values([
      { regionId, name: "מרפאת רימון", phone: "09-0000001" },
      { regionId, name: "מרפאת אורנים", phone: "09-0000002" },
      { regionId, name: "מרפאת שקמה", phone: "09-0000003" },
    ]).returning();
    await tx.insert(t.staff).values({
      regionId, role: "region_admin", name: "גלית מנהלת", title: "אחראית סוכרת מחוזית",
      username: "region", email: "region@example.org", passwordHash,
    });
    const staff = await tx.insert(t.staff).values([
      { regionId, clinicId: clinics[0]!.id, role: "staff", name: "דנה כהן", title: "דיאטנית", username: "dana", email: "dana@example.org", passwordHash },
      { regionId, clinicId: clinics[0]!.id, role: "staff", name: "יואב לוי", title: "אח סוכרת", username: "yoav", email: "yoav@example.org", passwordHash },
      { regionId, clinicId: clinics[1]!.id, role: "staff", name: "סמר חורי", title: "דיאטנית", username: "samar", email: "samar@example.org", passwordHash },
      { regionId, clinicId: clinics[2]!.id, role: "staff", name: "מאיה פרץ", title: "אחות סוכרת", username: "maya", email: "maya@example.org", passwordHash },
    ]).returning();

    for (const [n, p] of PATIENTS.entries()) {
      const created = Date.now() - p.daysAgo * DAY - 3_600_000;
      const last = stepIndex(p.step);
      // Spread the steps between the day the patient was added and now.
      const at = (i: number) => new Date(created + (Math.max(0, p.daysAgo * DAY * 0.8) * i) / Math.max(1, last));
      const [row] = await tx.insert(t.patients).values({
        clinicId: clinics[p.clinic]!.id, responsibleId: staff[p.by]!.id,
        firstName: p.first, lastName: p.last, birthDate: p.birth,
        phone: `050-000000${n}`, email: `patient${n}@example.org`,
        clinical: { ...base, ...p.clinical }, answers: p.answers ?? {},
        submittedAt: last >= stepIndex("submitted") ? at(stepIndex("submitted")) : null,
        chosenPump: p.chosen?.[0], chosenReason: p.chosen?.[1], createdAt: at(0),
      }).returning();
      await tx.insert(t.events).values(
        STEPS.slice(0, last + 1).map((s, i) => ({ patientId: row!.id, detail: s.type==="chosen" ? p.chosen?.[0] : undefined, type: s.type, at: at(i), staffId: staff[p.by]!.id })),
      );
    }
  });
}
