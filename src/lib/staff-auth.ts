import { openPilot } from "@/lib/pilot";
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { writeRecord } from "./db/safe";
import { finishLogin } from "./db/staff-login";
import { getDb } from "./db/client";
import { staff, staffSessions } from "./db/schema";
import { hashPassword, hashToken, newToken, verifyPassword } from "./crypto";

const COOKIE = "staff_session";

export type Staff = Omit<typeof staff.$inferSelect, "passwordHash" | "failedLogins" | "lockedUntil">;

let decoy: Promise<string> | undefined;

export async function signIn(username: string, password: string): Promise<"ok" | "wrong" | "locked"> {
  const db = await getDb();
  const [user] = await db.select().from(staff).where(eq(staff.username, username.trim().toLowerCase()));
  if (user?.lockedUntil && user.lockedUntil > new Date()) return "locked";
  // Check a password even for an unknown name, so response time does not reveal which names exist.
  decoy ??= hashPassword(newToken());
  const valid = await verifyPassword(password, user?.passwordHash ?? (await decoy));
  if (!user) return "wrong";
  const result = await finishLogin(db, user, valid);
  if (typeof result === "string") return result;
  const { token, expiresAt } = result;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return "ok";
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token)
    await writeRecord(await getDb(), "login", async (tx) => {
      await tx.delete(staffSessions).where(eq(staffSessions.tokenHash, hashToken(token)));
    });
  jar.delete(COOKIE);
}

export const currentStaff = cache(async (): Promise<Staff | null> => {
  if (openPilot()) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      id: staff.id,
      regionId: staff.regionId,
      clinicId: staff.clinicId,
      role: staff.role,
      name: staff.name,
      title: staff.title,
      username: staff.username,
      email: staff.email,
      active: staff.active,
    })
    .from(staffSessions)
    .innerJoin(staff, eq(staff.id, staffSessions.staffId))
    .where(
      and(
        eq(staffSessions.tokenHash, hashToken(token)),
        gt(staffSessions.expiresAt, new Date()),
        eq(staff.active, true),
      ),
    );
  return row ?? null;
});

export async function requireStaff(): Promise<Staff> {
  if (openPilot()) redirect("/staff");
  return (await currentStaff()) ?? redirect("/staff/login");
}
