# Hebrew pump pilot · 27 December 2026

For fictional records only. This release implements the three journeys in the [plan](implementation-plan.md). The clinical material, preference weights and eligibility logic are drafts. There is no authorization for treatment use. The [register](feedback-register.md) preserves the requests and unresolved questions.

## Switching views

Use **מטופלים / צוות** in the header on desktop or mobile. The [staff preview](https://insulinpump.vercel.app/pilot/staff) presents the public system information by clinical topic. The switch pairs model guides, practice and comparison with the corresponding staff pages. Sign in once for the full staff library and workspace. Switching views preserves each account's session. Sign out before handing the device to anyone else.

From a staff record, choose **מטופלים** to try the questionnaire without saving or sending answers, or see the submitted patient summary. Choose **צוות** to return to that record. This preview checks staff access to the clinic and logs the view. It never signs anyone in as a patient. Set `DEMO_DATA=off` and rebuild to remove the switch and disable both previews.

## Walk through the pilot

1. Visit [the pump directory](https://insulinpump.vercel.app/pumps) signed out. Watch a chapter, read the transcript, try guided and free practice, then compare the models. Practice uses illustrated situations without a live device or dose calculation.
2. Sign in through [the staff area](https://insulinpump.vercel.app/staff). Open a fictional record and issue a one-time link or QR. Provide the username separately. The link lasts an hour. SMS and email show previews only.
3. For an independent patient session, open the link in a separate browser profile, enter the username and set a private password of at least 12 characters. Sign in at [patient login](https://insulinpump.vercel.app/patient/login). Resume a saved draft, review answers and submit once. Reissuing access removes the old password, links and sessions immediately. Disable access from the record to revoke it without reissuing.
4. Compare the four explanations with the clinic view. Only options that clear the checks receive a rank. Equal scores share a place. Items needing verification or currently unavailable appear with reasons. No option is named first if none qualifies. Compare the leading pair when available.
5. Under [staff knowledge](https://insulinpump.vercel.app/staff/knowledge), choose a system, topic, sensor loss timeline or case. Inspect matching rules separately. Change a clinical input on the fictional record and verify that the patient sees a receipt until reassessment. Record the shared choice with a reason. The decision is separate from the calculated order.

## Cutover and recovery

- The deployment build applies `0003_patient_access`. Existing accounts start inactive. Old invitations and patient sessions expire. The former open entry leads to sign-in. Staff credentials remain separate. Issue fresh activation links for returning patients.
- Completed version 1 forms keep their original answers and labels. There is no retroactive patient ranking. At the first saved version 2 answer, the previous unfinished draft is archived. New reports store the evaluated inputs, findings, date, revision, questionnaire, rule and evidence versions. Update `RULES_VERSION` and `EVIDENCE_VERSION` when relevant logic or evidence changes. Reassess outdated results from the record.
- Set a host variable to `1` and rebuild to pause a surface. `PAUSE_GUIDES` covers the lesson, directory, model guides and public comparison. `PAUSE_PRACTICE` covers practice. `PAUSE_STAFF_LIBRARY` covers technical pages. `PAUSE_PATIENT_ACCESS` stops new links, activation, patient sign-in and session use. It does not delete sessions. Revoke individual access separately if needed. `HIDE_RESULTS` keeps the submission receipt and hides patient rankings. `DEMO_DATA=off` also hides them and prevents new demo seeding. It does not remove existing demo accounts.
- Keep the migrated schema. Fix forward or restore reviewed content in the access-controlled code, rebuild and retest before reopening. Do not redeploy the old anonymous access flow. A transaction rollback with mock data tests migration behavior. A full backup restore and incident drill are still required before real data.

## Decisions by request

| Register | Implemented in this pilot | Hold for clinical or local review |
|---|---|---|
| F01–03, M1 | Revised 13-topic interview, multiple acceptable controls, sensitive skips, current sensor and conditional willingness to switch. Versioned answers, individual access, four explanations, ties and reassessment. | Validate preference effects, conflicts, missing inputs and eligibility boundaries with synthetic cases. Review pregnancy separately from future plans. |
| F04, F12 | Shorter introduction, public directory, seven narrated chapters per model, transcripts, playback controls and practice. | Human Hebrew listening, comprehension and accessibility sessions. |
| F05, F09, F13 | Daily routine, modes, extended delivery, sensor wear, reports and sharing. Study context separates change from achieved time in range. | R2, R6, R9, R11. Verify exact local releases, phone support and payer conditions. No effectiveness ranking across different study cohorts. |
| F06–07 | MiniMed responsibilities, warnings, replacement, automated behavior and interruptions. | R1–8. Check exact sensor edition before transferring Guardian 4 material to other configurations. |
| F08, F10 | Shared Tandem concepts with separate controls, wear, power, alerts and phone limitations for each pump. | R1–9, R11. Confirm software-specific limits, local supplies, costs and support. |
| F11 | Pod, controller and sensor roles, first Pod, changes over time, calculator, missing data and monitoring. | R1–8, R10–11. Verify local controller, sensor and software variants. |
| M2 | Technical chapters, settings, active insulin time, learning, predictions, correction frequency and constraints, meal changes, activity, sleep, fallback, recovery, reports and eight cases. | R4–10. Reference editions are identified in the library. Leave unverified formulas, universal multipliers and optimal personal settings open. |

## Release evidence and ownership

- Engineering ran type checks, automated tests, production build and browser journeys on fictional data. The migration rehearsal ran on disposable PGlite and hosted PostgreSQL schemas. It checks legacy drafts, submissions, choices, invitation and session expiry, feedback retention and transaction rollback.
- All 28 pump clips were regenerated with Noam. Automated transcription, timing checks and browser playback aid review. The introductory recordings remain in place. A script or file change invalidates the recorded pair until verified and indexed.
- Clinical lead and local device specialists to review R1–11 against the exact supplied versions. Source links and edition notes are in the comparison, guides and staff library. For each decision record the claim, model, version, local applicability, source section, reviewer, date, exceptions and next review. Approve patient text, narration, staff advice and rule effects separately. No independent approval is recorded yet.
- Clinic operations to confirm identity checks, recovery, caregiver policy, support and staff training. Privacy and security review must cover hosting, retention, audit, backups, logs and messaging. Use the existing feedback form without personal details. Review task completion and misunderstandings in supervised sessions. No new third-party analytics or real messaging were enabled.
