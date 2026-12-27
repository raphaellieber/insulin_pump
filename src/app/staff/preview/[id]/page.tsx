import { openPilot } from "@/lib/pilot";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Wizard } from "@/app/questionnaire/wizard";
import { PatientReceipt } from "@/components/patient-receipt";
import { Paused } from "@/components/paused";
import { audit, findPatient } from "@/lib/patients";
import { requireStaff } from "@/lib/staff-auth";

export const metadata = { title: "תצוגת מטופלים לצוות" };

export default async function PatientPreview({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.DEMO_DATA === "off") notFound();
  if (openPilot()) redirect("/questionnaire");
  const me = await requireStaff();
  const found = await findPatient(me, (await params).id);
  if (!found) notFound();
  if (process.env.PAUSE_PATIENT_ACCESS === "1") return <Paused access />;
  const { patient, clinic } = found;
  await audit(me.id, patient.id, "תצוגת מטופלים");
  return (
    <>
      <div className="wrap survey-head flex flex-wrap items-center justify-between gap-2">
        <strong>הדגמה לצוות · שינויים כאן לא יישמרו ולא יישלחו</strong>
        <Link href={"/staff/patients/" + patient.id} prefetch={false} className="link">
          חזרה לתיק
        </Link>
      </div>
      {patient.submittedAt ? (
        <PatientReceipt patient={patient} clinic={clinic} />
      ) : (
        <Wizard
          preview
          revision={patient.revision}
          migrated={patient.questionnaireVersion === 1 && !!Object.keys(patient.answers).length}
          firstName={patient.firstName}
          saved={patient.questionnaireVersion === 1 ? {} : patient.answers}
        />
      )}
    </>
  );
}
