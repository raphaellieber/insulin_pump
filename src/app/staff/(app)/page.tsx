import { openPilot } from "@/lib/pilot";
import { PilotWorkspace } from "@/components/pilot-workspace";
import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/lib/db/client";
import { registry } from "@/lib/db/registry";
import { visibleClinics } from "@/lib/patients";
import { requireStaff } from "@/lib/staff-auth";
import { PatientList } from "./patient-list";

export const metadata: Metadata = { title: "מטופלים" };

export default async function StaffHome() {
  if(openPilot()) return <PilotWorkspace staff/>;
  const me = await requireStaff();
  const [patients, clinics] = await Promise.all([registry(await getDb(),me), visibleClinics(me)]);
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>מטופלים</h1>
        <Link href="/staff/patients/new" className="btn btn-main">פתיחת תיק חדש</Link>
      </div>
      <PatientList initial={patients} clinics={clinics.map(({ id, name }) => ({ id, name }))} />
    </div>
  );
}
