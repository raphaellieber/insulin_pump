import Link from "next/link";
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
        <span className="spot block spot-clipboard" aria-hidden="true" />
        <h1>כדי להיכנס לשאלון צריך קישור</h1>
        <p>פתחו את הקישור או סרקו את קוד ה־QR שקיבלתם מצוות המרפאה. אם כבר התחלתם למלא, התשובות שלכם שמורות.</p>
        <Link className="btn btn-main mt-3 justify-self-start" href="/">חזרה לדף הבית</Link>
      </div>
    );
  }
  if (patient.submittedAt) redirect("/questionnaire/done");
  return <Wizard firstName={patient.firstName} saved={patient.answers} />;
}
