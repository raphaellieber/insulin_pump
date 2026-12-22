import "server-only";
import { cookies, headers } from "next/headers";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { getDb } from "./db/client";
import { invites, patientSessions, patients } from "./db/schema";
import { hashToken, newToken } from "./crypto";

const COOKIE = "patient_session";
const LINK_DAYS = 14;
const SESSION_HOURS = 12;
const MAX_ATTEMPTS = 5;

export async function siteUrl(): Promise<string> {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

/** Only the hash is stored, so a link can be shown once, when it is made. */
export async function createInvite(patientId: string, channel: "qr" | "sms" | "email"): Promise<string> {
  const token = newToken();
  await (await getDb()).insert(invites).values({
    patientId, channel, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + LINK_DAYS * 86_400_000),
  });
  return `${await siteUrl()}/p/${token}`;
}

export async function findInvite(token: string) {
  const [row] = await (await getDb()).select().from(invites).where(
    and(eq(invites.tokenHash, hashToken(token)), gt(invites.expiresAt, new Date()), lt(invites.failedAttempts, MAX_ATTEMPTS)),
  );
  return row ?? null;
}

/** Opens the questionnaire when the birth date matches; the link stops working after too many wrong dates. */
export async function openWithBirthDate(token: string, birthDate: string): Promise<"ok" | "wrong" | "closed"> {
  const invite = await findInvite(token);
  if (!invite) return "closed";
  const db = await getDb();
  const [patient] = await db.select({ birthDate: patients.birthDate }).from(patients).where(eq(patients.id, invite.patientId));
  if (patient?.birthDate !== birthDate) {
    const [after] = await db.update(invites).set({ failedAttempts: sql`${invites.failedAttempts} + 1` })
      .where(eq(invites.id, invite.id)).returning({ failed: invites.failedAttempts });
    return after!.failed >= MAX_ATTEMPTS ? "closed" : "wrong";
  }
  const session = newToken();
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3_600_000);
  await db.insert(patientSessions).values({ tokenHash: hashToken(session), patientId: invite.patientId, expiresAt });
  (await cookies()).set(COOKIE, session, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt,
  });
  return "ok";
}

export async function currentPatient() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await (await getDb()).select({ patient: patients }).from(patientSessions)
    .innerJoin(patients, eq(patients.id, patientSessions.patientId))
    .where(and(eq(patientSessions.tokenHash, hashToken(token)), gt(patientSessions.expiresAt, new Date())));
  return row?.patient ?? null;
}

export async function closePatientSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await getDb()).delete(patientSessions).where(eq(patientSessions.tokenHash, hashToken(token)));
  jar.delete(COOKIE);
}
