"use server";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { writeRecord } from "@/lib/db/safe";
import { getDb } from "@/lib/db/client";
import { events, outbox, patients, results, staff } from "@/lib/db/schema";
import { closePatientSession, currentPatient } from "@/lib/invites";
import { cleanAnswer, missingAnswers, visibleQuestions, withAnswer, ASKED_EXTRAS, QUESTIONNAIRE_VERSION } from "@/lib/questions";
import { makeReport } from "@/lib/report";

export async function saveAnswer(owner: string, revision: number, id: string, value: unknown) {
  const patient = await currentPatient();
  const clean = cleanAnswer(id, value);
  if (!patient || patient.id !== owner || patient.submittedAt || patient.revision !== revision || clean == null)
    return { ok: false };
  const previous = patient.questionnaireVersion === 1 ? {} : patient.answers;
  if (!visibleQuestions(previous).some((q) => q.id === id)) return { ok: false };
  const db = await getDb();
  return writeRecord(db,"questionnaire", async (tx) => {
    const [saved] = await tx
      .update(patients)
      .set({
        answers: withAnswer(previous, id, clean),
        revision: revision + 1,
        questionnaireVersion: QUESTIONNAIRE_VERSION,
        previousDraft: patient.questionnaireVersion === 1 ? patient.answers : patient.previousDraft,
      })
      .where(and(eq(patients.id, patient.id), eq(patients.revision, revision), isNull(patients.submittedAt)))
      .returning({ id: patients.id });
    if (saved && !Object.keys(patient.answers).length) await tx.insert(events).values({ patientId: patient.id, type: "started" });
    return { ok: !!saved };
  });
}

export async function submitAnswers(
  owner: string,
  revision: number,
  extras: unknown,
): Promise<{ missing: string[]; failed?: boolean }> {
  const patient = await currentPatient();
  if (!patient || patient.id !== owner) redirect("/patient/login");
  if (patient.submittedAt) redirect("/questionnaire/done");
  const fail = { missing: [], failed: true };
  if (patient.revision !== revision || patient.questionnaireVersion !== QUESTIONNAIRE_VERSION || !extras || typeof extras !== "object") return fail;
  const answers = { ...patient.answers };
  const missing = missingAnswers(answers).map((q) => q.id);
  if (missing.length) return { missing };
  for (const q of ASKED_EXTRAS) {
    const v = (extras as Record<string, unknown>)[q.id];
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) continue;
    const clean = cleanAnswer(q.id, v);
    if (clean == null) return fail;
    answers[q.id] = clean;
  }
  const db = await getDb();
  const patientId = patient.id;
  const saved = await writeRecord(db,"questionnaire", async (tx) => {
      const now = new Date();
      const [row] = await tx
        .update(patients)
        .set({ submittedAt: now, answers })
        .where(and(eq(patients.id, patientId), eq(patients.revision, revision), isNull(patients.submittedAt)))
        .returning();
      if (!row) return false;
      await tx
        .insert(results)
        .values({
          patientId,
          revision,
          clinical: row.clinical,
          answers,
          report: makeReport(row.clinical, row.birthDate, answers, now),
        });
      await tx.insert(events).values({ patientId, type: "submitted" });
      const [owner] = await tx
        .select({ email: staff.email })
        .from(staff)
        .where(and(eq(staff.id, row.responsibleId), eq(staff.clinicId, row.clinicId), eq(staff.active, true)));
      if (owner)
        await tx
          .insert(outbox)
          .values({
            patientId,
            channel: "email",
            recipient: owner.email,
            subject: "שאלון חדש ממתין לך",
            body: "התקבל שאלון חדש במרפאה. אפשר לקרוא אותו באזור הצוות באתר.",
          });
      return true;
    })
    .catch(() => false);
  if (!saved) return fail;
  redirect("/questionnaire/done");
}
export async function leave() {
  await closePatientSession();
  redirect("/");
}
