// This runs only on fictional fixtures in a new schema. Nothing is committed.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { Client } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { registry, registryQuery, filters } from "../src/lib/db/registry";
import * as schema from "../src/lib/db/schema";
import { poolConfig } from "../src/lib/db/open";

const journal: { entries: { tag: string }[] } = JSON.parse(readFileSync("drizzle/meta/_journal.json", "utf8"));
const url = process.env.REHEARSAL_DATABASE_URL;
const client = url ? new Client(poolConfig(url)) : new PGlite();
if (client instanceof Client) await client.connect();
const namespace = "rehearsal_" + crypto.randomUUID().replaceAll("-", "");
const run = async (sql: string) => {
  if (client instanceof Client) return (await client.query(sql)).rows;
  return (await client.query(sql)).rows;
};
async function migrate(file: string) {
  const sql = readFileSync("drizzle/" + file + ".sql", "utf8").replaceAll('"public".', '"' + namespace + '".');
  for (const statement of sql.split("--> statement-breakpoint")) if (statement.trim()) await run(statement);
}
try {
  await run("BEGIN");
  await run("CREATE SCHEMA " + namespace);
  await run("SET LOCAL search_path TO " + namespace);
  for (const { tag } of journal.entries.slice(0, 3)) await migrate(tag);
  await run("INSERT INTO regions VALUES ('r','test')");
  await run("INSERT INTO clinics VALUES ('c','r','test','')");
  await run(
    "INSERT INTO staff(id,region_id,clinic_id,role,name,title,username,password_hash,email) VALUES ('s','r','c','staff','test','','staff','disabled','')",
  );
  await run(`INSERT INTO patients(id,clinic_id,responsible_id,first_name,last_name,birth_date,clinical,answers,submitted_at,chosen_pump)
    VALUES ('a','c','s','demo','a','2000-01-01','{}','{}',null,null),
    ('b','c','s','demo','b','2000-01-01','{}','{"phone":"android"}',null,null),
    ('c','c','s','demo','c','2000-01-01','{}','{"control":"pump"}',now(),'minimed-780g')`);
  await run(
    "INSERT INTO invites(id,patient_id,channel,token_hash,expires_at) VALUES ('i','a','qr','old',now()+interval '1 hour')",
  );
  await run("INSERT INTO patient_sessions VALUES ('old','b',now()+interval '1 hour')");
  await run("INSERT INTO feedback(id,page,text) VALUES ('mock','/','demo')");
  await run("INSERT INTO events(id,patient_id,type) VALUES ('historic','c','chosen')");
  await run("INSERT INTO regions VALUES ('legacy','מחוז השרון (הדגמה)')");
  for (const { tag } of journal.entries.slice(3)) {
    await run("SAVEPOINT migration");
    await migrate(tag);
    await run("ROLLBACK TO SAVEPOINT migration");
    await migrate(tag);
  }
  assert.equal((await run("SELECT 1 FROM regions WHERE id='legacy' AND demo")).length, 1);
  assert.equal((await run("SELECT 1 FROM regions WHERE id='r' AND NOT demo")).length, 1);
  assert.equal((await run("SELECT 1 FROM events WHERE id='historic' AND detail='minimed-780g'")).length, 1);
  assert.equal((await run("SELECT 1 FROM usability")).length, 0);
  assert.equal((await run("SELECT 1 FROM patients WHERE episode=0")).length, 3);
  // Previous code still inserts records without the new columns during rollout.
  await run("INSERT INTO events(id,patient_id,type) VALUES ('prior','a','created')");
  assert.equal((await run("SELECT 1 FROM events WHERE episode=0 AND id='prior'")).length, 1);
  await run("SAVEPOINT cutover");
  await run("UPDATE patients SET episode=1 WHERE id='a'");
  await run("ROLLBACK TO SAVEPOINT cutover");
  assert.equal((await run("SELECT 1 FROM patients WHERE episode=0")).length, 3);
  console.log("Rehearsed through", journal.entries.at(-1)!.tag);
  assert.equal((await run("SELECT 1 FROM patient_accounts WHERE NOT active AND password_hash IS NULL")).length, 3);
  assert.equal((await run("SELECT 1 FROM patient_sessions WHERE expires_at>now()")).length, 0);
  assert.equal((await run("SELECT 1 FROM invites WHERE expires_at>now()")).length, 0);
  assert.equal(
    (
      await run(
        "SELECT 1 FROM patients WHERE questionnaire_version=1 AND (answers->>'phone'='android' OR (submitted_at IS NOT NULL AND chosen_pump='minimed-780g'))",
      )
    ).length,
    2,
  );
  assert.equal((await run("SELECT 1 FROM feedback")).length, 1);
  assert.equal((await run("SELECT 1 FROM patient_results")).length, 0);
  if (client instanceof Client) {
    // Synthetic regional load, using only the isolated schema inside this transaction.
    await run(`INSERT INTO patients(id,clinic_id,responsible_id,first_name,last_name,birth_date,clinical)
      SELECT 'load-'||i,'c','s','fixture',i::text,'1990-01-01','{}' FROM generate_series(1,1500) i`);
    await run(`INSERT INTO events(id,patient_id,type,at)
      SELECT 'load-'||i||'-'||j,'load-'||i,
        CASE WHEN j=1 THEN 'submitted' WHEN j%2=0 THEN 'plan-issue' ELSE 'plan-clear' END,now()+j*interval '1 second'
        FROM generate_series(1,1500) i CROSS JOIN generate_series(1,40) j`);
    await run("ANALYZE patients");
    await run("ANALYZE events");
    const db = drizzle(client, { schema });
    const [viewer] = await db.select().from(schema.staff);
    const query = registryQuery(viewer!, filters.parse({}), new Date());
    const plan = await db.execute(sql`EXPLAIN (ANALYZE, FORMAT JSON) ${query}`);
    const root = plan.rows[0]!["QUERY PLAN"] as { Plan: { "Node Type": string }; "Execution Time": number }[];
    assert.ok(root[0]!["Execution Time"] > 0);
    const times: number[] = [];
    let size = 0;
    const before = process.memoryUsage().heapUsed;
    for (let i = 0; i < 20; i++) {
      const start = performance.now();
      const page = await registry(db, viewer!, { page: i + 1 });
      times.push(performance.now() - start);
      assert.equal(page.total, 1503);
      assert.equal(page.counts.issue, 1500);
      assert.equal(page.rows.length, 25);
      size = Math.max(size, Buffer.byteLength(JSON.stringify(page)));
    }
    assert.ok(size < 25000);
    console.log("1503 records / 60001 events", {
      plan: root[0]!.Plan["Node Type"],
      executionMs: root[0]!["Execution Time"],
      p95Ms: Math.round(times.sort((a, b) => a - b)[18]!),
      maxPageBytes: size,
      heapDeltaBytes: process.memoryUsage().heapUsed - before,
    });
  }
  await run("ROLLBACK");
  assert.equal((await run("SELECT 1 FROM pg_namespace WHERE nspname='" + namespace + "'")).length, 0);
  console.log("Legacy invitation, draft, choice, feedback and rollback passed on " + (url ? "PostgreSQL" : "PGlite"));
} finally {
  if (client instanceof Client) await client.end();
  else await client.close();
}
