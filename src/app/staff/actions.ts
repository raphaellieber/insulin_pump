"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { z } from "zod";
import { clinicalSchema } from "@/lib/clinical";
import { birthDateFrom } from "@/lib/dates";
import { getDb } from "@/lib/db/client";
import { outbox, patients } from "@/lib/db/schema";
import { createInvite } from "@/lib/invites";
import { assignableStaff, audit, findPatient, recordStep } from "@/lib/patients";
import { STEPS } from "@/lib/progress";
import { findPump } from "@/lib/pumps";
import { requireStaff, signIn, signOut } from "@/lib/staff-auth";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const result = await signIn(String(form.get("username") ?? ""), String(form.get("password") ?? ""));
  if (result === "locked") return "יותר מדי ניסיונות. אפשר לנסות שוב בעוד 15 דקות.";
  if (result === "wrong") return "שם המשתמש או הסיסמה שגויים.";
  redirect("/staff");
}

export async function logout() {
  await signOut();
  redirect("/staff/login");
}

const clinicalFrom = (form: FormData) =>
  clinicalSchema.safeParse({
    diabetesType: form.get("diabetesType"),
    dailyUnits: form.get("dailyUnits"),
    weightKg: form.get("weightKg"),
    rapidInsulin6m: form.get("rapidInsulin6m") === "on",
    regularCgm: form.get("regularCgm") === "on",
    pregnancy: form.get("pregnancy") ?? "no",
    criteria: form.getAll("criteria"),
  });

const CLINICAL_ERROR = "בדקו את הנתונים הרפואיים: המינון היומי צריך להיות בין 1 ל־400 יחידות, והמשקל בין 5 ל־350 ק״ג.";

const detailsSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z.string().trim().max(20).regex(/^[\d+\-\s]*$/),
  email: z.union([z.literal(""), z.email().max(120)]),
});

export async function addPatient(_: string | null, form: FormData): Promise<string | null> {
  const me = await requireStaff();
  const details = detailsSchema.safeParse(Object.fromEntries(["firstName", "lastName", "phone", "email"].map((k) => [k, String(form.get(k) ?? "").trim()])));
  if (!details.success) return "בדקו את השם, הטלפון והאימייל.";
  const birthDate = birthDateFrom(form);
  if (!birthDate) return "תאריך הלידה לא תקין.";
  const clinical = clinicalFrom(form);
  if (!clinical.success) return CLINICAL_ERROR;
  if (form.get("consent") !== "on") return "צריך לאשר שהתקבלה הסכמה לשמירת הפרטים.";
  // The clinic follows from the person in charge, so nobody can file a patient into a clinic they cannot see.
  const owner = (await assignableStaff(me)).find((s) => s.id === form.get("responsibleId"));
  if (!owner?.clinicId) return "צריך לבחור באחריות מי התיק.";

  const { phone, email, ...names } = details.data;
  const [row] = await (await getDb()).insert(patients).values({
    ...names, phone: phone || null, email: email || null, birthDate,
    clinical: clinical.data, clinicId: owner.clinicId, responsibleId: owner.id,
  }).returning({ id: patients.id });
  await recordStep(row!.id, "created", { staffId: me.id });
  await audit(me.id, row!.id, "פתיחת תיק");
  redirect(`/staff/patients/${row!.id}`);
}

async function allowed(patientId: string) {
  const me = await requireStaff();
  const found = await findPatient(me, patientId);
  if (!found) redirect("/staff");
  return { me, ...found };
}

export async function updateClinical(patientId: string, _: string | null, form: FormData): Promise<string | null> {
  const { me } = await allowed(patientId);
  const clinical = clinicalFrom(form);
  if (!clinical.success) return CLINICAL_ERROR;
  await (await getDb()).update(patients).set({ clinical: clinical.data }).where(eq(patients.id, patientId));
  await audit(me.id, patientId, "עדכון נתונים רפואיים");
  revalidatePath(`/staff/patients/${patientId}`);
  return "saved";
}

export type Sent = { channel: "qr" | "sms" | "email"; url: string; qr?: string; to?: string; body?: string } | { error: string };

export async function sendLink(patientId: string, channel: "qr" | "sms" | "email"): Promise<Sent> {
  const { me, patient, clinic } = await allowed(patientId);
  if (!["qr", "sms", "email"].includes(channel)) return { error: "אמצעי השליחה לא מוכר." };
  if (patient.submittedAt) return { error: "השאלון כבר התקבל." };
  const to = channel === "sms" ? patient.phone : channel === "email" ? patient.email : null;
  if (channel !== "qr" && !to) return { error: channel === "sms" ? "אין בתיק מספר טלפון." : "אין בתיק כתובת אימייל." };

  const url = await createInvite(patientId, channel);
  // Neutral on purpose: a message seen by someone else should not reveal a medical condition.
  const text = (link: string) =>
    `שלום, כאן ${clinic.name}. זה הקישור שדיברנו עליו: ${link}\nאי אפשר להשיב להודעה הזאת. לשאלות: ${clinic.phone}`;
  if (channel !== "qr") {
    await (await getDb()).insert(outbox).values({
      patientId, channel, recipient: to!, subject: channel === "email" ? "קישור מהמרפאה" : null, body: text("[קישור אישי]"),
    });
  }
  const label = { qr: "קוד QR", sms: "SMS (הדמיה)", email: "אימייל (הדמיה)" }[channel];
  await recordStep(patientId, "sent", { staffId: me.id, detail: label });
  await audit(me.id, patientId, `יצירת קישור: ${label}`);
  revalidatePath(`/staff/patients/${patientId}`);
  return {
    channel, url, to: to ?? undefined, body: channel === "qr" ? undefined : text(url),
    qr: channel === "qr" ? await QRCode.toDataURL(url, { width: 640, margin: 2, color: { dark: "#12302f" } }) : undefined,
  };
}

export async function markStep(patientId: string, form: FormData) {
  const { me } = await allowed(patientId);
  const step = STEPS.find((s) => s.type === form.get("step") && "manual" in s);
  if (!step) return;
  await recordStep(patientId, step.type, { staffId: me.id });
  await audit(me.id, patientId, `סימון שלב: ${step.label}`);
  revalidatePath(`/staff/patients/${patientId}`);
}

export async function choosePump(patientId: string, _: string | null, form: FormData): Promise<string | null> {
  const { me } = await allowed(patientId);
  const pump = findPump(String(form.get("pump") ?? ""));
  const reason = String(form.get("reason") ?? "").trim().slice(0, 500);
  if (!pump) return "צריך לבחור משאבה.";
  if (!reason) return "כתבו בקצרה למה נבחרה המשאבה, כדי שנוכל ללמוד מזה.";
  await (await getDb()).update(patients).set({ chosenPump: pump.id, chosenReason: reason }).where(eq(patients.id, patientId));
  await recordStep(patientId, "chosen", { staffId: me.id, detail: pump.short });
  await audit(me.id, patientId, `בחירת משאבה: ${pump.short}`);
  revalidatePath(`/staff/patients/${patientId}`);
  return "saved";
}
