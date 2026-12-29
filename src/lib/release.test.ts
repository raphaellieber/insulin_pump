import { test, expect, vi } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reviewDigest } from "../../scripts/review-build.mjs";
import { deploymentTarget } from "../../scripts/deployment.mjs";
import { releaseAvailable } from "./release";
import { openDb } from "./db/open";
import { DEMO_PASSWORD } from "./db/seed";
import { allowSeed } from "./db/isolation";
import { proxy } from "../proxy";

const clinical = { APP_MODE: "clinical", DEMO_DATA: "off", DATABASE_URL: "fixture" };
test("clinical target requires explicit configuration and expires at Jerusalem midnight", () => {
  expect(deploymentTarget({})).toBe("demo");
  for (const env of [
    { DEMO_DATA: "off" },
    { CLINICAL_RELEASE: "1" },
    { APP_MODE: "clinical" },
    { ...clinical, VERCEL_ENV: "preview" },
    { PILOT_LOGIN: "required", DATABASE_URL: "fixture" },
  ])
    expect(() => deploymentTarget(env)).toThrow();
  expect(releaseAvailable(clinical, "demo")).toBe(false);
  expect(releaseAvailable(clinical, "clinical", "")).toBe(false);
  const date = "2026-07-01";
  expect(releaseAvailable(clinical, "clinical", date, new Date("2026-06-30T20:59Z"))).toBe(true);
  expect(releaseAvailable(clinical, "clinical", date, new Date("2026-06-30T21:00Z"))).toBe(false);
  try {
    for (const [name, value] of Object.entries({ ...clinical, BUILT_TARGET: "clinical", APPROVED_UNTIL: date }))
      vi.stubEnv(name, value);
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-30T20:59Z"));
    expect(proxy()).toBeUndefined();
    vi.advanceTimersByTime(60000);
    expect(proxy()?.status).toBe(503);
  } finally {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  }
});

test("worker, model vectors, asset preparation and locked dependencies invalidate signoff", () => {
  const root = mkdtempSync(join(tmpdir(), "pump-manifest-"));
  try {
    for (const dir of ["src", "public/audio", "public/carbs", "scripts"])
      mkdirSync(join(root, dir), { recursive: true });
    const paths = [
      "package-lock.json",
      "scripts/prepare-carbs.mjs",
      "public/carbs/plate-worker.js",
      "public/carbs/plate-v1.bin",
    ];
    for (const file of paths) writeFileSync(join(root, file), "before");
    for (const file of paths) {
      const digest = reviewDigest(root);
      writeFileSync(join(root, file), "after");
      expect(reviewDigest(root)).not.toEqual(digest);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("hosted seeds require explicit demo configuration and a private password", () => {
  expect(allowSeed({}, true)).toBe(false);
  expect(allowSeed(clinical, true)).toBe(false);
  expect(() => allowSeed({ APP_MODE: "demo", DEMO_DATA: "on" }, true)).toThrow();
  expect(() => allowSeed({ APP_MODE: "demo", DEMO_DATA: "on", DEMO_PASSWORD }, true)).toThrow();
  expect(allowSeed({ APP_MODE: "demo", DEMO_DATA: "on", DEMO_PASSWORD: crypto.randomUUID() }, true)).toBe(true);
});
test("rejects shared migration credentials and unisolated previews before connecting", async () => {
  try {
    vi.stubEnv("APP_MODE", "demo");
    vi.stubEnv("DEMO_DATA", "on");
    vi.stubEnv("DATABASE_URL", "postgres://server@localhost:1/fixture");
    vi.stubEnv("MIGRATION_DATABASE_URL", "postgres://server@localhost:1/fixture");
    await expect(openDb({ prepare: true })).rejects.toThrow("separate");
    vi.stubEnv("MIGRATION_DATABASE_URL", "postgres://owner@localhost:1/fixture");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("ISOLATED_PREVIEW", undefined);
    await expect(openDb({ prepare: true })).rejects.toThrow("isolated");
    await expect(openDb()).rejects.toThrow("isolated");
  } finally {
    vi.unstubAllEnvs();
  }
});

test("public Vercel examples ignore inherited database URLs at build and runtime", async () => {
  const env = { VERCEL: "1", VERCEL_ENV: "production", DATABASE_URL: "postgres://fixture@localhost:1/unused" };
  expect(deploymentTarget(env)).toBe("examples");
  expect(releaseAvailable(env, "examples")).toBe(true);
  expect(releaseAvailable({ ...env, APP_MODE: "demo" }, "examples")).toBe(false);
  expect(releaseAvailable({ ...env, ...clinical }, "examples")).toBe(false);
  expect(() => deploymentTarget({ ...env, PILOT_LOGIN: "required" })).toThrow();
  expect(() => deploymentTarget({ ...env, DEMO_DATA: "on" })).toThrow();
  expect(() => deploymentTarget({ ...env, APP_MODE: "demo", DATABASE_URL: "" })).toThrow();
  const setup = spawnSync(process.execPath, ["--import", "tsx", "scripts/setup-db.ts"], {
    env: {
      ...process.env,
      ...env,
      APP_MODE: undefined,
      DEMO_DATA: undefined,
      CLINICAL_RELEASE: undefined,
      PILOT_LOGIN: undefined,
    },
    encoding: "utf8",
  });
  expect(setup.status).toBe(0);
  expect(setup.stdout).toContain("Public examples only");
  try {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    for (const key of ["APP_MODE", "DEMO_DATA", "PILOT_LOGIN", "CLINICAL_RELEASE"]) vi.stubEnv(key, undefined);
    await expect(openDb()).rejects.toThrow("no database access");
    await expect(openDb({ prepare: true })).rejects.toThrow("no database access");
  } finally {
    vi.unstubAllEnvs();
  }
}, 30_000);

test("hosted build failure prevents database preparation", () => {
  const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts;
  expect(scripts["vercel-build"]).toBe("next build && tsx scripts/setup-db.ts");
  expect(scripts["prevercel-build"]).not.toContain("setup-db");
});
