import { beforeAll, afterAll, expect, test, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq, sql } from "drizzle-orm";
import { seed } from "./seed";
import * as t from "./schema";
import { registry } from "./registry";
import type { Pool } from "pg";
import { installRuntimeRole, verifyRuntimeRole } from "./runtime-role";
import { finishLogin } from "./staff-login";
import { assertDataset, provision, retireDemo } from "./isolation";
import { writeRecord } from "./safe";
import { sendFeedback } from "../../app/feedback-action";
import { choosePump, sendLink, disablePatient, updateClinical, markStep, recordCare } from "../../app/staff/actions";
import { activeHistory, nextManualStep } from "../progress";
import { makeReport } from "../report";

const client = new PGlite();
const db = drizzle(client, { schema: t });
let me: typeof t.staff.$inferSelect;
let sample: typeof t.patients.$inferSelect;
vi.mock("server-only", () => ({}));
vi.mock("./client", () => ({ getDb: async () => db }));
vi.mock("../staff-auth", () => ({ requireStaff: async () => me }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
beforeAll(async () => {
  await migrate(db, { migrationsFolder: "drizzle" });
  await db
    .transaction(async (tx) => {
      await provision(tx, {
        region: "test",
        clinic: "fiction",
        name: "staff",
        email: "test@example.invalid",
        username: "user",
        phone: "",
        passwordHash: "disabled",
      });
      await assertDataset(tx, "clinical");
      await expect(assertDataset(tx, "demo")).rejects.toThrow();
      expect((await tx.select().from(t.staff)).length).toBe(1);
      throw Error("rollback fixture");
    })
    .catch((e) => {
      if (e.message !== "rollback fixture") throw e;
    });
  await seed(db);
  me = (await db.select().from(t.staff).where(eq(t.staff.username, "dana")))[0]!;
  sample = (await db.select().from(t.patients).where(eq(t.patients.responsibleId, me.id))).find(
    (p) => p.clinical.pregnancy === "planning",
  )!;
}, 30000);
afterAll(async () => {
  await client.close();
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
};
test("a stale clinical form cannot undo another staff edit", async () => {
  const values = { diabetesType: "type1", weightKg: "61", dailyUnits: "57", pregnancy: "no", criteria: "hba1c" };
  expect(await updateClinical(sample.id, 0, null, form(values))).toBe("saved");
  const conflict = await updateClinical(sample.id, 0, null, form({ ...values, dailyUnits: "38", weightKg: "89" }));
  expect(conflict).toMatchObject({ current: { dailyUnits: 57, weightKg: 61 } });
  await updateClinical(sample.id, 1, null, form(values));
  expect((await db.select().from(t.patients).where(eq(t.patients.id, sample.id)))[0]).toMatchObject({
    revision: 1,
    clinical: { dailyUnits: 57, weightKg: 61 },
  });
});

test("concurrent staff counter transitions enforce lock and reject stale credentials", async () => {
  const states = await Promise.all(Array.from({ length: 5 }, () => finishLogin(db, me, false)));
  expect(states.filter((s) => s === "locked")).toHaveLength(1);
  expect(await finishLogin(db, me, true)).toBe("locked");
  await db.update(t.staff).set({ lockedUntil: null }).where(eq(t.staff.id, me.id));
  expect(await finishLogin(db, { ...me, passwordHash: "old" }, true)).toBe("wrong");
  expect(await db.select().from(t.staffSessions)).toHaveLength(0);
});

test("access and audit roll back together, database errors never log parameter text", async () => {
  const marker = "SYNTHETIC_PRIVATE_MARKER";
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    await sendLink(sample.id, "qr");
    const before = await db.select().from(t.invites);
    expect(before).toHaveLength(1);
    await db.execute(sql`ALTER TABLE audit_log ADD CONSTRAINT simulated_error CHECK(false) NOT VALID`);
    expect(await disablePatient(sample.id)).toBe(false);
    expect(await sendLink(sample.id, "sms")).toHaveProperty("error");
    expect(await db.select().from(t.invites)).toEqual(before);
    expect(await db.select().from(t.outbox)).toHaveLength(0);
    await db.execute(sql`ALTER TABLE feedback ADD CONSTRAINT simulated_error CHECK(false)`);
    expect(await sendFeedback("/", null, form({ text: marker }))).toMatchObject({ sent: false });
    await expect(
      writeRecord(db, "record", async (tx) => {
        await tx.insert(t.auditLog).values({ staffId: me.id, patientId: sample.id, action: marker });
      }),
    ).rejects.toThrow(/^Write failed \([0-9a-f-]+\)$/);
    expect(log.mock.calls.map((args) => args[1].operation)).toEqual(["access", "access", "feedback", "record"]);
    expect(JSON.stringify(log.mock.calls)).not.toContain(marker);
    expect(log.mock.calls.every((args) => args[1].reference && args.length === 2)).toBe(true);
  } finally {
    log.mockRestore();
    await db.execute(sql`ALTER TABLE audit_log DROP CONSTRAINT IF EXISTS simulated_error`);
    await db.execute(sql`ALTER TABLE feedback DROP CONSTRAINT IF EXISTS simulated_error`);
  }
});

test("choice requires submission, discussion and the report the staff member actually saw", async () => {
  const p = (await db.select().from(t.patients).where(eq(t.patients.clinicId, me.clinicId!))).find(
    (p) => !p.submittedAt,
  )!;
  const seen = { episode: 0, revision: 0, resultId: null, previousId: null };
  const decision = form({ pump: "omnipod-5", reason: "fixture", legacy: "on" });
  expect(await choosePump(p.id, seen, null, decision)).not.toBe("saved");
  expect(nextManualStep(new Set(["chosen"]))).toBeUndefined();
  await db.update(t.patients).set({ submittedAt: new Date(), questionnaireVersion: 2 }).where(eq(t.patients.id, p.id));
  await db.insert(t.events).values({ patientId: p.id, type: "submitted" });
  expect(await choosePump(p.id, seen, null, decision)).not.toBe("saved");
  await markStep(p.id, 0, form({ step: "discussed" }));
  expect(await choosePump(p.id, seen, null, decision)).not.toBe("saved");
  const report = makeReport(p.clinical, p.birthDate, {});
  const add = async () =>
    (
      await db
        .insert(t.results)
        .values({ patientId: p.id, revision: 0, clinical: p.clinical, answers: {}, report })
        .returning()
    )[0]!;
  const old = await add();
  const fresh = await add();
  expect(await choosePump(p.id, { ...seen, resultId: old.id }, null, decision)).not.toBe("saved");
  expect(await choosePump(p.id, { ...seen, resultId: fresh.id }, null, decision)).toBe("saved");
});

test("legacy manual review and a switch preserve old records without inheriting visits", async () => {
  const p = (await db.select().from(t.patients).where(eq(t.patients.chosenPump, "tandem-tslim")))[0]!;
  const seen = { episode: 0, revision: 0, resultId: null, previousId: null };
  const decision = form({ pump: "omnipod-5", reason: "switch" });
  await db.insert(t.events).values({ patientId: p.id, type: "visit-3" });
  expect(await choosePump(p.id, seen, null, decision)).not.toBe("saved");
  decision.set("legacy", "on");
  expect(await choosePump(p.id, seen, null, decision)).not.toBe("saved");
  decision.set("switch", "on");
  expect(await choosePump(p.id, seen, null, decision)).toBe("saved");
  await markStep(p.id, 0, form({ step: "ordered" }));
  await recordCare(p.id, 0, form({ care: "issue" }));
  const history = await db.select().from(t.events).where(eq(t.events.patientId, p.id));
  expect(activeHistory(history, 0).map((e) => e.type)).toEqual(
    expect.arrayContaining(["ordered", "connected", "visit-3"]),
  );
  const current = activeHistory(history, 1).map((e) => e.type);
  for (const k of ["ordered", "connected", "visit-3", "plan-issue"]) expect(current).not.toContain(k);
  expect(nextManualStep(new Set(current))?.type).toBe("ordered");
  const row = (await registry(db, me)).rows.find((r) => r.id === p.id);
  expect(row).toMatchObject({ step: "chosen", tasks: [] });
});

test("queue rules handle open support, resolved decisions, stale invitations and completed visits", async () => {
  const cases: [string[], string[], boolean?][] = [
    [["discussed", "plan-current"], []],
    [["discussed", "plan-current", "plan-issue", "plan-clear"], []],
    [
      ["submitted", "plan-later", "plan-clarify"],
      ["pending", "clarify"],
    ],
    [["discussed", "plan-later"], ["pending"]],
    [["plan-later", "chosen"], []],
    [["plan-training", "plan-issue"], ["review", "training", "issue"], true],
    [["plan-issue", "plan-clear"], []],
    [["connected", "visit-3"], []],
    [["sent"], ["stale"]],
    [["opened"], ["stale"]],
    [["started"], ["stale"]],
  ];
  for (const [i, [types, expected, review]] of cases.entries()) {
    const [p] = await db
      .insert(t.patients)
      .values({
        firstName: "queue",
        lastName: String(i),
        clinical: sample.clinical,
        birthDate: sample.birthDate,
        responsibleId: me.id,
        clinicId: me.clinicId!,
      })
      .returning();
    const patientId = p!.id;
    if (review)
      await db
        .insert(t.results)
        .values({
          patientId,
          clinical: p!.clinical,
          revision: 1,
          answers: {},
          report: makeReport(sample.clinical, sample.birthDate, {}),
        });
    await db
      .insert(t.events)
      .values(types.map((type, k) => ({ patientId, type, at: new Date(Date.parse("2026-07-01T22:00Z") + k * 1000) })));
    const get = async (day: string) =>
      (await registry(db, me, { text: "queue" }, new Date(day))).rows.find((r) => r.id === patientId)!.tasks;
    expect(await get("2026-07-07"), types.join(" ")).toEqual(expected);
    if (expected.includes("stale")) expect(await get("2026-07-02")).toEqual([]);
    if (types.includes("connected")) expect(await get("2026-07-29")).toEqual(["due", "trial"]);
    await db.delete(t.patients).where(eq(t.patients.id, patientId));
  }
});

test("clinic scope, global task totals and page boundaries stay consistent", async () => {
  const rows = Array.from({ length: 55 }, (_, i) => ({
    firstName: "fixture",
    lastName: String(i),
    birthDate: "1980-02-03",
    clinical: sample.clinical,
    clinicId: me.clinicId!,
    responsibleId: me.id,
  }));
  const added = await db.insert(t.patients).values(rows).returning();
  await db.insert(t.events).values(added.map((p) => ({ patientId: p.id, type: "submitted" })));
  const first = await registry(db, me, { text: "fixture", queue: "submitted", mine: true });
  const last = await registry(db, me, { text: "fixture", page: 3 });
  expect(first).toMatchObject({ total: 60, matched: 55 });
  expect(first.rows).toHaveLength(25);
  expect(last.rows).toHaveLength(5);
  expect(first.counts).toEqual(last.counts);
  expect(first.rows.some((r) => last.rows.some((s) => r.id === s.id))).toBe(false);
  const foreign = (await db.select().from(t.clinics)).find((c) => c.id !== me.clinicId)!;
  expect((await registry(db, me, { clinic: foreign.id })).matched).toBe(0);
  const admin = (await db.select().from(t.staff).where(eq(t.staff.role, "region_admin")))[0]!;
  expect((await registry(db, admin, { clinic: foreign.id })).matched).toBeGreaterThan(0);
  expect((await registry(db, me, { queue: "submitted" })).matched).toBe(first.counts.submitted);
});

test("current care, deferred choices, stale reports and clinic midnight agree with task filters", async () => {
  const p = sample;
  const tasks = async (when = "2026-07-26T21:00Z") =>
    (await registry(db, me, { text: p.firstName }, new Date(when))).rows[0]!.tasks;
  const add = async (type: string, at: string) =>
    db.insert(t.events).values({ patientId: p.id, type, at: new Date(at) });
  await add("plan-current", "2026-07-01");
  expect(await tasks()).toEqual([]);
  await add("plan-later", "2026-07-02");
  expect(await tasks()).toEqual(["pending"]);
  await add("discussed", "2026-07-03");
  await add("chosen", "2026-07-04");
  await add("connected", "2026-07-01T22:00Z");
  await db
    .insert(t.results)
    .values({
      patientId: p.id,
      clinical: p.clinical,
      answers: {},
      report: makeReport(p.clinical, p.birthDate, {}),
      revision: 99,
    });
  expect(await tasks("2026-07-26T20:59Z")).toEqual(["review", "due"]);
  expect(await tasks()).toEqual(["review", "due", "trial"]);
});
test("runtime role can record history but cannot edit the audit trail or own tables", async () => {
  const session = {
    query: async (sql: string, params?: unknown[]) => {
      const result = await client.query(sql, params);
      return { ...result, rowCount: result.rows.length };
    },
    release: () => {},
  };
  const pool = { ...session, connect: async () => session } as unknown as Pool;
  await client.exec("CREATE ROLE pump_runtime NOLOGIN; CREATE ROLE server_test LOGIN IN ROLE pump_runtime");
  await installRuntimeRole(pool);
  await expect(verifyRuntimeRole(pool)).rejects.toThrow();
  try {
    await client.exec("SET ROLE server_test");
    await verifyRuntimeRole(pool);
    expect((await registry(db, me)).total).toBeGreaterThan(0);
    await db.insert(t.auditLog).values({ staffId: me.id, action: "test" });
    await expect(db.delete(t.auditLog).execute()).rejects.toThrow();
    await expect(db.update(t.regions).set({ demo: false }).execute()).rejects.toThrow();
  } finally {
    await client.exec("RESET ROLE");
  }
});

test("demo promotion fails even after revocation, and sessions are removed", async () => {
  await expect(assertDataset(db, "clinical")).rejects.toThrow();
  await sendLink(sample.id, "qr");
  await finishLogin(db, me, true);
  expect(await db.select().from(t.staffSessions)).toHaveLength(1);
  await retireDemo(db);
  expect(await db.select().from(t.staffSessions)).toHaveLength(0);
  expect(await finishLogin(db, me, true)).toBe("wrong");
  expect(await db.select().from(t.invites)).toHaveLength(0);
  await expect(assertDataset(db, "clinical")).rejects.toThrow();
});
