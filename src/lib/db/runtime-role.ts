import type { Pool } from "pg";

// The DBA creates this NOLOGIN group and grants membership only to the dedicated
// server login. No browser-facing role receives a policy. Clinic scoping remains
// mandatory in the application, which authenticates the individual staff member.
const rights = {
  regions: "select",
  clinics: "select",
  staff: "select, update (failed_logins, locked_until)",
  staff_sessions: "select, insert, delete",
  patient_sessions: "select, insert, delete",
  invites: "select, insert, update, delete",
  patient_accounts: "select, insert, update",
  patients: "select, insert, update",
  usability: "select, insert, update",
  patient_results: "select, insert",
  patient_decisions: "select, insert",
  events: "select, insert",
  audit_log: "select, insert",
  feedback: "select, insert",
  outbox: "select, insert",
} as const;

export async function installRuntimeRole(pool: Pool) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const group = await client.query(
      "select 1 from pg_roles where rolname='pump_runtime' and not rolcanlogin and not rolsuper and not rolbypassrls",
    );
    if (!group.rowCount) throw Error("Missing dedicated runtime group");
    await client.query("GRANT USAGE ON SCHEMA public TO pump_runtime");
    for (const [table, access] of Object.entries(rights)) {
      await client.query(`GRANT ${access} ON public.${table} TO pump_runtime`);
      await client.query(`DROP POLICY IF EXISTS pump_server ON public.${table}`);
      await client.query(`CREATE POLICY pump_server ON public.${table} TO pump_runtime USING (true) WITH CHECK (true)`);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function verifyRuntimeRole(pool: Pool) {
  const result = await pool.query(
    `
    SELECT 1 FROM pg_roles r WHERE rolname=current_user AND NOT (rolsuper OR rolbypassrls OR rolcreaterole)
      AND pg_has_role(current_user,'pump_runtime','USAGE')
      AND NOT EXISTS (
        SELECT FROM unnest($1::text[]) AS names(name)
        LEFT JOIN pg_tables t ON t.schemaname='public' AND t.tablename=name
        LEFT JOIN pg_policies p ON p.schemaname='public' AND p.tablename=name AND p.policyname='pump_server'
        WHERE t.tablename IS NULL OR NOT t.rowsecurity OR p.policyname IS NULL OR NOT ('pump_runtime'=ANY(p.roles))
          OR pg_has_role(current_user,t.tableowner,'MEMBER')
          OR NOT has_table_privilege(current_user,'public.'||name,'SELECT')
      ) AND NOT has_table_privilege(current_user,'public.audit_log','UPDATE,DELETE,TRUNCATE')
    `,
    [Object.keys(rights)],
  );
  if (!result.rowCount) throw Error("Use a restricted server login with the pump_runtime group");
}
