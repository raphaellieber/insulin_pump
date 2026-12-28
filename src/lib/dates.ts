// Compare calendar dates in the same time zone used by the clinic's records.
const clinicCalendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit",
});
export const clinicDate = (date = new Date()) => clinicCalendar.format(date);

/** Reads the three birth date lists; reject impossible and future dates. */
export function birthDateFrom(form: FormData, now = new Date()): string | null {
  const value = `${form.get("year")}-${form.get("month")}-${form.get("day")}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value || value > clinicDate(now)) return null;
  return value;
}

const day = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Asia/Jerusalem" });
const dayTime = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jerusalem" });
export const formatDay = (d: Date) => day.format(d);
export const formatDayTime = (d: Date) => dayTime.format(d);
export const formatBirth = (iso: string) => iso.split("-").map(Number).reverse().join(".");
