# Engineering review · 29 December 2026

**Decision at `0f0ccbb` — keep the project on fictional data.** Block real records and clinical deployment. For the public pilot, disable assisted meal suggestions or fix the interpretation errors below before the next supervised session. Manual entry can remain available for fictional exercises.

The highest-risk defects occur during ordinary use. A second staff tab can undo a saved edit. A new device can inherit the old device's trial history. Two natural Hebrew phrases produce materially different carbohydrate previews from the intended portions. These failures survived the existing automated tests.

This review separates observed behavior from risks identified in code. Examples use invented inputs. The model labels below describe what the software returned. They carry no clinical endorsement.

## Fix first

### 1. High · Staff edits silently discard newer clinical data

**Reproduced in Edge.** Open the same fictional record in two tabs, both showing daily units 38 and weight 61. In tab A change only the first value to 57 and save. Reload confirms 57 and 61. In the still-open tab B change only weight to 89 and save. Reload shows **38 and 89**. No conflict appears. The next assessment can use the reverted value.

`src/app/staff/(app)/patients/[id]/panels.tsx:90–97` binds only the patient ID. `src/app/staff/actions.ts:105–117` replaces the whole clinical object, incrementing the revision without checking the version the editor saw. The audit entry names the action without capturing the overwritten state.

**Acceptance test** — Send an expected revision with the form and condition the update on it. Reject a stale edit with a clear comparison and retain the user's input. An unchanged form must remain a no-op. Exercise two editors and an intervening questionnaire save. The usability board already implements a conflict check in `src/app/staff/(app)/usability/actions.ts:15–26`.

### 2. High · Device history follows the patient across different pump choices

**Reproduced in Edge.** Change a connected fictional record from Tandem t:slim to Omnipod 5. After reload, the order and connection timestamps are unchanged, the trial still has 21 days left and the next action remains the 30-day review. The UI now presents that history beside the new pump. No second connection has occurred.

`choosePump` in `src/app/staff/actions.ts:215–227` saves the new decision but calls `recordFirstStep` only once per patient and step. The events in `src/lib/db/schema.ts` have no device episode ID. `src/lib/follow-up.ts:41–49` accepts a visit from any time in the patient's history as complete.

**Acceptance test** — Separate correcting an entry from switching devices. Preserve the first episode and its audit trail. A switch must start a new episode with no inherited order, connection, completed visits or trial countdown. Until that exists, require an explicit reconciliation before changing a connected model.

### 3. High · Hebrew assisted meal entry can triple a quantity or reverse preparation state

**Reproduced with the parser and checked in the calculator.** The table uses the repository's own food values. Each result still requires confirmation. The application does not deliver insulin.

| Input | Observed | Control |
|---|---|---|
| `כוס אורז וחצי פיתה` | The preview shows 150 g of pita and 75.3 g of carbohydrate for the pita alone. | `כוס אורז, חצי פיתה` gives 50 g of pita and 25.1 g of carbohydrate. The first wording adds 50.2 g to the meal if accepted. |
| `100 גרם אורז לבן לא מבושל` | The parser selects cooked white rice, code 2721, at 27.8 g. | The dry white rice entry, code 2730, gives 78.7 g. Its source label explicitly says uncooked. |
| `Total Carbohydrate 30g 11%` | The OCR candidate extractor returns both 30 and 11. The UI labels both as grams. | Exclude percentages and ask for column confirmation when the basis is unclear. |

`src/lib/meal-input.ts:33–39,53–78` adds half to an implicit one even when a new food phrase starts with “and half”. It also accepts the first substring match. In `src/lib/carbs.ts:14–20` the token `לא` matches part of `ללא` in the cooked rice's description of added fat. The label extractor discards units before the UI renders choices in `src/app/carbs/assist.tsx`.

**Acceptance test** — Cover the three inputs above, the comma variant `כוס אורז, וחצי פיתה` and the legitimate one-and-a-half cups phrase `כוס וחצי אורז`. Treat preparation state as a constraint. Require a fresh selection for ambiguous matches. Verify the chosen item, quantity and visible total in the browser. Keep confirmation mandatory.

### 4. High · Contradictory pregnancy fields suppress the application's own checks

**Reproduced in the schema and rule engine.** Start with the adult fixture in `src/lib/matching.test.ts`. Change the sole eligibility criterion to `pregnancy` while retaining `pregnancy: "no"` and empty questionnaire answers. Validation succeeds and all four models return `fits`. Changing the status to `pregnant` yields two `blocked` and two `check` results under the current draft. The form allows both conflicting values and defaults the status to “not relevant”.

`src/lib/clinical.ts:21–31` validates each field independently. `src/lib/matching.ts:64–70,150` counts the criterion and then skips the status-dependent rule. The staff preview runs even before questionnaire submission. The public preferences-only view does not run this assessment.

**Acceptance test** — Require explicit reconciliation of contradictory records. Make legacy conflicts visible before reassessment and prevent an unqualified `fits` result. Have the clinical owner define handling of unknown and historical status. Never infer a person's current status from the checkbox.

## Release and operations

### 5. Release blocker · The clinical hold is opt-in and misses parts of the calculator

**Observed.** The default production build succeeded. `npm run clinical:review -- --require` exited 1 with **183 holds and zero approvals**. The queues contain 121 source-checked items, 46 clinical decisions, 12 supplier decisions and 4 product decisions. The older 182-item audit predates the sensor addition.

**Code review.** `scripts/clinical-review.ts:14–16` enforces the hold only with an explicit flag. `DEMO_DATA=off` does not imply enforcement. `scripts/review-build.mjs:5–18` hashes `src` and `public/audio`, leaving `public/carbs/plate-worker.js`, the reference vectors and runtime dependency versions outside the approval digest. The worker defines the model, mappings and thresholds. A changed worker alone would leave an existing approval current. Expiry is checked at build time and in the register, with no automatic withdrawal of an already deployed build.

**Release condition** — Separate fictional and clinical deployment targets. Require approval on every clinical promotion, include all assets that affect suggestions in the reviewed manifest and exercise expiry on a running release. Test a worker-only change and a missing environment flag. Keep the fictional pilot independently buildable.

### 6. High · Switching off demo data leaves previously seeded staff active

**Code review, conditional on database reuse.** `src/lib/db/seed.ts:51–69` creates active accounts including a regional administrator using a shared fallback password unless overridden. Subsequent runs skip existing regions. `src/lib/pilot.ts:5–7` enables account workflows when demo data is disabled. Neither that switch nor changing the seed password retires existing identities or sessions. The pilot notes acknowledge this. No live account exposure was tested or inferred.

**Release condition** — Use separate databases and identities for fictional and clinical environments. Require an explicit demo seeding choice on hosted systems. Fail promotion if fixtures or demo principals remain. Verify revocation and a fresh staff provisioning path on an isolated database.

### 7. High · Staff login counters and account audit records lack atomicity

**Code review.** `src/lib/staff-auth.ts:22–40` reads a failure count before password verification, then writes an absolute count. Concurrent failures can lose increments. The patient path rechecks under a row lock in `src/lib/invites.ts:105–122`. Separately, `changeAccess` commits credential and session changes before the caller writes the event and audit in `src/app/staff/actions.ts:132–147,233–237`. An audit failure can leave access changed with no corresponding audit entry.

**Acceptance test** — Serialize staff account state transitions and verify the active and lock state before session creation. Test concurrent updates using synthetic database transactions. Record the access change and audit together. Inject an audit write failure and ensure the system reports the actual access state. See [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#login-throttling).

### 8. High · Failed feedback writes can copy free text into server logs

**Reproduced at the database boundary.** A failed insert against an empty disposable PGlite instance produced a `DrizzleQueryError` whose message contained the synthetic feedback marker. `src/app/feedback-action.ts:20–23` sends the complete error to `console.error`. The page-path sanitizer and warning to avoid personal details do not sanitize error parameters. Hosted logs were not inspected.

**Acceptance test** — Log an allowlisted error category, operation and correlation ID. Force a failed insert and verify that neither the message nor nested error data exposes the marker, SQL parameters or tokens. Test the same logging boundary for record writes. See [OWASP guidance on data to exclude](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html#data-to-exclude).

## Workflow, infrastructure and accessibility

### 9. Medium · The registry gives conflicting instructions

**Reproduced.** With events `submitted → plan-current`, `queueFor` returns no outstanding conversation while `attention` still tells staff to arrange one. With `submitted → plan-later`, the queue says pending and the badge still calls for scheduling. On day 23 after connection, the trial badge appears before the trial filter can find the record on day 25. A stale assessment can also hide the badge. The page combines both functions at `src/app/staff/(app)/page.tsx:20–29`.

**Acceptance test** — Generate badges and filters from one definition of outstanding work. If early warnings are intentional, label them separately. Cover decisions before and after discussion, simultaneous review and follow-up, and a Jerusalem midnight boundary. See `src/lib/progress.ts:34–56` and `src/lib/follow-up.ts:41–67`.

### 10. Medium · A choice can advance a draft straight to ordering

**Reproduced in Edge.** On a fictional record with the questionnaire in progress, saving a pump and reason made “mark ordered” the next action while submission and discussion were still incomplete. `src/app/staff/actions.ts:207–227` permits a choice with a null report reference. `src/lib/progress.ts:17–28` uses the furthest event and only the immediately preceding step. The registry fills the progress bar through skipped steps.

**Decision for clinic operations** — A separate manual decision can be legitimate. Define who can skip what, capture explicit exceptions, and show skipped steps distinctly. Require the decision form to identify the report or revision staff actually reviewed. Currently the server can attach a newer report created while the form was open. Cover the manual path, an intervening reassessment and the standard sequence.

### 11. Medium · Deployment changes the database before the app builds

**Code review.** The Vercel command in `package.json:19` runs `scripts/setup-db.ts` before `next build`. A subsequent build failure can leave the previous application serving a changed schema. The rehearsal in `scripts/rehearse-migration.ts:23–52` stops at `0003_patient_access`, omitting `0004_anonymous_usability`. Fresh database tests exercise the latter separately.

**Acceptance test** — Run the full migration journal against a disposable copy of the prior schema in PostgreSQL. Check old and new application compatibility and recovery after an interrupted promotion. Isolate preview databases. Use a dedicated migration identity. The runtime currently assumes table-owner privileges, so clinic isolation relies on application queries despite enabled row-level security (`src/lib/db/schema.ts:6–10`).

### 12. Medium · The registry grows with every event in every visible record

**Code review.** `src/lib/patients.ts:31–75` fetches the entire visible registry and every matching event, groups events in memory and derives all tasks for each request. `src/app/staff/(app)/patient-list.tsx` filters and sorts all summary rows in the browser. The eight invented records do not establish capacity. No production latency or outage is claimed.

**Acceptance test** — Use a representative synthetic regional workload to measure p95 response time, query plans, memory and response bytes. Page results on the server, compute counts within clinic scope and project only the event state needed for queues. Verify counts, filters and access boundaries across pages.

### 13. Medium · Keyboard users lose a simulator action and their place in the calculator

**Reproduced in Edge.** In MiniMed free practice, a 2.2-second Space press on the diamond opened the graph. A pointer hold put the display to sleep. `src/components/instrument.tsx:400–457` starts hold handling only on pointer down. Provide a named keyboard action that requires no timed press. See [WCAG 2.1 keyboard operation](https://www.w3.org/WAI/WCAG21/Understanding/keyboard.html).

On `/carbs`, focus the dictation button and press Enter, then Escape. Focus lands on the document body and the next Tab moves to the source link after the calculator. `src/app/carbs/calculator.tsx:18–29` unmounts the modal on cancel. Restore focus to the opener or the next logical control after every exit, following the [W3C dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Retest keyboard-only, then with Hebrew screen-reader output.

## Verification and limits

| Check | Result |
|---|---|
| `npm run release:check` on Node 24.18.0, Windows, Microsoft Edge | Passed type checking, 168 tests across 19 files, production build, PGlite rehearsal and browser suites. The staff suite covered 62 guided and independent exercises per model. |
| `npm run clinical:review -- --require` | Failed as intended with all 183 items on hold. The software release command alone cannot establish readiness for clinical use. |
| Additional Edge and module checks | Reproduced the edit collision, device change, skipped steps, calculator behavior, rule conflict, task disagreement and keyboard behavior. Confirmed inclusion of a synthetic marker in a failed database insert error. |
| `scripts/check-food-photos.mjs` against the local build | Passed Hebrew OCR and both supplied photo examples. This is a smoke test, with no measured accuracy for real meals. |
| axe-core 4.11.0, WCAG 2.1 A/AA tags, 375 × 812 | No automated violations in the initial states of home, carbs, questionnaire, start, family, lab, compare, learn, sensors, visit, MiniMed free practice and staff knowledge. The two interaction failures above require separate testing. |
| Source spot check | The four pump and sensor pairings in `src/lib/pumps.ts:126–131` agree with the [Maccabi ordering list](https://www.maccabi4u.co.il/eligibilites/3286/). This checks a single source and scope. |

**Keep the controls that worked.** The open pilot separates example answers from clinic records. The tested account flows enforce clinic boundaries and revoke patient access. The authenticated questionnaire protects against stale revisions. The calculator requires confirmation before adding suggestions. Extend those same protections to the uncovered paths.

**Scope limits.** This was a local engineering review of the checked-out revision with disposable fictional data. Hosted configuration, actual database roles, live logs, backups, restore times, real-user load, assistive technology sessions and clinical validation remain unverified. The report changes no application behavior.
