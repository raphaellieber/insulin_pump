"use client";
import { startTransition, useActionState } from "react";
import { addPatient } from "@/app/staff/actions";
import { ChoiceGroup } from "../../choices";
import { ClinicalFields } from "../../clinical-fields";

export function NewPatientForm({ staff, me }: { staff: { id: string; name: string; title: string }[]; me: string }) {
  const [error, action, pending] = useActionState(addPatient, null);
  return (
    // Submitted by hand because a form action clears every field when the server returns an error.
    <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget);
        for(const key of ["month","day"]) data.set(key,String(data.get(key)).padStart(2,"0")); startTransition(() => action(data)); }} className="grid gap-6">
      <section className="panel grid gap-4">
        <h2>פרטים אישיים</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field"><span>שם פרטי</span><input name="firstName" required maxLength={60} autoComplete="off" /></label>
          <label className="field"><span>שם משפחה</span><input name="lastName" required maxLength={60} autoComplete="off" /></label>
          <label className="field"><span>טלפון נייד</span><input name="phone" type="tel" dir="ltr" autoComplete="off" /></label>
          <label className="field"><span>אימייל</span><input name="email" type="email" dir="ltr" autoComplete="off" /></label>
          <fieldset className="field">
            <legend className="mb-1 font-medium">תאריך לידה</legend>
            <div className="grid grid-cols-[1fr_1fr_1.35fr] gap-2" dir="ltr">
              <input name="day" placeholder="יום" aria-label="יום" inputMode="numeric" maxLength={2} pattern="0?[1-9]|[12][0-9]|3[01]" required/>
              <input name="month" placeholder="חודש" aria-label="חודש" inputMode="numeric" maxLength={2} pattern="0?[1-9]|1[0-2]" required/>
              <input name="year" placeholder="שנה" aria-label="שנה" type="number" min={new Date().getFullYear()-104} max={new Date().getFullYear()} inputMode="numeric" required/>
            </div>
          </fieldset>
          <ChoiceGroup label="באחריות" name="responsibleId" value={me} options={staff.map(s=>({id:s.id,name:s.name+", "+s.title}))} required/>
        </div>
        <p className="text-sm text-soft">תאריך הלידה משמש לחישוב הגיל. אין צורך במספר תעודת זהות.</p>
      </section>
      <section className="panel grid gap-4">
        <h2>נתונים רפואיים</h2>
        <ClinicalFields />
      </section>
      <label className="flex items-start gap-3"><input type="checkbox" name="consent" className="mt-1" required />הסברנו אילו פרטים נשמרים, וקיבלנו הסכמה לשמור אותם ולשלוח קישור.</label>
      {error && <p role="alert" className="text-alert">{error}</p>}
      <button className="btn btn-main justify-self-start" disabled={pending}>{pending ? "שומרים…" : "שמירה והמשך להגדרת הגישה"}</button>
    </form>
  );
}
