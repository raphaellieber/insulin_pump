import type { Metadata } from "next";
import { assignableStaff } from "@/lib/patients";
import { requireStaff } from "@/lib/staff-auth";
import { NewPatientForm } from "./form";

export const metadata: Metadata = { title: "הוספה" };

export default async function NewPatient() {
  const me = await requireStaff();
  const staff = await assignableStaff(me);
  return (
    <div className="grid max-w-3xl gap-6">
      <h1>הוספת מטופל או מטופלת</h1>
      <NewPatientForm staff={staff} me={me.id} />
    </div>
  );
}
