# Decision and practice guide

The Hebrew pilot uses fictional records. Clinical review, local version checks and supervised usability testing with patients remain open. The simulators teach operation using illustrative data. They cannot predict glucose, compare treatment outcomes or control a real pump.

## Patient walkthrough

1. Open `/start`. Consider continuing current care, exploring pumps or returning to the question later. Record priorities before trying a device.
2. Open the pump directory at `/pumps` from home. Each pump has a guide and one practice page, `/pumps/[id]/practice`. The page holds a free simulator (the device and a clock) and step-by-step demonstrations of everyday actions, defined in `src/lib/demos.ts`. `#demo-<id>` opens one demonstration.
3. The shared exercise on all four pumps, `/lab`, is for staff only since 30 December 2026: `/lab?staff=1`. The patient address leads to `/pumps`. `/lab?staff=1&day=1` starts a short day of independent scenarios.
4. Use `/carbs/practice` to estimate meals and check portion assumptions and labels. A finished estimate links to the meal demonstration of each pump with the same amount.
5. Open `/family` to compare the two perspectives. Use `/israel` for the [Maccabi eligibility and supplier information](https://www.maccabi4u.co.il/eligibilites/3286/). Verify coverage, return dates, support hours, phone versions and travel arrangements directly. The page does not establish terms for other health funds.
6. The visit page and its questions for the appointment were removed on 30 December 2026 at the request of the clinical expert. The questionnaire ends with a summary of preferences that can be printed.
7. The public `/questionnaire` compares preferences only. An authenticated report separates eligibility, clinical flags and preferences. All four models stay in catalogue order. Version 6 retains the version 4 report shape for compatibility, with zero scores and null ranks for new reports. Earlier reports require review. For adults with type 1 diabetes, staff confirm ongoing CGM entitlement and a diabetes specialist or clinic recommendation separately. Old records of sensor use establish neither. Missing confirmations prompt a check. A change in the record, questionnaire, evidence or rules, or a relevant birthday in Jerusalem, can trigger reassessment.

## Staff workflow

The staff explanation switch in `/lab?staff=1` shows public teaching material. It grants no clinic access. In account mode, staff can filter their own registry by follow-up needs and record plans, including postponement or continuing current treatment. A stale clinical edit shows the current fields alongside the unsaved input. Reconcile the values before resubmitting. If the pregnancy criterion conflicts with the recorded status, staff must reconcile those fields before reassessment or a decision.

Record a discussion after submission. A choice requires a current report and a reason. The only manual exception is a submitted version 1 questionnaire with no report, a recorded discussion and explicit staff confirmation of manual review. A correction to the reason keeps the current follow-up period. A confirmed model switch archives device-specific events and starts a new period at choice. Ordering, connection and visits must be recorded separately for that model.

After connection, suggested conversations fall on days 3, 7, 14, 25 and 90 in clinic time. A staff member can document an early conversation. A request for help opens an issue. Closing a clarification also closes outstanding help and training flags. The trial reminder is separate from the recorded end of trial. These are pilot workflow assumptions. Verify actual deadlines with the supplier. No reminders are sent externally. The existing events and audit tables store these actions.

## Clinical review and deployment

The [source review update](clinical-source-checks.md) describes an earlier revision. After the rule changes, 111 source checks remain current, 10 require editorial review and 62 items require clinical, supplier or product decisions. All 183 still require approval. The [original audit](clinical-review-triage.md) describes the earlier revision.

- Review `/staff/evidence` and run `npm run clinical:review` for the current digest and outstanding IDs. The register includes source links and affected screens. Broad subject reviews require checking the underlying material as well.
- Open `/staff/evidence?discussion=sheet` to print or select one of the clinical, supplier and product questions. Use `/staff/evidence?filter=editorial` to catch changes since a source check. Source checks confer no clinical approval.
- Store actual decisions in `src/lib/review-signoffs.json`, keyed by register ID. Each value needs `status` (`hold` or `approved`), `reviewerRef` (opaque reference to a controlled review record), `date` and `next` (ISO calendar dates), `section` (source edition and section), `localScope` (country, version and equipment) and `digest`. Keep personal identifiers and patient information out of the repository and the public register.
- The digest covers application sources under `src` and audio under `public/audio`, the plate worker, reference vectors, runtime preparation script and dependency lockfile, excluding the signoff file and TypeScript unit tests. Changes reopen all items conservatively. Review external sources separately and record edition changes in the source files. The check cannot detect a change on a remote website.
- Run `npm run clinical:review -- --require` to enforce review. Missing, changed, future-dated, expired or held approvals fail. Clinical targets enforce this automatically through Next.js configuration. A running clinical build rejects requests from the first approval expiry date in Jerusalem. See the [deployment guide](engineering-remediation.md) for target selection and database operations.
- Supabase connections require certificate verification. If the platform trust store lacks the project root, configure `SUPABASE_CA_PEM` in the hosting environment with the PEM certificate, using real line breaks or literal `\n`. See the [Supabase connection guide](https://supabase.com/docs/guides/database/psql). Verify connectivity in staging before rollout.
- Run `npm run release:check` with Node 24 and Edge installed. Use a disposable environment with fictional data. Confirm the review check separately. A passing test suite establishes software behavior only.
