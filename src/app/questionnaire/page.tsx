import { openPilot } from "@/lib/pilot";
import { PilotWorkspace } from "@/components/pilot-workspace";
import type { Metadata } from "next";

import { redirect } from "next/navigation";
import { currentPatient } from "@/lib/invites";
import { saveAnswer, submitAnswers, leave } from "./actions";
import { Wizard } from "./wizard";

export const dynamic="force-dynamic";
export const metadata: Metadata = { title: "שאלון" };

export default async function Questionnaire() {
  if(openPilot()) return <PilotWorkspace/>;
  const patient = await currentPatient();
  if (!patient) redirect("/patient/login");
  if (patient.submittedAt) redirect("/questionnaire/done");
  return (
    <>
      <form className="wrap survey-head flex items-center justify-between" action={leave}>
        <strong>שאלון לקראת הפגישה</strong>
        <button className="link min-h-11">יציאה</button>
      </form>
      <Wizard
        revision={patient.revision}
        migrated={patient.questionnaireVersion === 1 && !!Object.keys(patient.answers).length}
        firstName={patient.firstName}
        saved={patient.questionnaireVersion === 1 ? {} : patient.answers}
        save={saveAnswer.bind(null, patient.id)}
        submit={submitAnswers.bind(null, patient.id)}
      />
    </>
  );
}
