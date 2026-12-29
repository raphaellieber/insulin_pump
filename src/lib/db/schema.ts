import { boolean, index, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { Answers } from "../questions";
import type { ClinicalFacts } from "../clinical";
import type { Round } from "../usability";

/*
 * RLS denies access by default. Hosted runtime grants belong only to the server identity.
 * Application queries enforce the staff member's clinic scope.
 */
const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const at = (name: string) => timestamp(name, { withTimezone: true });

export const regions = pgTable("regions", { id: id(), demo: boolean("demo").notNull().default(false), name: text("name").notNull() }).enableRLS();

export const clinics = pgTable("clinics", {
  id: id(),
  regionId: text("region_id").notNull().references(() => regions.id),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
}).enableRLS();

// Only coded observations grouped by clinic. No link to patients or staff sessions.
export const usability = pgTable("usability", {
  clinicId: text("clinic_id").primaryKey().references(() => clinics.id),
  revision: integer("revision").notNull(),
  rounds: jsonb("rounds").$type<Round[]>().notNull(),
}).enableRLS();

export const staff = pgTable("staff", {
  id: id(),
  regionId: text("region_id").notNull().references(() => regions.id),
  /** Null for a region admin, who sees every clinic in the region. */
  clinicId: text("clinic_id").references(() => clinics.id),
  role: text("role", { enum: ["region_admin", "staff"] }).notNull(),
  name: text("name").notNull(),
  title: text("title").notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  email: text("email").notNull(),
  active: boolean("active").notNull().default(true),
  failedLogins: integer("failed_logins").notNull().default(0),
  lockedUntil: at("locked_until"),
}).enableRLS();

export const staffSessions = pgTable("staff_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  staffId: text("staff_id").notNull().references(() => staff.id, { onDelete: "cascade" }),
  expiresAt: at("expires_at").notNull(),
}).enableRLS();

export const patients = pgTable(
  "patients",
  {
    id: id(),
    clinicId: text("clinic_id").notNull().references(() => clinics.id),
    responsibleId: text("responsible_id").notNull().references(() => staff.id),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    birthDate: text("birth_date").notNull(),
    phone: text("phone"),
    email: text("email"),
    clinical: jsonb("clinical").$type<ClinicalFacts>().notNull(),
    answers: jsonb("answers").$type<Answers>().notNull().default({}),
    questionnaireVersion: integer("questionnaire_version").notNull().default(1),
    revision: integer("revision").notNull().default(0),
    previousDraft: jsonb("previous_draft").$type<Answers>(),
    submittedAt: at("submitted_at"),
    episode: integer("episode").notNull().default(0),
    chosenPump: text("chosen_pump"),
    chosenReason: text("chosen_reason"),
    createdAt: at("created_at").notNull().defaultNow(),
  },
  (t) => [index("patients_clinic").on(t.clinicId)],
).enableRLS();

export const invites = pgTable(
  "invites",
  {
    id: id(),
    patientId: text("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
    purpose: text("purpose").notNull().default("legacy"),
    channel: text("channel", { enum: ["qr", "sms", "email"] }).notNull(),
    tokenHash: text("token_hash").notNull().unique(),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    expiresAt: at("expires_at").notNull(),
    createdAt: at("created_at").notNull().defaultNow(),
  },
  (t) => [index("invites_patient").on(t.patientId)],
).enableRLS();

export const patientSessions = pgTable("patient_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  patientId: text("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  expiresAt: at("expires_at").notNull(),
  generation: integer("generation").notNull().default(0),
}).enableRLS();

export const accounts = pgTable("patient_accounts", {
  patientId: text("patient_id").primaryKey().references(() => patients.id, { onDelete: "cascade" }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash"),
  active: boolean("active").notNull().default(false),
  generation: integer("generation").notNull().default(1),
  failures: integer("failures").notNull().default(0),
  lockedUntil: at("locked_until"),
}).enableRLS();

// Immutable history. A new clinical review creates a new row.
export const results = pgTable("patient_results", {
  id: id(),
  patientId: text("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  revision: integer("revision").notNull(),
  clinical: jsonb("clinical").$type<ClinicalFacts>().notNull(),
  answers: jsonb("answers").$type<Answers>().notNull(),
  report: jsonb("report").$type<import("../report").Report>().notNull(),
  reviewer: text("reviewer").references(() => staff.id),
  createdAt: at("created_at").notNull().defaultNow(),
}, t => [index("results_patient").on(t.patientId, t.createdAt)]).enableRLS();

export const decisions = pgTable("patient_decisions", {
  episode: integer("episode").notNull().default(0),
  id: id(),
  patientId: text("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
  resultId: text("result_id").references(() => results.id),
  pump: text("pump").notNull(),
  reason: text("reason").notNull(),
  staffId: text("staff_id").notNull().references(() => staff.id),
  createdAt: at("created_at").notNull().defaultNow(),
}).enableRLS();

/** One row per step a patient has reached; the progress view reads these. */
export const events = pgTable(
  "events",
  {
    episode: integer("episode").notNull().default(0),
    id: id(),
    patientId: text("patient_id").notNull().references(() => patients.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    detail: text("detail"),
    staffId: text("staff_id").references(() => staff.id),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [index("events_patient").on(t.patientId), index("events_episode_type").on(t.patientId,t.episode,t.type,t.at)],
).enableRLS();

/** Who looked at or changed which patient. Written by the server, never edited in the app. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    staffId: text("staff_id").notNull().references(() => staff.id),
    patientId: text("patient_id").references(() => patients.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [index("audit_patient").on(t.patientId)],
).enableRLS();

/** Messages the prototype would have sent. Nothing here leaves the server. */
export const outbox = pgTable("outbox", {
  id: id(),
  patientId: text("patient_id").references(() => patients.id, { onDelete: "cascade" }),
  channel: text("channel", { enum: ["sms", "email"] }).notNull(),
  recipient: text("recipient").notNull(),
  subject: text("subject"),
  body: text("body").notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
}).enableRLS();

/** Comments on the site itself from pilot users. Read with `npm run feedback`. */
export const feedback = pgTable("feedback", {
  id: id(),
  /** From pageLabel(): never a patient's personal link or file. */
  page: text("page").notNull(),
  text: text("text").notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
}).enableRLS();
