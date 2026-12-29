import { sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { clinicDate, formatDay } from "../dates";
import { milestones, pageSize, queues, type Queue } from "../follow-up";
import { STEPS } from "../progress";
import { RULES_VERSION } from "../matching";
import { EVIDENCE_VERSION } from "../report";
import { QUESTIONNAIRE_VERSION } from "../questions";
import { findPump } from "../pumps";
import type { Staff } from "../staff-auth";
import type { Db } from "./open";

export const filters = z.object({
  text: z.string().max(140).default(""),
  clinic: z.string().max(100).default(""),
  step: z.string().max(32).default(""),
  mine: z.boolean().default(false),
  queue: z.string().max(32).default(""),
  page: z.number().int().min(1).max(1000000).default(1),
});
export type Filters = z.infer<typeof filters>;
type Summary = {
  id: string;
  name: string;
  clinic: string;
  responsible: string;
  tasks: Queue[];
  step: string;
  completed: string[];
  updated: string;
  pump: string | null;
};
export type Registry = { rows: Summary[]; counts: Record<Queue, number>; total: number; matched: number };

const at = (name: string) => sql`(history->>${name}::text)::timestamptz`;
const missingVisit = sql.join(
  milestones.map(([day]) => sql`(days >= ${day} AND ${at("visit-" + day)} IS NULL)`),
  sql` OR `,
);
const open = (name: string) => sql`${at("plan-" + name)} > coalesce(${at("plan-clear")},'-infinity')`;

// Produce task labels, counts and filtering from the very same array. Only the
// last occurrence of each event type in this episode is needed.
const taskRules: Record<Queue, SQL> = {
  review: sql`needs_review`,
  submitted: sql`step='submitted' AND decision IS NULL`,
  pending: sql`decision='plan-later' OR (step='discussed' AND decision IS DISTINCT FROM 'plan-current')`,
  clarify: open("clarify"),
  training: sql`step='ordered' OR ${open("training")}`,
  issue: open("issue"),
  due: missingVisit,
  trial: sql`step='connected' AND days>=25`,
  stale: sql`step IN ('sent','opened','started') AND stale`,
};
const tasks = sql.join(
  Object.entries(taskRules).map(([key, rule]) => sql`CASE WHEN ${rule} THEN ${key}::text END`),
  sql`,`,
);
const counts = sql.join(
  Object.keys(queues).map((key) => sql`${key}::text, count(*) FILTER (WHERE ${key}=ANY(tasks))`),
  sql`,`,
);
const step = sql.join(
  [...STEPS].reverse().map(({ type }) => sql`WHEN history ? ${type} THEN ${type}::text`),
  sql` `,
);

export function registryQuery(me: Staff, f: Filters, now: Date) {
  const today = clinicDate(now);
  const scope = me.role === "region_admin" ? sql`c.region_id=${me.regionId}` : sql`c.id=${me.clinicId}`;
  return sql`
    WITH scoped AS (
      SELECT p.id,p.clinic_id,p.responsible_id,p.created_at,
        p.first_name || ' ' || p.last_name AS name, c.name AS clinic,s.name AS responsible,
        p.chosen_pump AS pump, h.history,h.decision,coalesce(h.latest,p.created_at) AS updated,
        h.latest < ${new Date(now.getTime() - 4 * 86400000).toISOString()}::timestamptz AS stale,
        r.revision IS NOT NULL AND (
          r.revision<>p.revision OR r.report->>'version' IS DISTINCT FROM ${RULES_VERSION}
          OR r.report->>'evidence' IS DISTINCT FROM ${EVIDENCE_VERSION}
          OR r.report->'questionnaire' IS DISTINCT FROM to_jsonb(${QUESTIONNAIRE_VERSION}::int)
          OR NOT (r.report ? 'reviewOn') OR r.report->>'reviewOn' <= ${today}
        ) AS needs_review
      FROM patients p JOIN clinics c ON c.id=p.clinic_id JOIN staff s ON s.id=p.responsible_id
      LEFT JOIN LATERAL (SELECT revision,report FROM patient_results WHERE patient_id=p.id
        ORDER BY created_at DESC LIMIT 1) r ON true
      CROSS JOIN LATERAL (
        SELECT jsonb_object_agg(type,last_at) AS history,max(last_at) AS latest,
          (array_agg(type ORDER BY last_at DESC) FILTER (WHERE type IN ('plan-later','plan-current','chosen')))[1] AS decision
        FROM (SELECT type,max(at) AS last_at FROM events WHERE patient_id=p.id AND
          (episode=p.episode OR type IN ('created','sent','opened','started','submitted','discussed','review'))
          GROUP BY type) t
      ) h
      WHERE ${scope}
    ), stages AS (
      SELECT *, CASE ${step} ELSE 'created' END AS step,
        ${today}::date - (${at("connected")} AT TIME ZONE 'Asia/Jerusalem')::date AS days
      FROM scoped
    ), classified AS MATERIALIZED (
      SELECT *, array_remove(ARRAY[${tasks}],NULL) AS tasks FROM stages
    ), filtered AS (
      SELECT * FROM classified WHERE
        ${f.text.trim() ? sql`strpos(name,${f.text.trim()})>0` : sql`true`}
        AND ${f.clinic ? sql`clinic_id=${f.clinic}` : sql`true`}
        AND ${f.step ? sql`step=${f.step}` : sql`true`}
        AND ${f.mine ? sql`responsible_id=${me.id}` : sql`true`}
        AND ${f.queue ? sql`${f.queue}=ANY(tasks)` : sql`true`}
    ), page AS (
      SELECT id,name,clinic,responsible,pump,updated,tasks,step,
        ARRAY(SELECT key FROM jsonb_object_keys(history) key WHERE key IN (${sql.join(
          STEPS.map((s) => sql`${s.type}`),
          sql`,`,
        )})) AS completed
      FROM filtered ORDER BY (cardinality(tasks)>0) DESC, created_at DESC, id
      LIMIT ${pageSize} OFFSET ${(f.page - 1) * pageSize}
    )
    SELECT count(*)::int AS total, jsonb_build_object(${counts}) AS counts,
      (SELECT count(*)::int FROM filtered) AS matched,
      coalesce((SELECT jsonb_agg(page) FROM page),'[]') AS rows FROM classified
  `;
}

export async function registry(db: Db, me: Staff, input: Partial<Filters> = {}, now = new Date()): Promise<Registry> {
  const result = await db.execute(registryQuery(me, filters.parse(input), now));
  const data = (result as unknown as { rows: Registry[] }).rows[0]!;
  return {
    ...data,
    rows: data.rows.map((r) => ({
      ...r,
      updated: formatDay(new Date(r.updated)),
      pump: findPump(r.pump)?.short ?? null,
    })),
  };
}
