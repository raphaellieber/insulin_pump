# Decisions already made

Read this before changing content. These points are settled: do not raise them again as open questions. The clinical expert can change any of the content decisions. When that happens, update this page in the same commit.

## The project

- A Hebrew website, for phone and computer, that helps people choose an insulin pump with their clinic and learn to live with it. A pilot in a few Maccabi clinics. Later it may move into Maccabi's own system.
- Four pumps only: Omnipod 5, Tandem t:slim, Tandem Mobi, MiniMed 780G. The site shows which sensors go with each.
- No real patients on the Vercel site. Every patient in it is invented.
- The "demo site" banner stays off.
- The questionnaire can be filled in without a personal link during the pilot.
- Menu tabs open pages of their own. No tabs that only scroll within a page.

## Medical wording

- Set, reservoir and Pod: changed every three days, on every pump, without mentioning the type of insulin. The 48-hour limit for Humalog and Lyumjev is in the staff area only.
- Mobi adhesive patch: up to three days, for now. Call it "מדבקת patch", not a case (נרתיק) or sleeve.
- Tandem half-hour forecast: belongs to automatic mode, not to the meal calculator.
- Omnipod 5: a rising trend raises the suggested correction by up to 30%. The 48-hour learning condition is in the staff area only.
- Tandem temporary basal: 0 to 250%, 15 minutes to 72 hours. It also works in automatic mode. Patients are not told about older software.
- t:slim in pregnancy: do not mention a sensor condition. Only Dexcom is supplied in Israel.
- Safety notes the expert asked to remove (pump height, t:slim vent holes, no set change before sleep) stay off the patient pages and remain in the staff area.
- A fingerstick meter is "גלוקומטר", never "מד דם". Do not write "בגרסה שבדקנו".
- Tandem target: "במצב רגיל, טווח יעד סוכר קבוע של 112.5 עד 160 מ״ג/ד״ל". The t:slim interface is not in Hebrew: list its languages, English first.
- t:slim in pregnancy: Sleep mode gives no automatic corrections, so corrections are given by hand.
- Every pump: always carry available sugar. The backup for injections is "עט", without "מזרק".
- MiniMed 780G with Simplera Sync: the urgent low alert is at 54 mg/dL (the American guides say 64).
- Omnipod 5, confirmed by the clinical expert: urgent low alert at 55 mg/dL, repeated every 15 minutes; Pod at least 8 cm from Dexcom G7 and 2.5 cm from Libre 2 Plus.
- MiniMed 780G in pregnancy: CE-marked since July 2025, not approved by the FDA. The Israeli Simplera Sync leaflet of 2024 warns against use in pregnancy, so the page says both and the staff matching rule still holds the pump.
- Write "מנת אינסולין", not "מנה" alone.
- After the questionnaire patients see the three best matching pumps, ranked with a short reason (`src/lib/ranking.ts`). Only preferences count: one point for each one met, one off for each one not met, ties share a place. No "for the clinic talk" cards with advantages and disadvantages. Staff see the same ranking, with all four pumps and all findings.
- Pregnancy and period questions are marked for women only.

## Taken off the site and kept in `archive/`

Do not link or restore these unless asked.

- `archive/carbs`: the carbohydrate calculator and its exercises.
- `archive/before-choosing`: "Is a pump right for me now?" and "Family and companions".
- Removed without an archive: the visit page, the sample summary, and the line with the date and time at the top of every page. They are in the git history.

## Pictures, films and voice

- People in pictures are dressed modestly: shoulders, back and knees covered.
- The films stay short for now. Longer scripts wait in `docs/narration/scripts.json`.
- The voice gets Hebrew with full vowel points. שלט is said שַׁלָּט.
- The patient simulator shows only the device, without clock, sensor, phone or reset controls. Staff keep them.

## Still open

- Sleep schedules on the Tandem pumps: does a marked day mean the night that starts that evening? The manufacturer's guides do not say. If so, the Friday and Saturday example lets patients sleep until 8:00 on Sunday, a workday.
