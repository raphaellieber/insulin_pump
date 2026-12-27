import { openPilot } from "@/lib/pilot";
import { PilotWorkspace } from "@/components/pilot-workspace";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { PatientReceipt } from "@/components/patient-receipt";
import { getDb } from "@/lib/db/client";
import { clinics } from "@/lib/db/schema";
import { currentPatient } from "@/lib/invites";
import { leave } from "../actions";

export const dynamic="force-dynamic";
export const metadata: Metadata = { title: "השאלון נשלח" };

export default async function Done() {
  if(openPilot()) return <PilotWorkspace/>;
  const patient = await currentPatient();
  if (!patient?.submittedAt) redirect("/questionnaire");
  const [clinic] = await (await getDb()).select().from(clinics).where(eq(clinics.id, patient.clinicId));
  return (
    <PatientReceipt patient={patient} clinic={clinic}>
      <form action={leave}><button className="btn btn-quiet">יציאה</button></form>
    </PatientReceipt>
  );
}
