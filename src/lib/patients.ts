import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { getDb, type Db } from "./db/client";
import * as t from "./db/schema";
import { writeRecord } from "./db/safe";
import type { Staff } from "./staff-auth";

/** Apply the same scope directly to each query that joins clinics. */
function clinicScope(staff: Staff) {
  return staff.role === "region_admin"
    ? eq(t.clinics.regionId, staff.regionId)
    : eq(t.clinics.id, staff.clinicId ?? "");
}

export async function visibleClinics(staff: Staff) {
  const db = await getDb();
  return db.select().from(t.clinics).where(clinicScope(staff)).orderBy(asc(t.clinics.name));
}

/** Active staff who can be put in charge of a patient, limited to the clinics the viewer can see. */
export async function assignableStaff(staff: Staff) {
  const db = await getDb();
  return db
    .select({ id: t.staff.id, name: t.staff.name, title: t.staff.title, clinicId: t.staff.clinicId })
    .from(t.staff)
    .innerJoin(t.clinics, eq(t.clinics.id, t.staff.clinicId))
    .where(and(clinicScope(staff), eq(t.staff.active, true)))
    .orderBy(asc(t.staff.name));
}

/** Returns null both when the patient does not exist and when this staff member may not see them. */
export async function findPatient(staff: Staff, id: string) {
  const db = await getDb();
  const [row] = await db
    .select({ patient: t.patients, clinic: t.clinics, responsible: { id: t.staff.id, name: t.staff.name, title: t.staff.title, email: t.staff.email } })
    .from(t.patients)
    .innerJoin(t.clinics, eq(t.clinics.id, t.patients.clinicId))
    .innerJoin(t.staff, eq(t.staff.id, t.patients.responsibleId))
    .where(and(eq(t.patients.id, id), clinicScope(staff)));
  return row ?? null;
}

export async function patientHistory(patientId: string) {
  const db = await getDb();
  const [events, messages, audit] = await Promise.all([
    db.select({ episode: t.events.episode, type: t.events.type, detail: t.events.detail, at: t.events.at, by: t.staff.name })
      .from(t.events).leftJoin(t.staff, eq(t.staff.id, t.events.staffId))
      .where(eq(t.events.patientId, patientId)).orderBy(asc(t.events.at)),
    db.select().from(t.outbox).where(eq(t.outbox.patientId, patientId)).orderBy(desc(t.outbox.createdAt)),
    db.select({ action: t.auditLog.action, at: t.auditLog.at, by: t.staff.name })
      .from(t.auditLog).innerJoin(t.staff, eq(t.staff.id, t.auditLog.staffId))
      .where(eq(t.auditLog.patientId, patientId)).orderBy(desc(t.auditLog.at)).limit(20),
  ]);
  return { events, messages, audit };
}

/** Caller holds the account (opened) or patient (chosen) row lock for this transaction. */
export async function recordFirstStep(tx: Db, patientId: string, type: "opened" | "chosen", staffId?: string, detail?: string, episode = 0) {
  const [done] = await tx.select({ id: t.events.id }).from(t.events)
    .where(and(eq(t.events.patientId, patientId), eq(t.events.type, type), eq(t.events.episode, episode))).limit(1);
  if (!done) await tx.insert(t.events).values({ patientId, type, staffId, detail, episode });
}

export async function audit(staffId: string, patientId: string | null, action: string, tx?: Db) {
  const append = async (db: Db) => { await db.insert(t.auditLog).values({ staffId, patientId, action }); };
  if (tx) await append(tx);
  else await writeRecord(await getDb(), "record", append);
}
