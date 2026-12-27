# Choosing an insulin pump together

Implementation plan · 27 December 2026 · Based on main at `b93eb35`, 13 pilot submissions and the follow-up messages about access, recommendations and staff education.

**Proposed first release for the pilot** — Anyone can explore all four pumps. A patient signs in with credentials issued through the clinic, completes a revised questionnaire and sees how each pump fits their needs. A clinician can explain the same result, inspect the evidence and compare the technical behavior behind it. Use fictional records throughout the pilot. The clinical content and rules are still drafts.

Use this document to sequence delivery. Use the [feedback register](feedback-register.md) for detailed acceptance criteria, individual pump edits, unresolved claims and the source of each request. Neither document changes the running site.

[Delivery sequence](#delivery-sequence) · [Results](#ordering-and-explanation-contract) · [Release checks](#checks-for-every-increment) · [Workshop decisions](#decisions-to-settle-in-the-first-clinical-workshop) · [Pump worklists](feedback-register.md#pump-guide-worklists)

## What each person should be able to do

| Person | Starting point | Successful outcome |
|---|---|---|
| Visitor or family member | Home, lesson, pump directory or comparison | Reach a specific model without first comparing pumps. Learn by reading, listening or trying a practice scenario. Understand what the wearer still has to do. |
| Authorized patient | Separate patient sign-in | Resume privately, review answers, submit once, understand the ordering of all four pumps and compare the closest options. Return later to the same result. |
| Treating clinician | Existing staff sign-in | Use the technical library without opening a patient file. For patients in scope, see the same results, check uncertainties, discuss trade-offs and record a decision with its rationale. |
| Regional administrator | Existing staff sign-in | Keep existing regional scope. Access to knowledge should never broaden access to patient records. |

The design question for every feature is **what decision does this help someone make?** For example, the comments about sleep, correction boluses and sensor loss all point to a single need. People want to know what the system does on its own, how they can tell and when it needs their input. Use those questions in the comparison, spoken explanations, simulator and staff reference.

## Delivery sequence

Each row is a reviewable increment. Letters in the dependency column refer to completed work, not calendar deadlines. The engineering, editorial and clinical roles below describe work to assign. No reviewers or approval dates have been assumed.

| Increment | Depends on | Work and responsible roles | Ready to demonstrate when |
|---|---|---|---|
| A · Establish evidence and baseline | Current prototype | Clinical lead and editor inventory sources. Engineering captures current journeys and migration fixtures. | Every request has a destination in the register. One disputed fact can be traced through all affected screens, rules and recordings. |
| B · Public navigation | A inventory | Design and engineering add the directory, revise home and simplify the lesson. | On a phone, a visitor opens any pump in two choices from home and goes back to compare. All educational routes work without a database. |
| C · Private access | A fixtures | Engineering and clinic operations provision accounts and replace the open and invitation-only questionnaire paths. | Clinic staff issue, reset and revoke access. An unauthenticated visitor sees no questions, answers or results. Existing staff scope and history still work. |
| D · Shared content and staff pilot | A evidence | Clinical lead, editor and engineering take sensor loss and corrections through all four models and both reading levels. | A clinician can compare the same event across pumps and open a versioned source. A patient can explain what happens without reading clinical terminology. |
| E · Questionnaire and matching | C, D data model | Clinic and engineering implement the 13 topics, version answers, review proposed rules and test synthetic cases. | A reviewer can explain each change in order. Old submissions still render correctly. New rules run privately against fixtures before any patient release. |
| F · Results and consultation | E approved for pilot | Engineering and design build the patient summary and staff review workflow. | Patient and clinician see consistent reasons across reloads and later rule changes. No ineligible option appears as a recommendation. |
| G · Complete guides, comparison and staff library | D | Editor and clinical lead resolve model-specific items, evidence gaps and practical scenarios. Engineering delivers the remaining comparison views. | All four models pass the content matrix below. Missing evidence is explicit. Staff can navigate by device or problem. |
| H · Narration and simulators | D for prototype, G for release | Design, narration and clinical review test one end-to-end scenario, then all models. | A person can follow a video without reading the page and complete the corresponding practice task without entering health data. |
| I · Pilot and release review | B–H | Clinic operations, accessibility reviewer, engineering and clinical lead run the acceptance suite and record decisions. | Each release criterion has evidence or an explicit hold. Rollback is rehearsed with fictional records. |

**Order of work.** Start B, C and the D content pilot in parallel after A. Merge the navigation and access changes together wherever the home page promises anonymous participation. E–F and G can then progress independently against the same versioned facts. Prototype H early with a storyboard. Record final audio only after script approval. Keep the existing site usable while each replacement is tested.

**First three changes to prepare**

1. Capture the existing flows in tests and create synthetic migration fixtures for an unopened invitation, a partial questionnaire and a submitted case with a recorded choice. Record current clicks to a guide, form completion and common misunderstandings in a short observed baseline session.
2. Create the source and review records for sensor loss and correction initiation across the four models. Demonstrate one change propagating through a guide, a technical comparison and a storyboard. Have the clinic resolve the first disputed claim before copying the pattern to other topics.
3. Build the directory and a protected account prototype against those fixtures. Confirm the login and recovery process with clinic staff. Keep activation and the new results hidden until their own access and migration tests pass.

**First demonstration.** Follow a fictional patient who values a detachable pump and keeping a particular sensor. Open the directory, compare two candidates, sign in, save a partial answer and resume. Show how changing the sensor preference affects a reason. In the staff view, trace that reason to the exact compatibility record, then compare how each candidate handles lost sensor data. This tests navigation, identity, matching, content provenance and both levels of explanation together.

## A and D · Shared clinical content

### Start with the existing material

- Inventory `research/pump-facts.json`, the four guide research files, `src/lib/pumps.ts`, `src/lib/guides/`, `lesson.ts`, `matching.ts`, the comparison and every narrated scene. Record where claims disagree. Start with the [high-priority review queue](feedback-register.md#clinical-review-queue).
- Keep the four stable pump IDs. Extend `pump-types.ts` and `guide-types.ts` with typed records in the repository. A new content management service is unnecessary for the pilot. Give each claim a stable ID so a single change identifies affected consumers.
- Store the model, algorithm and software version, market, mode, applicable sensor, insulin or accessory, population, value and units, exceptions, source URL, edition and page, retrieval date, reviewer, review date, status and next review trigger. Distinguish a missing value from an unsupported feature. Express conditional facts as conditions rather than one global number.
- Keep manufacturer behavior, local indications, payer coverage, published studies, clinic practice and patient preference as separate categories. Check Israeli instructions and the specific software supplied locally first. International material can identify questions, with its market labeled. Ask the supplier or clinic to resolve conflicting documentation. Never fill a proprietary gap by guessing.
- Derive comparison values and rule inputs from reviewed records. Link patient explanations, staff details, scenes and practice steps to those records. Allow short patient wording and deeper staff explanations. Keep staff material in protected server modules and send only the appropriate fields to each view.

### Review and maintenance

1. Log the requested change and its purpose. Mark each claim as draft, under review, approved, disputed or superseded. For a disputed request, record what remains uncertain, who resolves it and the interim display.
2. A clinical reviewer checks the actual source, population, local applicability and any safety consequence. An editor reviews plain Hebrew, accessibility, terminology and cross-page consistency through the project's Hebrew review process. Record the disposition of every requested deletion, including retained warnings.
3. Approve patient text, technical detail, recommendation rule and narration separately where needed. A factual approval alone does not authorize a scoring weight or clinical tip. Only approved dependencies can affect a released ranking.
4. On a software, label, payer or source change, list every affected view, rule, recording and scenario. Reopen dependent reviews. Suppress unsafe or stale advice while the change is resolved. Preserve prior decision history with a visible superseded status.

**Pilot example.** For sensor interruption, capture each model's trigger, timer origin, intermediate state, delivery behavior, unavailable functions, visible alerts, exit conditions and recovery. Publish a short patient explanation with a concrete display cue. Staff get a side-by-side timeline with exact, sourced transitions. Drive the water section and practice exercise from the same record. Test an interruption that resolves early, one that persists and an unknown transition. Avoid implying that all four pumps pass through identical states.

## B and G · Public education

- Add `/pumps` to `src/app/page.tsx` as the third primary action alongside the lesson and comparison. Include it in `src/components/navigation.tsx` on mobile and desktop. Show equally prominent cards with recognizable images, short distinguishing features and direct links to `/pumps/[id]`. Cross-link guide, practice, comparison and patient login. Keep the clinic login distinct.
- Keep `/learn` short. Apply [lesson edits](feedback-register.md#lesson-and-home) and make the narration credit unobtrusive while preserving required attribution. Keep the existing size lineup and position it as a way to understand daily wear.
- Restructure each guide around fit, compromises, a short narrated overview, daily tasks, exceptional situations, practice and sources. Remove the repeated intimacy and generic meeting-question blocks. Retain relevant disconnection guidance in special situations and individual discussion points in private results. Update `TOPICS`, guide data, shared Tandem content, templates and tests that currently require exactly four meeting questions.
- Extend `FACTS` and `compare-table.tsx` using the [comparison specifications](feedback-register.md#comparison). Preserve the existing single-model view. Let visitors compare two to four devices, show differences only and keep headings visible on narrow screens. Always display conditions needed to interpret a row. Support plain text equivalents, meaningful units, accessible controls and restoring the chosen models when returning from a guide.
- Reframe technical details as everyday decisions. Examples include the difference between a water rating and a swim routine, a phone that can display data versus one that can control delivery, and a reminder versus detection. Use clear words for insulin doses, basal delivery, corrections and user confirmation consistently.

## C · Accounts and migration

**Proposed pilot default** — the clinic provisions one patient username per patient record. Each patient sets a private password. Staff continue to use individual staff credentials. An authorized caregiver workflow needs an explicit clinic decision before giving another person access. Preserve the option to complete the form together.

1. Add an additive Drizzle migration for patient accounts with a unique normalized username, patient association, password hash, activation state, failed attempts and lock state. Reuse the existing patient session table with a way to invalidate credentials issued under the old flow. Keep staff sessions independent. Review existing password and session helpers against the clinic's security requirements.
2. Add clinic-scoped issue, activate, reset, disable and reissue actions to the patient file. Use short-lived, single-use activation or reset tokens, store only their hashes, and require sign-in after password creation. Provide an in-clinic handoff for the pilot. Preserve QR convenience for activation only. Keep email and SMS as previews and keep credentials and usable tokens out of stored previews, logs and audit details.
3. Add `/patient/login`. Guard `/questionnaire`, the completion screen, results and every save, submit, print and data request on the server. Resolve identity from the active session. Use separate patient and staff access functions, generic failure messages, throttling, expiring secure cookies, session rotation and revocation after reset or disablement. Keep private responses out of shared caches.
4. Retire `/questionnaire/open` and its client-only sharing path. Redirect old links to a sign-in explanation. Clear the obsolete `open-questionnaire` session storage entry on transition without uploading it. Update navigation, home, lesson, feedback labels, help, invitation templates, end-to-end tests and any copy offering access without credentials.
5. Replace the `/p/[token]` birth-date entry and `openLink` action. Invalidate legacy invitations and sessions at cutover. Invite holders get a safe reissue route through their clinic. Migrate existing records to inactive accounts pending verified activation. Preserve existing server drafts and submissions. Adapt `progress.ts` and overdue reminders to issuance, activation and first sign-in while retaining historical events.
6. Keep `visibleClinics` and `findPatient` checks for staff reads and writes. Recheck scope for history, reset, reissue, chosen pump, print and any new endpoint. Audit issue, access, reset, revocation, clinical edits, result review and decisions without free-text answers or secrets. Restrict technical pages, data and assets to active staff.

Review the installed Next.js authentication guide during implementation. Use the [Next.js authorization guide](https://nextjs.org/docs/app/guides/authentication), [OWASP access control guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) and [account recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) as engineering checklists.

## E and F · Questionnaire, results and clinical decision

### Protect prior answers

The current record holds one JSON answer set and submission date. The staff page computes matches from current rules on every visit. Introduce versioned attempts and results before changing answer meanings.

| Record | Minimum information | Migration behavior |
|---|---|---|
| Questionnaire attempt | Patient, version, revision, draft answers, start and submission dates | Preserve existing data as v1 with its original labels. Keep old submissions read-only. For drafts, explicitly confirm compatible answers and ask changed questions again. |
| Result snapshot | Attempt, rule and evidence versions, evaluation date, inputs used or immutable references, ordered IDs, status, reason codes and reviewed wording | Generate on successful v2 submission. Avoid inventing historical rankings for v1. Keep staff-only evidence and clinical inputs out of the patient payload. |
| Review or decision | Result reference, reviewer, time, status, selected pump and reason for any difference | Link existing choices where unambiguous. Preserve prior decisions and show which result a later review supersedes. |

Use one server-side transaction for final validation, freezing inputs, result generation, submission and deduplicated progress/outbox updates. Guard against double clicks, two tabs and late autosaves. If generation fails, preserve the draft and offer retry. Keep the current submission receipt and clinic contact available.

### Build the questionnaire and matching rules together

- Implement the [13-topic specification](feedback-register.md#questionnaire) across `questions.ts`, the wizard, server validation, answer summary, staff clinical fields, print and tests. Share visibility and requiredness rules on the server and client. Recompute progress after branching. Clear stale hidden answers. Announce save state, errors, focus and resume position.
- Keep the useful existing concerns, accessibility needs, adhesive sensitivity, caregiver context and free questions as optional consultation prompts. Preserve the distinction between a conversation topic and a reason that changes order.
- Reconcile self-reported bands with clinic-entered clinical facts. Show discrepancies to staff. Never derive an exact dose from a band, infer a condition from a preference or overwrite a clinician's record silently.
- Extend `matching.ts` and `/staff/rules`. Give every rule an ID, category, applicability, evidence link, version, effect, review status, patient explanation and clinician rationale. Document weights, overlaps and trade-offs. Test changes on clinician-reviewed fictional cases before release.

### Ordering and explanation contract

1. Evaluate clinical applicability, technical prerequisites and payer questions separately. State the specific obstacle. Funding uncertainty alone must not be described as clinical unsuitability.
2. Retain the existing three outcomes of fit, needs review and currently unavailable. An unresolved required input sends the affected option to review. Preference points cannot override a restriction. Evaluate compatible preferences only once, particularly correlated phone, control and sensor answers.
3. Show **all four pumps**. When all four are suitable and distinguishable, show positions 1–4. Rank suitable options by approved preferences. Show genuine ties as equal, with the practical difference that could decide between them. Group remaining cards below with explicit review or exclusion labels. If none qualify, show the reasons and clinic follow-up without a winner.
4. For every card show what fits, the most important compromise, why it differs from the preceding option and what to verify. Use the person's answers and avoid false precision. Offer a private comparison of the two closest fits when available, with links to the public guides that carry no private answers in the URL.
5. Display a dated, printable result under the patient account after submission. The staff file shows the same explanation plus rule traces, conflicts, sources and conversation prompts. Keep the existing discussion, choice, ordering, connection and follow-up workflow. Recording the clinic's final choice remains a distinct action.
6. If inputs or rules materially change, mark the result for review, notify the responsible staff member within the app and generate a new dated version after reassessment. Withdraw a potentially unsafe recommendation from the active patient view pending review. Never silently reorder a prior result.

**Validation cases** — test a preference flip, a shared first place, all four suitable, no eligible option, a missing clinical input, a conflicting dose band, incompatible phone, unknown sensor model, planned pregnancy versus current pregnancy, review-only outcomes, a staff choice that differs from first place and a rule update after submission. Each fixture specifies the expected status and reasons for every model.

## D and G · Clinical knowledge library

Add a staff navigation entry under `src/app/staff/(app)/`. Provide a model index at `/staff/knowledge`, a device page per pump, a technical comparison, a timeline view and a searchable case library. Keep the existing rules screen for explaining matching. Link directly to a relevant topic from a rule or patient file without embedding patient context in library URLs.

**Two ways in.** A clinician preparing for a device start can read one model from setup to troubleshooting. A clinician investigating a specific problem can select a scenario and compare all four models on that question. Include a link to the corresponding patient-facing explanation for use in a consultation.

| Module | Required content for each model | Demonstration |
|---|---|---|
| System and adaptation | Verify SmartGuard, SmartAdjust and Control-IQ names, versions and regional variants. Explain measured inputs, historical learning, prediction horizon, initialization, basal limits, first Pod and later adaptation. Identify what the manufacturer has not disclosed. | Compare the first day with established use. Show shared Tandem logic and any model or version exceptions. |
| Settings and influence | Active insulin time ranges, glucose targets, basal profiles, carbohydrate ratios, correction factors, total daily insulin and other inputs. Distinguish fixed, editable, manual-only, automated and bolus-calculator settings. | A matrix shows which settings influence which behavior in each mode, directly or indirectly. Explain evidence for any claim about the strongest influence. |
| Initialization and optimization | Source manufacturer formulas, variables, units, assumptions and limits. Separate documented defaults, manufacturer guidance, published optimization evidence and clinic-approved practice. | A clinician can locate the source and applicability of a recommendation. No individualized setting or dose calculator is part of this release. |
| Automatic corrections | Identify whether each mode adjusts basal delivery, delivers separate automatic corrections or requires user action. Verify timing, triggers, calculation, fractions, caps, lockouts and interaction with earlier insulin. | Select sleep, activity or usual operation and see which actions can occur and which require confirmation. |
| Meal and extended boluses | Compare entered carbohydrates, glucose, trend, forecasts, active insulin, safety reductions, Safe Meal Bolus terminology, quick versus calculated boluses, extension duration and cancellation. | A fictional example separates a changed suggestion from actual delivery and identifies the user action. |
| Mode changes and recovery | Compare normal, exercise, sleep, temporary target, fallback and manual states. Record supported combinations, targets, entry conditions, timers, alerts, what continues, exits and recovery. | Compare sensor loss, restored communication, persistent loss and user-initiated disconnection on separate timelines. |
| Practical cases and reports | Cover post-meal highs, overnight lows, exercise, missed boluses, repeated exits, device transitions, setup errors and interpreting platform reports. | Each case includes what to ask, what to inspect, a mechanism, limitations, reviewed options, when to escalate and a source. Filter by scenario, model and mode. |

Use the [clinical review queue](feedback-register.md#clinical-review-queue) to separate hypotheses from teachable facts. Every model needs an explicit outcome for each topic, including unavailable, version-dependent or undocumented. A staff login alone is never evidence of approval.

## H · Narration and hands-on practice

**Narration.** Keep the current lesson and seven comparable chapters per model covering wear, meals, automation, water, sleep, changing equipment and power. For each chapter choose one daily situation, one action and one consequence. Expand weak explanations before adding runtime. Offer replay, chapter navigation, a transcript, captions, pause and a silent path. Test whether a viewer can describe the model's responsibilities and trade-offs with the article collapsed.

- Inventory all 28 pump recordings plus the introductory scenes. Track each script revision against audio, on-screen text and animation in `scene-player.tsx`, `pump-story.tsx`, `lesson-player.tsx` and the scene artwork. Review the storyboards before recording.
- Preserve the existing Noam voice workflow and ElevenLabs credit in title and metadata. Check Hebrew pronunciation, device names, units, pacing and visual timing. Replace affected MP3s and refresh cache identifiers together with approved scripts. Test that missing or stale audio falls back to readable text and never plays an old instruction over new copy.

**Simulators.** Add `/pumps/[id]/practice` with a shared scenario player and model-specific illustrations, inputs, controls, prompts, state transitions and outcomes. Start with one meal walkthrough and one sensor interruption across the four pumps. Expand to wearing or connecting, sleep/activity, alerts, water, supplies and charging or battery changes where supported.

1. Let a visitor choose guided or independent practice. Set a clearly fictional context. Show progress, back, hints, retry, reset and a plain-language summary of what the device did and what the user did.
2. Use reviewed example states. No real glucose, personal doses, pump connectivity or real treatment instructions. Do not infer proprietary physiology or present an approximation as actual device performance. Where a requested control is absent, demonstrate the model's actual alternative or explain the limitation.
3. Reuse the same scenario across devices so a visitor can switch models and compare effort. Keep the experience useful with keyboard, screen reader, reduced motion and touch. Include an equivalent illustrated step list. Test every branch, errors and recovery with a clinician familiar with that version.

## I · Release and operations

### Checks for every increment

| Area | Required evidence |
|---|---|
| Engineering | On Node 24 run `npm run check` and then `npm run e2e`. Replace the Playwright expectations for anonymous entry, birth-date login and no patient recommendation with protected access and reviewed result scenarios. Cover production-build mobile, feedback, print, clinic isolation and staff workflows. |
| Migration | Rehearse additive migrations and restore on disposable PGlite and a separate hosted PostgreSQL test database. Include v1 drafts, completed answers, existing choices, invitation expiry and duplicate attempts. Compare counts and verify historical labels before cutover. |
| Authorization | Exercise logged-out, wrong patient, expired session, disabled account, staff, other clinic and regional roles on direct URLs and server actions. Verify private data is absent from public HTML, client bundles, print previews, redirects and logs. Test browser back after logout on a shared device. |
| Evidence | Check model and version coverage, valid references, units, exceptions and review dates. Compare each fact across table, guide, rules, staff pages, scripts and scenarios. Flag unresolved sources and conflicting values before deployment. |
| Accessibility | Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Check Hebrew RTL with mixed Latin names and numbers, touch, keyboard, screen reader, zoom, contrast, reduced motion, captions, focus recovery, narrow screens and print. Do not convey alert severity by color alone. |
| Comprehension | Observe a visitor finding a guide, a patient explaining the first two results in their own words and a clinician tracing a fallback behavior to its source. Ask what was automatic and what they had to do. Record mistakes and repeat after revisions. |

### Operational safeguards

- Release public content, credential cutover, patient results, staff library and practice independently behind server-side controls. Keep a last-reviewed content version. A rollback can hide results and keep the receipt, disable practice or restore a reviewed guide. If login fails, pause private entry and keep education available. Never restore anonymous or birth-date access as a rollback.
- Keep production and pilot data separate. Retain the site's fictional-data restriction. Before real use, have the clinic confirm clinical accountability, intended use, privacy and regulatory review, hosting, access recovery, caregiver authorization, retention, audit, backups, incident response and staff training. Disable demo seeding and credentials in any future real environment. Real messaging requires its own approved delivery process.
- Keep feedback available on new screens. Extend `src/lib/feedback.ts` to allow only safe route labels and redact new private paths. Prompt people to omit personal details. Collect aggregate task completion, save failures, unanswered branches, result comprehension, reasons for staff disagreement and scenario completion without logging patient data. Compare to the baseline from A. Investigate disagreement before changing weights.
- At pilot review, record for each register item the decision, owner, supporting evidence, changed surfaces, test result and remaining question. Release only reviewed material. A missing real-world comparison can remain explicitly unavailable while independently reviewed features proceed.

### Decisions to settle in the first clinical workshop

| Decision | Proposed working default | What it affects |
|---|---|---|
| Who issues and recovers accounts, including caregivers? | Treating clinic verifies identity and provisions individual credentials. Defer proxy logins until the clinic defines authorization. | C, onboarding and support |
| When should results appear? | Immediate fit explanations for approved rules after submission. Withhold any unresolved recommendation and show the reason and clinic next step. | E–F, patient wording and staff queue |
| What counts as essential versus preferred? | Hard restrictions require an approved clinical or technical basis. Test proposed weights, ties and conflicts with synthetic cases. | E–F, rule sign-off |
| Which models and versions are supplied locally? | Pin one verified local configuration per available model first. Clearly mark variants and confirm supported sensors, accessories and apps. | D, G, H |
| Who approves recommendations, tips and evidence updates? | Name a clinical owner and backup. Review changes on source updates and set a scheduled review date per topic. | A, D–I |
| What is complete enough for wider use? | Resolve unsafe ambiguity, verify privacy and recovery, demonstrate comprehension and sign off the release record. Keep the pilot fictional until a separate real-use decision. | I |
