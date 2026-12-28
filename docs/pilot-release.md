# Hebrew pump pilot · 27 December 2026

For fictional records only. This release implements the three journeys in the [plan](implementation-plan.md). The clinical material, preference weights and eligibility logic are drafts. There is no authorization for treatment use. The [register](feedback-register.md) preserves the requests and unresolved questions.

## Live pump simulators

Open **סימולטור** from a pump card or choose **התנסות חופשית** in practice. Free practice keeps separate state for each model while you switch between them. Leaving free practice or reloading clears the session. The clock runs on the visible model only. The guided lessons retain their fixed meal example and coach.

- [MiniMed 780G](https://insulinpump.vercel.app/pumps/minimed-780g/practice#free) uses a physical rocker. Try all nine tiles. Hold Back to return home. Press the diamond to open or close the graph, or hold it for two seconds to darken the screen. Press any key to wake it. Use the right shortcut for the 24-hour summary. The temporary target picker advances in half hours from 30 minutes to 24 hours. The [menu map](https://www.minimed.com/content/dam/documents/en-us/MM780G-Simplified-Menu-Map.pdf.coredownload.inline.pdf) and [user guide](https://www.minimed.com/content/dam/documents/en-us/MiniMed-780G-system-user-guide.pdf.coredownload.inline.pdf) informed the navigation.
- [Omnipod 5](https://insulinpump.vercel.app/pumps/omnipod-5/practice#free) uses the Hebrew controller. Compare the menus in automated and manual modes, view the Pod tab, and try a simulated replacement. Try confirming a whole-hour Activity, cancelling from the green tab, and selecting the graph window directly. In manual mode, pause and advance the clock to the reminder. The demo waits for explicit resumption. See the [Activity reference](https://www.omnipod.com/sites/default/files/omnipod-5_iphone_dexcom-g7_technical-user-guide_us-english.pdf#page=315) and [Omnipod 5 guide](https://www.omnipod.com/sites/default/files/Omnipod-5_User-guide.pdf).
- [Tandem t:slim X2](https://insulinpump.vercel.app/pumps/tandem-tslim/practice#free) has a lock, touch keypad, paged Options menu, profiles, activity modes and history. Tap the hours on the home screen to cycle graph windows. Try Exercise with or without the optional 00:30–08:00 timer. Test a schedule that begins during timed exercise. See the [t:slim X2 7.10.4 guide](https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=343).
- [Tandem Mobi](https://insulinpump.vercel.app/pumps/tandem-mobi/practice#free) has an app and a separate pump button. Try disconnecting the phone and inspecting the lights. Switch between Exercise and Sleep from Actions, save a daily sleep schedule, or dismiss a single alert and check Alert History. See the [Mobi 7.9 guide](https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=64). Both Tandem examples have an optional Quick Bolus button rehearsal that counts taps only.

### Learn and Practice

Learn uses the same menu tree and instrument controls for the four device lessons, with a fixed example, step explanations and a highlighted next control. Four equipment lessons use animations. Practice offers an open sandbox and five optional situations covering duplicate entries, missing readings, suspension, falling readings and remaining supplies. Choosing a situation resets that model. Open the review to see how the simulated device state changed. The graph is scripted. It cannot predict a treatment outcome.

The following guide pages informed the deeper controls. The test suite walks reachable menu rows in several device states and checks the return path. This is partial coverage of the manufacturer interfaces. Dose programming, security checks, actual device pairing and real alarm audio are outside the simulation.

| Device | Reference pages and controls to check |
| --- | --- |
| MiniMed 780G | [212, 340–341](https://www.minimed.com/content/dam/documents/en-us/MiniMed-780G-system-user-guide.pdf.coredownload.inline.pdf#page=340) · Settings, Device Settings, Display, brightness and backlight. |
| Omnipod 5 | [Hebrew guide 66–67, 140–149](https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=66) · Right edge drawer, manual and automated menus, brightness, lock preview and Pod reminders. |
| t:slim X2 | [62–67, 103, 115, 156](https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=62) · Options paging, Device Settings, display timeout, sounds, profiles and history. |
| Tandem Mobi | [82–91, 104](https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=82) · Pump, app and alert settings, sensor information and snooze. |

### Visual references for free practice

The displays use original browser components and scripted readings. Use the following checkpoints to compare the simulated controls with the guide illustrations and training videos. Regional versions differ. Screen transitions and touch feedback are approximations.

| Model | Display reference | Video checkpoint |
| --- | --- | --- |
| Omnipod 5 | [Hebrew guide, PDF pages 58 and 62](https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=58). Check the right-to-left tabs, dashboard and insulin panel. | [Israeli training library](https://www.omnipod.com/en-il/current-customers/omnipod-5-resources/omnipod-5-video-tutorials). Compare the controller at 0:16 in controller setup and the confirmation overlay at 5:11 in Pod activation. |
| MiniMed 780G | [Guide, PDF pages 60, 73, 193 and 203](https://www.minimed.com/content/dam/documents/en-us/MiniMed-780G-system-user-guide.pdf.coredownload.inline.pdf#page=73). Check the physical pad, selected menu tile, shield and temporary target. | [Pumping the basics, 6:20 to 7:11](https://www.minimed.com/en-ca/support/product-support/minimed-780g-training/minimed-780g-training-already). Compare key positions and the status strip. |
| t:slim X2 | [Guide, PDF pages 61, 63, 317 and 319](https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=319). Check chart visibility while locked and the two paging arrows. | [Home screen shortcut, 0:07 to 0:18](https://www.tandemdiabetes.com/support-center/pumps-and-supplies/tslimx2-insulin-pump/article/home-screen-shortcut-on-tslimx2). The guide takes precedence over older software shown in this clip. |
| Tandem Mobi | [Guide, PDF pages 67, 77, 79 and 81](https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=67). Check the 24-hour range tile, Actions switches and individual dismissal. | [Alerts and alarms, 0:57 to 1:08](https://www.tandemdiabetes.com/support-center/pumps-and-supplies/cartridges/article/tandem-mobi-educational-resources). Compare the notification and dashboard layouts. |

Use the clock controls to advance through a missing signal, an alert or the end of an activity. Graphs play scripted samples. Drag across a touch graph or use the slider to inspect a reading. Sensor gaps remain visible after recovery. Diamonds on the trace mark completed example meals. Meal glucose choices are fictional samples or a simulated sensor reading. The daily schedule editor uses half-hour slots. Clock updates occur every five simulated minutes, so a timer between samples expires at the next sample. Meal entries select the same trace regardless of grams. Battery, supplies, alert behavior and timing are illustrative. Sound and vibration for key presses start off and depend on browser support. The simulator has no device connection, patient record integration, dose calculation, insulin delivery or physiological model. It covers selected workflows. Firmware-specific menus, clinical programming, setup, safety interlocks and alarm sequences require manufacturer training and review.

## Password-free pilot

The default pilot opens the [questionnaire](https://insulinpump.vercel.app/questionnaire), [staff examples](https://insulinpump.vercel.app/staff), technical library and matching rules without an account. The old sign-in and activation routes redirect into the demo. Use fictional answers only. The demo calculates matches locally against an illustrative adult profile. Drafts and completed answers use session storage in this tab. If browser storage is disabled, they last only while the application stays loaded.

Open the [staff learning centre](https://insulinpump.vercel.app/staff/knowledge) to compare all four models or follow a single pump across 32 lessons and 12 practice cases. Select a topic or search in Hebrew or English, work through the checks and use the teach-back prompt. Cases offer feedback on the first step. Print the selected lesson for a session. The edition and source links appear under each model. Clinical content is pending review against locally supplied devices.

The URL tracks the selected model and lesson. Search runs locally. Lesson completion is kept in this tab by model and content version, separately from the questionnaire. Checklist ticks reset on changing lessons. Use the records tab for questionnaire examples. A completed questionnaire opens its results on switching to staff, with the rules and ranking explanations visible inline.

Choose **צוות** after completing the questionnaire to inspect the same answers and scoring. A prepared example is also available. Choose **מטופלים** to return. Use **התחלה מחדש** to clear the answers before sharing this tab. Feedback stays separate from questionnaire answers.

Clinic records and the server-side patient and staff workflows stay inaccessible during this pilot, even with an existing session cookie. Set `PILOT_LOGIN=required` and redeploy to restore those workflows and both sign-in screens. Setting `DEMO_DATA=off` also disables the password-free pilot and the preview switch. Run `npm run e2e` against the production build to check both access modes.

## Switching views with accounts enabled

Use **מטופלים / צוות** in the header on desktop or mobile. The [staff preview](https://insulinpump.vercel.app/pilot/staff) presents the public system information by clinical topic. The switch pairs model guides, practice and comparison with the corresponding staff pages. Sign in once for the full staff library and workspace. Switching views preserves each account's session. Sign out before handing the device to anyone else.

From a staff record, choose **מטופלים** to try the questionnaire without saving or sending answers, or see the submitted patient summary. Choose **צוות** to return to that record. This preview checks staff access to the clinic and logs the view. It never signs anyone in as a patient. Set `DEMO_DATA=off` and rebuild to remove the switch and disable both previews.

## Walk through the account-based pilot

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
