# Decision and practice guide

The Hebrew pilot uses fictional records. Clinical review, local version checks and supervised usability testing with patients remain open. The simulators teach operation using illustrative data. They cannot predict glucose, compare treatment outcomes or control a real pump.

## Patient walkthrough

1. Open `/start`. Consider continuing current care, exploring pumps or returning to the question later. Record priorities before trying a device.
2. Open `/lab` from home or `/compare`. All four models share a clock. Each has its own controls, hints and progress. Watch the highlighted steps, try a task or explore. Narrow screens show a four-device overview and one enlarged device. Switch without resetting the others.
3. Open `/lab?day=1` for a short day. Other schedules include school, shift work, travel and a custom selection. The day consists of independent scenarios. Returning to a station within the mounted lab restores that exercise by mode. A rating describes a model and scenario, so both meal stops share one rating. Leaving the page ends the simulation.
4. For one model, use `/pumps/[id]/practice` for lessons, `#simple` for a compact clock and `#free` for the advanced simulator. Use `/carbs/practice` to estimate meals, check portion assumptions and labels, or send a fixed example to the lab.
5. Open `/family` to compare the two perspectives. Use `/israel` for the [Maccabi eligibility and supplier information](https://www.maccabi4u.co.il/eligibilites/3286/). Verify coverage, return dates, support hours, phone versions and travel arrangements directly. The page does not establish terms for other health funds.
6. Use `/visit` to revisit priorities, select questions and models, and print a summary. Including family answers is optional. Fixed choices are kept in session storage in the current tab, with an in-memory fallback. Clear this page before handing over a shared device. These notes are separate from the questionnaire and are never submitted to clinic records.
7. The public `/questionnaire` compares preferences only. An authenticated report separates eligibility, clinical flags and preferences. All four models stay in catalogue order. Version 5 retains the version 4 report shape for compatibility, with zero scores and null ranks for new reports. Earlier reports require review. For adults with type 1 diabetes, staff confirm ongoing CGM entitlement and a diabetes specialist or clinic recommendation separately. Old records of sensor use establish neither. Missing confirmations prompt a check. A change in the record, questionnaire, evidence or rules, or a relevant birthday in Jerusalem, can trigger reassessment.

## Staff workflow

The staff explanation switch in `/lab?staff=1` shows public teaching material. It grants no clinic access. In account mode, staff can filter their own registry by follow-up needs and record plans, including postponement or continuing current treatment. Recording a pump choice remains a separate action.

After connection, suggested conversations fall on days 3, 7, 14, 25 and 90 in clinic time. A staff member can document an early conversation. A request for help opens an issue. Closing a clarification also closes outstanding help and training flags. The trial reminder is separate from the recorded end of trial. These are pilot workflow assumptions. Verify actual deadlines with the supplier. No reminders are sent externally. The existing events and audit tables store these actions.

## Clinical review and deployment

The [source review update](clinical-source-checks.md) tracks 121 source checks and the remaining 61 decisions. The [original audit](clinical-review-triage.md) describes the earlier revision.

- Review `/staff/evidence` and run `npm run clinical:review` for the current digest and outstanding IDs. The register includes source links and affected screens. Broad subject reviews require checking the underlying material as well.
- Open `/staff/evidence?discussion=sheet` to print or select one of the clinical, supplier and product questions. Use `/staff/evidence?filter=editorial` to catch changes since a source check. Source checks confer no clinical approval.
- Store actual decisions in `src/lib/review-signoffs.json`, keyed by register ID. Each value needs `status` (`hold` or `approved`), `reviewerRef` (opaque reference to a controlled review record), `date` and `next` (ISO calendar dates), `section` (source edition and section), `localScope` (country, version and equipment) and `digest`. Keep personal identifiers and patient information out of the repository and the public register.
- The digest covers application sources under `src` and audio under `public/audio`, excluding the signoff file and TypeScript unit tests. Changes reopen all items conservatively. Review external sources separately and record edition changes in the source files. The check cannot detect a change on a remote website.
- Run `npm run clinical:review -- --require` to enforce review. Missing, changed, future-dated, expired or held approvals fail. Set `CLINICAL_RELEASE=1` to enforce the same check before `npm run build` and `npm run vercel-build`. Direct Next.js commands skip npm lifecycle checks. The fictional pilot remains buildable by default. This guard alone cannot authorize clinical use.
- Supabase connections require certificate verification. If the platform trust store lacks the project root, configure `SUPABASE_CA_PEM` in the hosting environment with the PEM certificate, using real line breaks or literal `\n`. See the [Supabase connection guide](https://supabase.com/docs/guides/database/psql). Verify connectivity in staging before rollout.
- Run `npm run release:check` with Node 24 and Edge installed. Use a disposable environment with fictional data. Confirm the review check separately. A passing test suite establishes software behavior only.
