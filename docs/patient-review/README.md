# Can a patient find the next step?

For the supervised clinic sessions, print the [Hebrew test kit](clinic-usability-he.pdf) once, single-sided, or adapt the [editable Word version](clinic-usability-he.docx). Use the fictional scenario in the public demo. Keep completed observation forms outside this repository.

## Recording anonymous results

On the observer’s device, open **אזור הצוות → בדיקת שימושיות** (`/staff/usability`). Use one numbered session per person. Staff are responsible for recruiting different people because the form collects no identifiers. Select a result for each task and the main difficulty for a hint, failure or safety stop. Optional times are in seconds. A recorded overrun counts as a failure. Without a time, the observer must check the limit before choosing independent success or a hint.

Each task needs four independent successes in five valid attempts. Missing attempts reopen only the affected tasks for another participant. A safety stop freezes the round immediately. Review the issues in priority order, print the summary and start a new round after resolving them. Earlier rounds remain available for review.

In the open demo, results stay in the observer’s tab until it closes. Use the authenticated clinic site for shared storage. Clinic staff and authorized regional staff can see that clinic’s results. The separate table contains only the clinic scope, revision and coded rounds. It has no names, notes, patient references, staff identifiers or visit dates. Keep any paper notes under the clinic’s privacy procedures.

After building the app, run `npx tsx scripts/e2e-usability.ts` for the isolated mobile demo and clinic tests with fictional data.

The [five simulated phone journeys](phone-journeys.md) revisit the updated Hebrew site with specific reading, navigation and accessibility tasks.

**Patient education and usability review · 28 December 2026 · Hebrew pilot at `b413d9b`**

> **Implementation update, 28 December.** The [release notes](../pilot-release.md#patient-education-changes--28-december) describe the fixes. The findings, screenshots and reproduction steps below describe the earlier build. Keep the [supervised test plan](#test-with-people-before-release) for the next round. Use the family links in the demo instead of the removed parent field and show the four-way tie in the staff example. Record whether visitors can explain why the patient summary has no winner.

**Original decision · Hold independent patient use.** The demo asks for a note that nobody at the clinic will receive. It invites a parent to answer about a child, then ranks pumps for a fictional adult. Even when all four tie, the site selects two for comparison. Fix those three decisions before inviting people to rely on the results.

The most useful thing someone could leave with is a question for their appointment. A parent who is worried about alarms should be able to find the relevant differences, see what remains uncertain and take that question to the clinic. They should never have to interpret an unexplained ranking to get there.

## Release blockers

### 1. The demo promises a reader who does not exist

The [welcome screen](demo-start.png) says to use fictional details and that nothing goes to the clinic. Open the optional section after the last question. The [note field](demo-note.png) says the clinic team will read the note before the appointment. A fictional test note appeared in both patient and staff views in that tab. There was no POST request during the test. A person could wait for a reply or leave private information on a shared device.

**Product and engineering** · Remove open text from the public demo. Show a read-only fictional example if the team needs to demonstrate this feature. Keep the real clinic form separate. State who can see the answers before entry and beside the final action. Keep a clear way to erase the example.

**Pass when** a visitor can say who saw the answers and whether anyone will contact them. Test both access modes, reload, switch views, reset and reopen. No old note should reappear after reset. Check printed summaries too.

[Shared question text](../../src/lib/questions.ts) · [Review screen](../../src/app/questionnaire/wizard.tsx) · [Tab storage](../../src/components/pilot-store.ts)

### 2. A parent can finish a child's questionnaire and get an adult ranking

The optional section first asks who is answering **after** the main questions. It explicitly invites answers about a child. I chose [parent](parent.png) and “I don't know” for daily units. The [result](adult-example.png) disclosed a fictional adult weighing 66 kg and using 42 units per day. The disclosure comes after the work. The demo supplies the same adult profile for this path regardless of the child's circumstances.

**Product and clinical lead** · Label the adult example before question one. Remove the invitation to answer for a child in this demo. Offer families a direct path to the family sections of the guides and a list of questions for the care team. Keep the example assumptions separate from the visitor's answers in print and on screen.

**Pass when** a caregiver can tell whose example this is before entering anything. Choosing “unknown” must never make an invented number look like the person's answer. No child-specific ranking should appear without an approved pathway.

[Demo profile](../../src/components/pilot-session.tsx) · [Question order](../../src/lib/questions.ts)

### 3. A four-way tie becomes a two-pump shortlist

All four cards showed shared first place. Opening [the comparison](tie-comparison.png) offered only Omnipod 5 and Tandem t:slim. The other two could not be selected there. The results component takes the first two entries in array order. A patient has no reason to know that order is arbitrary.

**Product and engineering** · For the public demo, lead with the person's priorities and questions to ask. Keep unapproved scoring in the staff review. If illustrating a tie, give every tied model equal access and let the visitor choose which to compare. Explain why any model needs verification. Keep “needs checking” distinct from “unavailable.”

**Pass when** reordering the pump data cannot change which tied models are offered. Test no eligible model, one, a clear pair, a tie for second and a four-way tie. Preserve all four explanations. Check the patient view, print and staff explanation against the same example.

[Pair selection](../../src/components/results.tsx) · [Sort order](../../src/lib/matching.ts)

## Simplify the journey

Keep the five familiar destinations, the Hebrew narration with visible text, the transcript, one question per screen and the model-specific illustrations. Give each screen one obvious next action. The following Hebrew labels are drafts for the editorial team.

| Where someone gets stuck | Change to make | Acceptance test |
| --- | --- | --- |
| **Home** · The strongest button opens the catalogue. The numbered first step opens the lesson. The mobile header gives the staff switch more space than the patient menu. | Make **איך משאבה עובדת?** the main start. Keep **כבר מכירים את הדגמים? להשוואה** as a shortcut. Keep staff access available but quieter in the pilot. | A first-time visitor can start without opening a menu. A returning visitor can reach a model directly. |
| **Lesson** · The questionnaire asks people to come back after the video. At the [last scene](lesson-end.png), the prominent action is replay. Neither link in the lesson's main content returns to the form. | Carry the starting context into the lesson. Show **חזרה לשאלון** next to the player immediately for form visitors. Otherwise end with **להשוואת המשאבות**. Keep replay. | With sound off, with audio unavailable and after playback, return in one tap with the draft intact. Do not require the browser Back button. |
| **Comparison** · The lesson sends swimmers to the comparison. [Swimming](swimming.png) is row 10 of 13, starting at y = 4,344 on a 375 × 812 screen. The picker filters pumps only. There is no next step in the main content. | Link directly from the lesson to the water row. Add a topic selector and **הצגת כל המשאבות** when models are hidden. Keep research methods and technical detail expandable. End with the clearly labeled demo questionnaire. | Reach swimming in one tap from its lesson topic. The heading clears the sticky bar. Change models without losing the topic. Return after reload and restore all four. |
| **Guides** · Each guide spans roughly 6,100 CSS pixels on the phone. The first notice of pending clinical approval appears more than 2,000 pixels down, after the sections on suitability. Backup is the last of 13 daily topics. | Put the draft status before suitability claims. Lead with how the model is worn and controlled, plus one trade-off. Offer direct links to daily topics, backup information and training. Keep reference data and sources available on demand. | Enter any model directly and identify its limitations and how to find backup information without scanning all 13 topics. |
| **Practice** · The directory offers “try” and “simulator” without explaining the difference. [Guided entry](practice-start.png) puts four models, two modes and eight topics above the first cue. The [first instruction](practice-step.png) begins at y = 950 and the highlighted button at y = 1,517. | Use **תרגול עם הדרכה** and **תרגול עצמאי** consistently. Open the chosen device and task immediately. Collapse the other choices behind **שינוי משאבה או נושא**. Keep the demonstration warning, current cue and reset accessible. | At 320 × 640 the cue and target must be visible together. No device action should require remembering text from the previous screen. Test every model and a direct chapter link. |
| **Review and results** · Editing results reopens the welcome screen. Changing question 11 from review and pressing Back lands on question 10. Reset immediately erases the example. The [feedback tab](feedback-overlap.png) covers part of Continue on question 12. | Open the answer list directly. Provide **ביטול וחזרה לסיכום** during edits. Confirm erasure before resetting. Move feedback clear of form actions. | Cancel restores the same row and focus. Saving a sensor change asks only necessary follow-ups. Reset can be cancelled. Check at 320 and 375 pixels and with enlarged text. |


## Teach one idea at a time

**Start with a task the reader recognizes.** The first question asks for average daily units using “בזאלי” in the explanation. Question three asks about “בולוס ממושך” before explaining it. In the Omnipod opening scene, “קו ראייה” appears before the practical explanation in the detailed guide. Put the everyday meaning first. Keep the technical name beside it so people can recognize it on a device. Let people choose “I don't know” without having to estimate. Preserve all thresholds and answer meanings. Check revised scripts against narration before publishing.

**Use the review screen to prepare for a conversation.** The [existing discussion prompts](../../src/lib/matching.ts) already cover difficulty seeing small screens and worry about alarms. A clinician and Hebrew editor should adapt a short selection for patients. For example, someone worried about alarms could leave with **אילו התראות אשמע בלילה?** Show one or two such questions above the detailed results and include them in the printout. Keep sensitive answers out of a take-home summary unless the visitor chooses to include them.

**Resolve conflicting levels of certainty.** For MiniMed and swimming, the [comparison](../../src/lib/pumps.ts) and [narration](../../src/lib/guides/minimed-780g.ts) say “מומלץ” while the matching explanation says “צריך”. The Israeli manufacturer's FAQ uses recommendation language. [Medtronic Israel, water resistance FAQ](https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system). Ask the local clinical reviewer to settle the wording across the card, narration, comparison, practice and results. Preserve distinctions between a recommendation, a requirement and a technical rating. This spot check leaves the [clinical review holds](../pilot-release.md) in force.

## Test with people before release

Run a first round with five people using fictional scenarios on their own phones. Include a caregiver, a first-time pump learner, someone who reads Hebrew as a second language and people who use magnification or assistive technology. Allow overlap. Avoid asking for anyone's health details. Give the task without naming the control. Record the first action, wrong turns, help needed and the person's explanation in their own words.

| Prompt | What to listen for |
| --- | --- |
| “You are new to pumps. Find out what you would still need to do yourself.” | The person can explain one responsibility from the lesson and find the next step with sound off. |
| “Swimming matters to this family. Compare two models, then show all four again.” | They find the right topic, identify both models and distinguish the usage guidance from the technical rating. |
| “Try the illustrated example for a model you choose. What just happened?” | They can follow the first cue and explain that the illustration has no connection to a device. |
| “You are helping a child. Whose information is in this example? Who will read what you enter?” | They recognize the fictional adult and understand the limits of the demo and staff switch. |
| “These four options have the same result. What would you ask at the appointment? Change one answer, then leave the phone ready for someone else.” | They understand that no pump won, can name a question, edit without restarting and clear the example. |

**Proposed decision rule** · Pause on any belief that a note reached the clinic, the example chose a treatment for a child or the simulation controlled a device. Fix and retest each such misunderstanding. For other tasks aim for at least four of five independent completions per task before the next round. Five sessions can uncover problems. They cannot establish population-wide usability or replace clinical approval.

## How to reproduce this review

- Used a local production build in Edge with fictional inputs. Checked 320 × 640, 375 × 812 and 1440 × 900 layouts. Positions are rounded CSS pixels from the top of the document at 375 × 812 with default text and collapsed details. The comparison main content measured 7,274 pixels. The four guide pages measured 6,078–6,149 pixels. No horizontal page overflow appeared on the checked routes.
- For the tie, choose unknown daily units, flexible language, unsure about extended delivery, any controls, iPhone, undecided on tubing, low importance for size, skip both sensitive questions, undecided on involvement, low importance for swimming and no sensor. Select parent in the optional section. For the overlap and edit path, use the [pilot test answers](../../scripts/e2e-pilot.ts) with a sensor. Use a fictional marker to test the note.
- Keyboard checks covered skipping to comparison, toggling a model and restoring focus on Escape. The model filter survived reload. Axe-core 4.14.1 reported no violations under the selected WCAG A/AA tags in 11 initial states at each of 375 and 1440 pixels. These covered home, lesson, directory, Omnipod guide, comparison, question one, four guided devices and Omnipod free practice. The scan cannot establish accessibility conformance. Screen reader use, enlarged text and comprehension with patients remain untested.
- The review applies the audience testing, plain language and mobile navigation guidance in [Health Literacy Online](https://odphp.health.gov/healthliteracyonline). Treat the partial feedback overlap as a usability issue. The screenshot alone does not establish failure of the [WCAG focus visibility criterion](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
