"use client";
import { startTransition, useActionState } from "react";
import { addPatient } from "@/app/staff/actions";
import { BirthDate } from "@/components/birth-date";
import { ClinicalFields } from "../../clinical-fields";

export function NewPatientForm({ staff, me }: { staff: { id: string; name: string; title: string }[]; me: string }) {
  const [error, action, pending] = useActionState(addPatient, null);
  return (
    // Submitted by hand because a form action clears every field when the server returns an error.
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="grid gap-6">
      <section className="panel grid gap-4">
        <h2>פרטים אישיים</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field"><span>שם פרטי</span><input name="firstName" required maxLength={60} autoComplete="off" /></label>
          <label className="field"><span>שם משפחה</span><input name="lastName" required maxLength={60} autoComplete="off" /></label>
          <label className="field"><span>טלפון נייד</span><input name="phone" type="tel" dir="ltr" autoComplete="off" /></label>
          <label className="field"><span>אימייל</span><input name="email" type="email" dir="ltr" autoComplete="off" /></label>
          <BirthDate />
          <label className="field"><span>באחריות</span>
            <select name="responsibleId" defaultValue={staff.some((s) => s.id === me) ? me : ""} required>
              <option value="" disabled>בחרו</option>
              {staff.map((s) => <option key={s.id} value={s.id}>{s.name}, {s.title}</option>)}
            </select>
          </label>
        </div>
        <p className="text-sm text-soft">תאריך הלידה משמש גם לאימות הזהות בפתיחת הקישור. אין צורך במספר תעודת זהות.</p>
      </section>
      <section className="panel grid gap-4">
        <h2>נתונים רפואיים</h2>
        <ClinicalFields />
      </section>
      <label className="flex items-start gap-3"><input type="checkbox" name="consent" className="mt-1" required />הסברנו אילו פרטים נשמרים, וקיבלנו הסכמה לשמור אותם ולשלוח קישור.</label>
      {error && <p role="alert" className="text-alert">{error}</p>}
      <button className="btn btn-main justify-self-start" disabled={pending}>{pending ? "שומרים…" : "שמירה והמשך לשליחת הקישור"}</button>
    </form>
  );
}
