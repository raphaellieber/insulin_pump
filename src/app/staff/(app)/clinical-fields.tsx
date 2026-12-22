import { CRITERIA, DIABETES_TYPES, PREGNANCY, type ClinicalFacts } from "@/lib/clinical";

export function ClinicalFields({ value }: { value?: ClinicalFacts }) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field"><span>סוג סוכרת</span>
          <select name="diabetesType" defaultValue={value?.diabetesType ?? "type1"}>{Object.entries(DIABETES_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label className="field"><span>היריון</span>
          <select name="pregnancy" defaultValue={value?.pregnancy ?? "no"}>{Object.entries(PREGNANCY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label className="field"><span>מינון אינסולין יומי כולל (יחידות)</span><input name="dailyUnits" type="number" inputMode="decimal" min="1" max="400" step="any" defaultValue={value?.dailyUnits ?? ""} /></label>
        <label className="field"><span>משקל (ק״ג)</span><input name="weightKg" type="number" inputMode="decimal" min="5" max="350" step="any" defaultValue={value?.weightKg ?? ""} /></label>
      </div>
      <div className="grid gap-2">
        <label className="flex items-start gap-3 py-1"><input type="checkbox" name="rapidInsulin6m" defaultChecked={value?.rapidInsulin6m} className="mt-1" />שימוש באינסולין קצר טווח במשך 6 חודשים לפחות</label>
        <label className="flex items-start gap-3 py-1"><input type="checkbox" name="regularCgm" defaultChecked={value?.regularCgm} className="mt-1" />שימוש קבוע בחיישן סוכר (לא באישור זמני לתקופת ההיריון)</label>
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-1 font-medium">תנאי הזכאות למשאבה במכבי</legend>
        {Object.entries(CRITERIA).map(([k, v]) => (
          <label key={k} className="flex items-start gap-3 py-1"><input type="checkbox" name="criteria" value={k} defaultChecked={value?.criteria.includes(k as never)} className="mt-1" />{v}</label>
        ))}
      </fieldset>
    </div>
  );
}
