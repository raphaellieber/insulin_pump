import "server-only";
import { desc, eq } from "drizzle-orm";
import { getDb } from "./db/client";
import { results } from "./db/schema";
export async function resultHistory(patientId: string) {
  return (await getDb()).select().from(results).where(eq(results.patientId, patientId)).orderBy(desc(results.createdAt));
}
