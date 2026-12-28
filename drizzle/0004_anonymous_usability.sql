CREATE TABLE "usability" (
	"clinic_id" text PRIMARY KEY NOT NULL,
	"revision" integer NOT NULL,
	"rounds" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "usability" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "usability" ADD CONSTRAINT "usability_clinic_id_clinics_id_fk" FOREIGN KEY ("clinic_id") REFERENCES "public"."clinics"("id") ON DELETE no action ON UPDATE no action;