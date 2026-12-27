// This runs only on fictional fixtures in a new schema. Nothing is committed.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { Client } from "pg";

const url = process.env.REHEARSAL_DATABASE_URL;
const client = url ? new Client({ connectionString: url }) : new PGlite();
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
  for (const file of ["0000_init", "0001_lock_tables", "0002_feedback"]) await migrate(file);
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
  await migrate("0003_patient_access");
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
  await run("ROLLBACK");
  assert.equal((await run("SELECT 1 FROM pg_namespace WHERE nspname='" + namespace + "'")).length, 0);
  console.log("Legacy invitation, draft, choice, feedback and rollback passed on " + (url ? "PostgreSQL" : "PGlite"));
} finally {
  if (client instanceof Client) await client.end();
  else await client.close();
}
