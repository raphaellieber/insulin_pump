import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { usability } from "@/lib/db/schema";
import { empty, type Board } from "@/lib/usability";

export async function readBoard(clinicId: string): Promise<Board> {
  const [board] = await (await getDb())
    .select({ revision: usability.revision, rounds: usability.rounds })
    .from(usability).where(eq(usability.clinicId, clinicId));
  return board ?? empty;
}
