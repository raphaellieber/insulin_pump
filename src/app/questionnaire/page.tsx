import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentPatient } from "@/lib/invites";
import { saveAnswer, submitAnswers } from "./actions";
import { Wizard } from "./wizard";

export const metadata: Metadata = { title: "שאלון" };

export default async function Questionnaire() {
  const patient = await currentPatient();
  if (!patient) {
    return (
      <div className="wrap grid max-w-xl gap-6">
        <span className="spot block spot-clipboard" aria-hidden="true" />
        <h1>איך תרצו למלא את השאלון?</h1>
        <section className="panel grid gap-2">
          <h2>קיבלתם קישור מהמרפאה?</h2>
          <p>פתחו אותו או סרקו את קוד ה־QR שקיבלתם. כשתסיימו ותשלחו, התשובות יגיעו ישר לצוות. אם כבר התחלתם למלא דרך הקישור, התשובות שלכם שמורות.</p>
        </section>
        <section className="panel grid gap-3">
          <h2>אין לכם קישור?</h2>
          <p>אפשר למלא את השאלון גם בלי קישור, בלי שם ובלי פרטים מזהים. שימו לב: התשובות לא יגיעו למרפאה מעצמן. בסוף תצטרכו לשלוח אותן לצוות, או להדפיס ולהביא לפגישה.</p>
          <Link href="/questionnaire/open" className="btn btn-main justify-self-start">מילוי השאלון בלי קישור</Link>
        </section>
      </div>
    );
  }
  if (patient.submittedAt) redirect("/questionnaire/done");
  return <Wizard firstName={patient.firstName} saved={patient.answers} save={saveAnswer} submit={submitAnswers} />;
}
