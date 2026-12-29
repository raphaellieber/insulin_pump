import path from "node:path";
import { mkdirSync } from "node:fs";
import type { PoolConfig } from "pg";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { deploymentTarget } from "../../../scripts/deployment.mjs";
import { allowSeed, assertDataset } from "./isolation";
import { installRuntimeRole, verifyRuntimeRole } from "./runtime-role";
import { seed } from "./seed";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const migrationsFolder = path.join(process.cwd(), "drizzle");

export const databaseUrl = () => {
  const main = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
  if (process.env.VERCEL_ENV !== "preview") return main;
  if (main || process.env.MIGRATION_DATABASE_URL) throw Error("Preview requires isolated database variables");
  return process.env.PREVIEW_DATABASE_URL || "";
};

// Use the platform trust store or the project's Supabase root certificate.
export function poolConfig(connectionString: string): PoolConfig {
  const url = new URL(connectionString);
  if (!/\.supabase\.(com|co)$/.test(url.hostname)) return { connectionString, max: 5 };
  for (const name of [...url.searchParams.keys()]) if (name.startsWith("ssl")) url.searchParams.delete(name);
  const ca = process.env.SUPABASE_CA_PEM?.replaceAll("\\n", "\n");
  return { connectionString: url.toString(), max: 5, ssl: { rejectUnauthorized: true, ...(ca && { ca }) } };
}

/**
 * The open demo can run on the owner address that Neon's Vercel integration supplies. Postgres starts
 * every site connection in the restricted group. Sign-in, preview and clinical deployments still need
 * a separate server login. The direct address matters: a pooled one drops the role.
 */
export function integrationUrls(env: Record<string, string | undefined>) {
  const owner = env.DATABASE_URL_UNPOOLED;
  if (!owner || !env.VERCEL || env.VERCEL_ENV !== "production" || env.APP_MODE !== "demo") return null;
  if (env.MIGRATION_DATABASE_URL || env.PILOT_LOGIN || env.DEMO_DATA) return null;
  const runtime = new URL(owner);
  runtime.searchParams.set("options", "-c role=pump_runtime");
  return { migration: owner, runtime: runtime.toString() };
}

/** Hosted migrations always use a separate identity after a successful build. */
export async function openDb(
  options: { prepare?: boolean; grantRuntime?: boolean; seedDemo?: boolean } = {},
): Promise<Db> {
  const mode = deploymentTarget(process.env);
  if (mode === "examples") throw Error("Public examples have no database access.");
  const integration = integrationUrls(process.env);
  const runtime = integration?.runtime ?? databaseUrl();
  const migration =
    process.env.VERCEL_ENV === "preview"
      ? process.env.PREVIEW_MIGRATION_DATABASE_URL
      : (integration?.migration ?? process.env.MIGRATION_DATABASE_URL);
  const url = options.prepare ? migration : runtime;
  if (
    options.prepare &&
    (!url ||
      !runtime ||
      (!integration && new URL(url).username === new URL(runtime).username) ||
      new URL(url).pathname !== new URL(runtime).pathname)
  )
    throw Error("A separate MIGRATION_DATABASE_URL is required");
  if (process.env.VERCEL_ENV === "preview" && url && process.env.ISOLATED_PREVIEW !== "1")
    throw Error("Preview requires an isolated database");
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const pool = new Pool(poolConfig(url));
    const db = drizzle(pool, { schema });
    try {
      if (options.prepare) {
        const { migrate } = await import("drizzle-orm/node-postgres/migrator");
        await migrate(db, { migrationsFolder });
      } else await verifyRuntimeRole(pool);
      await assertDataset(db, mode);
      if (options.prepare && options.grantRuntime) await installRuntimeRole(pool);
      if (options.prepare && options.seedDemo && allowSeed(process.env, true)) await seed(db);
      return db;
    } catch {
      await pool.end();
      throw Error("Hosted database rejected. Check deployment class, schema and role permissions.");
    }
  }
  if (process.env.VERCEL)
    throw new Error("DATABASE_URL is not set: connect a PostgreSQL database to the Vercel project.");

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.DATA_DIR || path.join(process.cwd(), ".data");
  mkdirSync(dir, { recursive: true });
  const db = drizzle(new PGlite(path.join(dir, "pg")), { schema });
  await migrate(db, { migrationsFolder });
  await assertDataset(db, mode);
  if (allowSeed(process.env, false)) await seed(db);
  return db;
}
