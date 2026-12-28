import { expect, test } from "vitest";
import { ageOn } from "./clinical";
import { birthDateFrom, clinicDate } from "./dates";

test("the clinic's calendar determines birthdays regardless of server time zone", () => {
  expect(ageOn("2008-01-01", new Date("2025-12-31T21:59:59Z"))).toBe(17);
  expect(ageOn("2008-01-01", new Date("2025-12-31T22:00:00Z"))).toBe(18);
  expect(clinicDate(new Date("2026-07-14T21:00:00Z"))).toBe("2026-07-15");
});

test("birth date input accepts today in Jerusalem but rejects tomorrow and impossible dates", () => {
  const form = new FormData();
  const now = new Date("2026-02-27T22:00:00Z");
  form.set("year", "2026");
  form.set("month", "02");
  form.set("day", "28");
  expect(birthDateFrom(form, now)).toBe("2026-02-28");
  form.set("day", "29");
  expect(birthDateFrom(form, now)).toBeNull();
  form.set("month", "03");
  form.set("day", "01");
  expect(birthDateFrom(form, now)).toBeNull();
});
