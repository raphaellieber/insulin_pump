import { eq } from "drizzle-orm";
import type { Db } from "./open";
import { writeRecord } from "./safe";
import { staff, staffSessions } from "./schema";
import { hashToken, newToken } from "../crypto";

// Password verification happens outside the lock. Recheck its snapshot before committing.
export async function finishLogin(
  db: Db,
  seen: Pick<typeof staff.$inferSelect, "id" | "passwordHash">,
  valid: boolean,
) {
  return writeRecord(db, "login", async (tx) => {
    const [user] = await tx.select().from(staff).where(eq(staff.id, seen.id)).for("update");
    if (!user?.active || user.passwordHash !== seen.passwordHash) return "wrong" as const;
    if (user.lockedUntil && user.lockedUntil > new Date()) return "locked" as const;
    const failures = valid ? 0 : user.failedLogins + 1;
    const lock = failures >= 5;
    await tx
      .update(staff)
      .set({
        failedLogins: lock ? 0 : failures,
        lockedUntil: lock ? new Date(Date.now() + 15 * 60_000) : null,
      })
      .where(eq(staff.id, user.id));
    if (!valid) return lock ? ("locked" as const) : ("wrong" as const);
    const token = newToken();
    const expiresAt = new Date(Date.now() + 10 * 3_600_000);
    await tx.insert(staffSessions).values({ tokenHash: hashToken(token), staffId: user.id, expiresAt });
    return { token, expiresAt };
  });
}
