"use server";
import { redirect } from "next/navigation";
import { and, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { clinics, outbox, patients, staff } from "@/lib/db/schema";
import { birthDateFrom } from "@/lib/dates";
import { closePatientSession, currentPatient, findInvite, openWithBirthDate } from "@/lib/invites";
import { recordStep } from "@/lib/patients";
import { cleanAnswer, missingAnswers } from "@/lib/questions";

export async function openLink(_: string | null, form: FormData): Promise<string | null> {
  const token = String(form.get("token") ?? "");
  const birthDate = birthDateFrom(form);
  if (!birthDate) return "התאריך אינו תקין. כדאי לבדוק יום, חודש ושנה.";
  const invite = await findInvite(token);
  const result = await openWithBirthDate(token, birthDate);
  if (result === "wrong") return "התאריך אינו תואם למה שרשום במרפאה. אפשר לנסות שוב.";
  if (result === "closed" || !invite) redirect(`/p/${encodeURIComponent(token)}`);
  await recordStep(invite.patientId, "opened");
  redirect("/questionnaire");
}

/** Saves one answer as the patient goes, so nothing is lost when they stop halfway. */
export async function saveAnswer(id: string, value: unknown): Promise<{ ok: boolean }> {
  const patient = await currentPatient();
  if (!patient || patient.submittedAt) return { ok: false };
  const clean = cleanAnswer(id, value);
  if (clean == null) return { ok: false };
  const db = await getDb();
  // Merged inside the database so two quick answers cannot overwrite each other.
  await db.update(patients)
    .set({ answers: sql`${patients.answers} || ${JSON.stringify({ [id]: clean })}::jsonb` })
    .where(and(eq(patients.id, patient.id), isNull(patients.submittedAt)));
  await recordStep(patient.id, "started");
  return { ok: true };
}

export async function submitAnswers(): Promise<{ missing: string[] }> {
  const patient = await currentPatient();
  if (!patient) redirect("/questionnaire");
  const missing = missingAnswers(patient.answers).map((q) => q.id);
  if (!patient.submittedAt) {
    if (missing.length) return { missing };
    const db = await getDb();
    const [saved] = await db.update(patients).set({ submittedAt: new Date() })
      .where(and(eq(patients.id, patient.id), isNull(patients.submittedAt))).returning({ id: patients.id });
    if (saved) {
      await recordStep(patient.id, "submitted");
      const [owner] = await db.select({ email: staff.email, clinic: clinics.name }).from(staff)
        .innerJoin(clinics, eq(clinics.id, patient.clinicId)).where(eq(staff.id, patient.responsibleId));
      // Deliberately without the patient's name or answers: those stay behind the staff login.
      if (owner) await db.insert(outbox).values({
        patientId: patient.id, channel: "email", recipient: owner.email, subject: "שאלון חדש ממתין לך",
        body: `התקבל שאלון חדש ב${owner.clinic}. כדי לקרוא אותו יש להיכנס לאזור הצוות באתר.`,
      });
    }
  }
  redirect("/questionnaire/done");
}

export async function leave() {
  await closePatientSession();
  redirect("/");
}
