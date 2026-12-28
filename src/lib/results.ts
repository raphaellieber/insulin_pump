import "server-only";
import { desc, eq } from "drizzle-orm";
import type { Db } from "./db/client";
import { results } from "./db/schema";
export function resultHistory(db: Db, patientId: string) {
  return db
    .select({ id: results.id, revision: results.revision, report: results.report, createdAt: results.createdAt })
    .from(results)
    .where(eq(results.patientId, patientId))
    .orderBy(desc(results.createdAt));
}
