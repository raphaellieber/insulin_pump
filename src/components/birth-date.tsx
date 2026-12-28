import { clinicDate } from "@/lib/dates";

const MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

/** Three plain lists: quicker than a calendar for a date decades ago. */
export function BirthDate({ value }: { value?: string }) {
  const [y, m, d] = value?.split("-") ?? [];
  const thisYear = Number(clinicDate().slice(0, 4));
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <fieldset className="field">
      <legend className="mb-1 font-medium">תאריך לידה</legend>
      <div className="grid grid-cols-[1fr_1.4fr_1.2fr] gap-2">
        <select name="day" aria-label="יום" defaultValue={d ?? ""} required>
          <option value="" disabled>יום</option>
          {Array.from({ length: 31 }, (_, i) => <option key={i} value={two(i + 1)}>{i + 1}</option>)}
        </select>
        <select name="month" aria-label="חודש" defaultValue={m ?? ""} required>
          <option value="" disabled>חודש</option>
          {MONTHS.map((name, i) => <option key={name} value={two(i + 1)}>{name}</option>)}
        </select>
        <select name="year" aria-label="שנה" defaultValue={y ?? ""} required>
          <option value="" disabled>שנה</option>
          {Array.from({ length: 105 }, (_, i) => <option key={i} value={thisYear - i}>{thisYear - i}</option>)}
        </select>
      </div>
    </fieldset>
  );
}
