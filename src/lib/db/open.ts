import path from "node:path";
import { mkdirSync } from "node:fs";
import type { PoolConfig } from "pg";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { seed } from "./seed";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const migrationsFolder = path.join(process.cwd(), "drizzle");

export const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

/**
 * Supabase signs its certificates itself, which the driver refuses by default. The connection is still
 * encrypted, but the server's identity is not checked: fine for invented patients, not for real ones.
 */
export function poolConfig(connectionString: string): PoolConfig {
  const url = new URL(connectionString);
  if (!/\.supabase\.(com|co)$/.test(url.hostname)) return { connectionString, max: 5 };
  for (const name of [...url.searchParams.keys()]) if (name.startsWith("ssl")) url.searchParams.delete(name);
  return { connectionString: url.toString(), max: 5, ssl: { rejectUnauthorized: false } };
}

/** A hosted database is prepared once per deployment by scripts/setup-db.ts, not on each request. */
export async function openDb(options: { prepare?: boolean } = {}): Promise<Db> {
  const url = databaseUrl();
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const db = drizzle(new Pool(poolConfig(url)), { schema });
    if (options.prepare) {
      const { migrate } = await import("drizzle-orm/node-postgres/migrator");
      await migrate(db, { migrationsFolder });
      await seed(db);
    }
    return db;
  }
  if (process.env.VERCEL) throw new Error("DATABASE_URL is not set: connect a PostgreSQL database to the Vercel project.");

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.DATA_DIR || path.join(process.cwd(), ".data");
  mkdirSync(dir, { recursive: true });
  const db = drizzle(new PGlite(path.join(dir, "pg")), { schema });
  await migrate(db, { migrationsFolder });
  await seed(db);
  return db;
}
