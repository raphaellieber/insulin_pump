import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentPatient } from "@/lib/invites";
import { Wizard } from "./wizard";

export const metadata: Metadata = { title: "שאלון" };

export default async function Questionnaire() {
  const patient = await currentPatient();
  if (!patient) {
    return (
      <div className="wrap grid max-w-lg gap-3">
        <h1>צריך להיכנס דרך הקישור</h1>
        <p>השאלון נפתח מהקישור או מקוד ה־QR שקיבלתם מצוות המרפאה. אם כבר התחלתם למלא, התשובות נשמרו.</p>
      </div>
    );
  }
  if (patient.submittedAt) redirect("/questionnaire/done");
  return <Wizard firstName={patient.firstName} saved={patient.answers} />;
}
