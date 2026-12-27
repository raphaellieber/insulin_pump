import "server-only";
import { and, asc, desc, eq, inArray, type SQL } from "drizzle-orm";
import { getDb } from "./db/client";
import * as t from "./db/schema";
import type { Staff } from "./staff-auth";
import { isCurrent } from "./report";
import type { StepType } from "./progress";

/** The clinics a staff member may see. Every patient query below goes through this. */
export async function visibleClinics(staff: Staff) {
  const db = await getDb();
  const scope: SQL | undefined =
    staff.role === "region_admin"
      ? eq(t.clinics.regionId, staff.regionId)
      : eq(t.clinics.id, staff.clinicId ?? "");
  return db.select().from(t.clinics).where(scope).orderBy(asc(t.clinics.name));
}

/** Active staff who can be put in charge of a patient, limited to the clinics the viewer can see. */
export async function assignableStaff(staff: Staff) {
  const db = await getDb();
  const ids = (await visibleClinics(staff)).map((c) => c.id);
  if (!ids.length) return [];
  return db
    .select({ id: t.staff.id, name: t.staff.name, title: t.staff.title, clinicId: t.staff.clinicId })
    .from(t.staff)
    .where(and(inArray(t.staff.clinicId, ids), eq(t.staff.active, true)))
    .orderBy(asc(t.staff.name));
}

export async function listPatients(staff: Staff) {
  const db = await getDb();
  const ids = (await visibleClinics(staff)).map((c) => c.id);
  if (!ids.length) return [];
  const rows = await db
    .select({
      id: t.patients.id, firstName: t.patients.firstName, lastName: t.patients.lastName,
      clinicId: t.patients.clinicId, clinic: t.clinics.name,
      responsibleId: t.patients.responsibleId, responsible: t.staff.name,
      revision:t.patients.revision, chosenPump: t.patients.chosenPump, createdAt: t.patients.createdAt,
    })
    .from(t.patients)
    .innerJoin(t.clinics, eq(t.clinics.id, t.patients.clinicId))
    .innerJoin(t.staff, eq(t.staff.id, t.patients.responsibleId))
    .where(inArray(t.patients.clinicId, ids))
    .orderBy(desc(t.patients.createdAt));
  if (!rows.length) return [];
  const events = await db
    .select({ patientId: t.events.patientId, type: t.events.type, at: t.events.at })
    .from(t.events)
    .where(inArray(t.events.patientId, rows.map((r) => r.id)))
    .orderBy(asc(t.events.at));
  const latest=await db.selectDistinctOn([t.results.patientId],{
    patientId:t.results.patientId,revision:t.results.revision,report:t.results.report,
  }).from(t.results).where(inArray(t.results.patientId,rows.map(r=>r.id))).orderBy(t.results.patientId,desc(t.results.createdAt));
  const revisions=new Map(latest.map(result=>[result.patientId,result]));
  return rows.map((r) => ({ ...r, needsReview:revisions.has(r.id) && !isCurrent(revisions.get(r.id)!,r.revision), events: events.filter((e) => e.patientId === r.id) }));
}

/** Returns null both when the patient does not exist and when this staff member may not see them. */
export async function findPatient(staff: Staff, id: string) {
  const db = await getDb();
  const ids = (await visibleClinics(staff)).map((c) => c.id);
  if (!ids.length) return null;
  const [row] = await db
    .select({ patient: t.patients, clinic: t.clinics, responsible: { id: t.staff.id, name: t.staff.name, title: t.staff.title, email: t.staff.email } })
    .from(t.patients)
    .innerJoin(t.clinics, eq(t.clinics.id, t.patients.clinicId))
    .innerJoin(t.staff, eq(t.staff.id, t.patients.responsibleId))
    .where(and(eq(t.patients.id, id), inArray(t.patients.clinicId, ids)));
  return row ?? null;
}

export async function patientHistory(patientId: string) {
  const db = await getDb();
  const [events, messages, audit] = await Promise.all([
    db.select({ type: t.events.type, detail: t.events.detail, at: t.events.at, by: t.staff.name })
      .from(t.events).leftJoin(t.staff, eq(t.staff.id, t.events.staffId))
      .where(eq(t.events.patientId, patientId)).orderBy(asc(t.events.at)),
    db.select().from(t.outbox).where(eq(t.outbox.patientId, patientId)).orderBy(desc(t.outbox.createdAt)),
    db.select({ action: t.auditLog.action, at: t.auditLog.at, by: t.staff.name })
      .from(t.auditLog).innerJoin(t.staff, eq(t.staff.id, t.auditLog.staffId))
      .where(eq(t.auditLog.patientId, patientId)).orderBy(desc(t.auditLog.at)).limit(20),
  ]);
  return { events, messages, audit };
}

/** Records a step the first time it happens; "sent" may repeat because links can be sent again. */
export async function recordStep(patientId: string, type: StepType, by?: { staffId?: string; detail?: string }) {
  const db = await getDb();
  if (type !== "sent") {
    const [done] = await db.select({ id: t.events.id }).from(t.events)
      .where(and(eq(t.events.patientId, patientId), eq(t.events.type, type))).limit(1);
    if (done) return;
  }
  await db.insert(t.events).values({ patientId, type, staffId: by?.staffId, detail: by?.detail });
}

export async function audit(staffId: string, patientId: string | null, action: string) {
  await (await getDb()).insert(t.auditLog).values({ staffId, patientId, action });
}
