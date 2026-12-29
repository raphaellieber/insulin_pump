ALTER TABLE "patient_decisions" ADD COLUMN "episode" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "episode" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "patients" ADD COLUMN "episode" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "regions" ADD COLUMN "demo" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE regions SET demo = true WHERE name = 'מחוז השרון (הדגמה)' OR id IN (
  SELECT region_id FROM staff WHERE email IN ('region@example.org','dana@example.org','yoav@example.org','samar@example.org','maya@example.org')
);--> statement-breakpoint
UPDATE events AS e SET detail = p.chosen_pump FROM patients AS p
WHERE p.id = e.patient_id AND e.type = 'chosen' AND e.detail IS NULL AND p.chosen_pump IS NOT NULL
AND NOT EXISTS (SELECT 1 FROM patient_decisions d WHERE d.patient_id = p.id);--> statement-breakpoint
CREATE INDEX "events_episode_type" ON "events" USING btree ("patient_id","episode","type","at");