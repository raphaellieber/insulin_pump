import { expect, it } from "vitest";
import { getTableConfig, type PgTable } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import { integrationUrls, poolConfig } from "./open";

it("encrypts Supabase connections whatever the address says about ssl", () => {
  const base = "postgres://postgres.abc:p%40ss@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  for (const url of [base, `${base}?sslmode=require&supa=base-pooler.x`]) {
    const config = poolConfig(url);
    expect(config.ssl).toMatchObject({ rejectUnauthorized: true });
    expect(config.connectionString).not.toContain("sslmode");
    expect(config.connectionString).toContain("p%40ss");
  }
});

it("leaves other databases, and lookalike names, fully checked", () => {
  for (const host of ["ep-x.eu-central-1.aws.neon.tech", "supabase.com.example.org"]) {
    const url = `postgres://u:p@${host}/db?sslmode=require`;
    expect(poolConfig(url)).toEqual({ connectionString: url, max: 5 });
  }
});

it("uses the integration's address only for the open production demo, in the restricted group", () => {
  const owner = "postgres://owner:p%40ss@ep-x.eu-central-1.aws.neon.tech/db?sslmode=require";
  const env = { VERCEL: "1", VERCEL_ENV: "production", APP_MODE: "demo", DATABASE_URL_UNPOOLED: owner };
  const urls = integrationUrls(env)!;
  expect(urls.migration).toBe(owner);
  expect(new URL(urls.runtime).searchParams.get("options")).toBe("-c role=pump_runtime");
  expect(new URL(urls.runtime).password).toBe("p%40ss");
  for (const change of [
    { VERCEL: undefined },
    { VERCEL_ENV: "preview" },
    { APP_MODE: undefined },
    { APP_MODE: "clinical" },
    { PILOT_LOGIN: "required" },
    { DEMO_DATA: "on" },
    { MIGRATION_DATABASE_URL: owner },
    { DATABASE_URL_UNPOOLED: undefined },
  ])
    expect(integrationUrls({ ...env, ...change })).toBeNull();
});

it("locks every table", () => {
  const tables = Object.values(schema) as PgTable[];
  expect(tables.length).toBe(15);
  expect(tables.filter((t) => !getTableConfig(t).enableRLS)).toEqual([]);
});
