import { DEMO_PASSWORD } from "./seed";
import { eq, sql } from "drizzle-orm";
import type { Db } from "./open";
import { regions, staff, staffSessions, clinics, patients, accounts, invites, patientSessions } from "./schema";

// A region belongs to one deployment class for its whole lifetime.
export async function assertDataset(db: Db, target: "demo" | "clinical") {
  const [foreign] = await db
    .select({ id: regions.id })
    .from(regions)
    .where(eq(regions.demo, target === "clinical"))
    .limit(1);
  if (foreign) throw Error("Database belongs to another deployment class. Use a separate database.");
}

// Run by an operator on the old demo database only. Never promote it in place.
export async function retireDemo(db: Db) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`lock table regions in exclusive mode`);
    await assertDataset(tx, "demo");
    if (!(await tx.select().from(regions).limit(1)).length) throw Error("No demo region");
    await tx.update(staff).set({ active: false });
    await tx.delete(staffSessions);
    await tx.update(accounts).set({ active: false, passwordHash: null, generation: sql`${accounts.generation}+1` });
    await tx.delete(invites);
    await tx.delete(patientSessions);
  });
}

export async function provision(
  db: Db,
  input: {
    region: string;
    clinic: string;
    phone: string;
    name: string;
    username: string;
    email: string;
    passwordHash: string;
  },
) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`lock table regions in exclusive mode`);
    if ((await tx.select().from(regions).limit(1)).length || (await tx.select().from(patients).limit(1)).length)
      throw Error("Provisioning requires a fresh database");
    const [region] = await tx.insert(regions).values({ name: input.region }).returning();
    const [clinic] = await tx
      .insert(clinics)
      .values({ name: input.clinic, phone: input.phone, regionId: region!.id })
      .returning();
    await tx
      .insert(staff)
      .values({
        regionId: region!.id,
        clinicId: clinic!.id,
        role: "staff",
        title: "צוות",
        name: input.name,
        username: input.username.toLowerCase(),
        email: input.email,
        passwordHash: input.passwordHash,
      });
  });
}

export function allowSeed(env: Record<string, string | undefined>, hosted: boolean) {
  if (env.DEMO_DATA === "off" || env.APP_MODE === "clinical") return false;
  if (!hosted) return true;
  if (env.APP_MODE !== "demo" || env.DEMO_DATA !== "on") return false;
  if (!env.DEMO_PASSWORD?.trim() || env.DEMO_PASSWORD.trim() === DEMO_PASSWORD || env.DEMO_PASSWORD.trim().length < 16)
    throw Error("Hosted demo seeding requires a private DEMO_PASSWORD of at least 16 characters");
  return true;
}
