import { openPilot } from "@/lib/pilot";
import { PilotWorkspace } from "@/components/pilot-workspace";
import type { Metadata } from "next";
import Link from "next/link";
import { formatDay } from "@/lib/dates";
import { listPatients, visibleClinics } from "@/lib/patients";
import { queueFor } from "@/lib/follow-up";
import { attention, currentStep, trialDaysLeft } from "@/lib/progress";
import { findPump } from "@/lib/pumps";
import { requireStaff } from "@/lib/staff-auth";
import { PatientList, type Row } from "./patient-list";

export const metadata: Metadata = { title: "מטופלים" };

export default async function StaffHome() {
  if(openPilot()) return <PilotWorkspace staff/>;
  const me = await requireStaff();
  const [patients, clinics] = await Promise.all([listPatients(me), visibleClinics(me)]);
  const rows: Row[] = patients.map((p) => {
    const flag = attention(p.events);
    const connected = p.events.findLast((e) => e.type === "connected")?.at;
    const left = trialDaysLeft(connected);
    return {
      tasks:queueFor(p.events,p.needsReview),
      id: p.id, name: `${p.firstName} ${p.lastName}`, clinicId: p.clinicId, clinic: p.clinic,
      responsible: p.responsible, mine: p.responsibleId === me.id, step: currentStep(p.events.map((e) => e.type)),
      updated: formatDay(p.events.at(-1)?.at ?? p.createdAt), pump: findPump(p.chosenPump)?.short ?? null,
      flag: p.needsReview ? "נתונים השתנו, נדרשת בדיקה חוזרת" : flag === "submitted" ? "השאלון התקבל, צריך לתאם שיחה" : flag === "stale" ? "אין התקדמות כמה ימים, כדאי לשלוח תזכורת"
        : flag === "trial" ? (left == null ? "עברו 30 יום, צריך לקבוע ביקורת" : `ימים עד סוף תקופת הניסיון: ${left}`) : null,
    };
  });
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>מטופלים</h1>
        <Link href="/staff/patients/new" className="btn btn-main">פתיחת תיק חדש</Link>
      </div>
      <PatientList rows={rows} clinics={clinics.map(({ id, name }) => ({ id, name }))} />
    </div>
  );
}
