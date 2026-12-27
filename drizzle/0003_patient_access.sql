CREATE TABLE "patient_accounts" (
	"patient_id" text PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password_hash" text,
	"active" boolean DEFAULT false NOT NULL,
	"generation" integer DEFAULT 1 NOT NULL,
	"failures" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	CONSTRAINT "patient_accounts_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "patient_accounts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "patient_decisions" (
	"id" text PRIMARY KEY NOT NULL,
	"patient_id" text NOT NULL,
	"result_id" text,
	"pump" text NOT NULL,
	"reason" text NOT NULL,
	"staff_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "patient_decisions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "patient_results" (
	"id" text PRIMARY KEY NOT NULL,
	"patient_id" text NOT NULL,
	"revision" integer NOT NULL,
	"clinical" jsonb NOT NULL,
	"answers" jsonb NOT NULL,
	"report" jsonb NOT NULL,
	"reviewer" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "patient_results" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "invites" ADD COLUMN "purpose" text DEFAULT 'legacy' NOT NULL;--> statement-breakpoint
ALTER TABLE "patient_sessions" ADD COLUMN "generation" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "questionnaire_version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "revision" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "previous_draft" jsonb;--> statement-breakpoint
ALTER TABLE "patient_accounts" ADD CONSTRAINT "patient_accounts_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_decisions" ADD CONSTRAINT "patient_decisions_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_decisions" ADD CONSTRAINT "patient_decisions_result_id_patient_results_id_fk" FOREIGN KEY ("result_id") REFERENCES "public"."patient_results"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_decisions" ADD CONSTRAINT "patient_decisions_staff_id_staff_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_results" ADD CONSTRAINT "patient_results_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_results" ADD CONSTRAINT "patient_results_reviewer_staff_id_fk" FOREIGN KEY ("reviewer") REFERENCES "public"."staff"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "results_patient" ON "patient_results" USING btree ("patient_id","created_at");
--> statement-breakpoint
INSERT INTO patient_accounts (patient_id,username)
SELECT id, 'p-' || left(replace(gen_random_uuid()::text,'-',''),12) FROM patients;
--> statement-breakpoint
UPDATE invites SET expires_at = now() WHERE purpose = 'legacy' AND expires_at > now();
--> statement-breakpoint
UPDATE patient_sessions SET expires_at = now() WHERE generation = 0 AND expires_at > now();
