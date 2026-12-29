import { openPilot } from "@/lib/pilot";
import "server-only";
import { cookies } from "next/headers";
import { and, eq, gt, lt, isNotNull, sql } from "drizzle-orm";
import { writeRecord } from "./db/safe";
import { type Db, getDb } from "./db/client";
import { recordFirstStep } from "./patients";
import { accounts, invites, patientSessions, patients } from "./db/schema";
import { hashPassword, verifyPassword, hashToken, newToken } from "./crypto";

const COOKIE = "patient_session";

const HOUR = 3_600_000;
const valid = (token: string) =>
  and(
    eq(invites.tokenHash, hashToken(token)),
    eq(invites.purpose, "activate"),
    gt(invites.expiresAt, new Date()),
    lt(invites.failedAttempts, 5),
  );

function siteUrl() {
  if (process.env.APP_URL) return new URL(process.env.APP_URL).origin;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (process.env.VERCEL_URL) return "https://" + process.env.VERCEL_URL;
  return "http://localhost:3000";
}

// Staff scope is checked by the caller. Reissuing invalidates every prior token and session.
export async function changeAccess(tx: Db, patientId: string, channel?: "qr" | "sms" | "email") {
  const token = newToken();
  const url = siteUrl() + "/p/" + token;
  const [account] = await tx
    .insert(accounts)
    .values({
      patientId,
      username: "p-" + crypto.randomUUID().replaceAll("-", "").slice(0, 12),
    })
    .onConflictDoUpdate({
      target: accounts.patientId,
      set: {
        active: false,
        passwordHash: null,
        generation: sql`${accounts.generation} + 1`,
        failures: 0,
        lockedUntil: null,
      },
    })
    .returning({ username: accounts.username });
  await tx.delete(patientSessions).where(eq(patientSessions.patientId, patientId));
  await tx.delete(invites).where(eq(invites.patientId, patientId));
  if (channel)
    await tx.insert(invites).values({
      patientId,
      channel,
      tokenHash: hashToken(token),
      purpose: "activate",
      expiresAt: new Date(Date.now() + HOUR),
    });
  return { username: account!.username, url };
}

export async function findInvite(token: string) {
  if (process.env.PAUSE_PATIENT_ACCESS === "1") return undefined;
  const [row] = await (await getDb()).select({ patientId: invites.patientId }).from(invites).where(valid(token));
  return row;
}

export async function activate(token: string, username: string, password: string) {
  const invite = await findInvite(token);
  if (!invite) return false;
  const passwordHash = await hashPassword(password);
  const db = await getDb();
  return writeRecord(db, "access", async (tx) => {
    const [account] = await tx.select().from(accounts).where(eq(accounts.patientId, invite.patientId)).for("update");
    if (account?.username !== username) {
      await tx
        .update(invites)
        .set({ failedAttempts: sql`${invites.failedAttempts} + 1` })
        .where(valid(token));
      return false;
    }
    const [used] = await tx
      .delete(invites)
      .where(and(valid(token), eq(invites.patientId, account.patientId)))
      .returning();
    if (!used) return false;
    await tx.update(accounts).set({ passwordHash, active: true }).where(eq(accounts.patientId, account.patientId));
    return true;
  });
}

let dummy: Promise<string> | undefined;
export async function patientLogin(username: string, password: string) {
  if (process.env.PAUSE_PATIENT_ACCESS === "1") return false;
  const db = await getDb();
  const [a] = await db.select().from(accounts).where(eq(accounts.username, username));
  dummy ??= hashPassword(newToken());
  const correct = await verifyPassword(password, a?.passwordHash ?? (await dummy));
  if (!a?.active || (a.lockedUntil && a.lockedUntil > new Date())) return false;
  const token = newToken();
  const expiresAt = new Date(Date.now() + 12 * HOUR);
  const ok = await writeRecord(db, "access", async (tx) => {
    const [locked] = await tx
      .select()
      .from(accounts)
      .where(and(eq(accounts.patientId, a.patientId), eq(accounts.generation, a.generation), eq(accounts.active, true)))
      .for("update");
    if (!locked || (locked.lockedUntil && locked.lockedUntil > new Date())) return false;
    const failures = correct ? 0 : locked.failures + 1;
    await tx
      .update(accounts)
      .set({
        failures: failures >= 5 ? 0 : failures,
        lockedUntil: failures >= 5 ? new Date(Date.now() + HOUR / 4) : null,
      })
      .where(eq(accounts.patientId, a.patientId));
    if (!correct) return false;
    await tx
      .insert(patientSessions)
      .values({ tokenHash: hashToken(token), patientId: a.patientId, generation: a.generation, expiresAt });
    await recordFirstStep(tx, a.patientId, "opened");
    return true;
  });
  if (!ok) return false;
  await closePatientSession();
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return true;
}
export async function currentPatient() {
  if (openPilot() || process.env.PAUSE_PATIENT_ACCESS === "1") return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await (
    await getDb()
  )
    .select({ patient: patients })
    .from(patientSessions)
    .innerJoin(
      accounts,
      and(
        eq(accounts.patientId, patientSessions.patientId),
        eq(accounts.generation, patientSessions.generation),
        eq(accounts.active, true),
        isNotNull(accounts.passwordHash),
      ),
    )
    .innerJoin(patients, eq(patients.id, patientSessions.patientId))
    .where(and(eq(patientSessions.tokenHash, hashToken(token)), gt(patientSessions.expiresAt, new Date())));
  return row?.patient ?? null;
}

export async function closePatientSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token)
    await writeRecord(await getDb(), "access", async (tx) => {
      await tx.delete(patientSessions).where(eq(patientSessions.tokenHash, hashToken(token)));
    });
  jar.delete(COOKIE);
}
