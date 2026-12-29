"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { writeRecord } from "@/lib/db/safe";
import { getDb } from "@/lib/db/client";
import { usability } from "@/lib/db/schema";
import { visibleClinics } from "@/lib/patients";
import { requireStaff } from "@/lib/staff-auth";
import { applyChange, type Change } from "@/lib/usability";
import { readBoard } from "./storage";

export async function saveObservation(clinicId: string, revision: number, change: Change) {
  const me = await requireStaff();
  if (!(await visibleClinics(me)).some((c) => c.id === clinicId)) return { error: "אין הרשאה למרפאה הזו." };
  const conflict = { error: "התוצאות השתנו במקביל. רעננו את הדף ובדקו את המפגשים לפני תיעוד נוסף." };
  const board = await readBoard(clinicId);
  if (board.revision !== revision) return conflict;
  const next = applyChange(board, change);
  if (!next) return { error: "התוצאות לא נשמרו. בדקו את בחירת המשימות והסיבות." };
  // A stale tab must never replace another observer's results.
  const saved = await writeRecord(await getDb(), "observation", async (db) =>
    revision === 0
      ? await db
          .insert(usability)
          .values({ clinicId, ...next })
          .onConflictDoNothing()
          .returning({ revision: usability.revision })
      : await db
          .update(usability)
          .set(next)
          .where(and(eq(usability.clinicId, clinicId), eq(usability.revision, revision)))
          .returning({ revision: usability.revision }),
  );
  if (!saved.length) return conflict;
  revalidatePath("/staff/usability");
  return { board: next };
}
