# Which clinical review items need a decision?

> Historical audit. The [follow-up review](clinical-source-checks.md) resolves the 19 desktop checks and records the current disposition of all 182 items. Use the [decision sheet](https://insulinpump.vercel.app/staff/evidence?discussion=sheet) for the remaining questions.

28 December 2026 · Application revision `c89b2b0` · Evidence digest `bfdc66404175360cfbfb9f89bf166be2f9f0fe36acdea12f0959504c4d4b120c`

**Start with four product choices and six clinical discussions.** A local device or procurement lead can handle the supplier questions. The remaining 121 entries can be handled through source review and editorial work. Clinical authorization for the pilot remains a separate step.

[Omnipod 5](#omnipod-5) · [t:slim X2](#tandem-tslim-x2) · [Mobi](#tandem-mobi) · [MiniMed 780G](#minimed-780g-and-simplera-sync) · [Rules](#matching-rules) · [Area reviews](#whole-areas)

## What I would ask you to decide

These are recommendations for the decision aid. None has been applied.

| Product choice | My recommendation |
|---|---|
| `rule/size` | Show actual dimensions and carrying options. Remove the arbitrary 50 cm³ cutoff. A bounding box does not represent comfort. |
| `rule/needs-phone` | Keep Mobi visible and flag the requirement for a compatible iPhone. Ask whether one will be available. Currently the clinic report can block Mobi while the public flow asks for a check. |
| `rule/water` | Ask whether the person wants to stay attached or disconnect. Frequent swimming alone does not tell us which they prefer. |
| `rule/intervention` | Remove the assumption that a separate automatic correction means less work. Describe what is automatic and what the user still has to do. |

### Six discussions for the relevant clinical leads

1. **Matching and exceptions.** Which findings should stop a selection, and which need discussion? Include other diabetes types, missing data, the questionnaire split at 65 units and the two-day reservoir flag. Keep manufacturer warnings, payer terms and convenience estimates distinct. Decide who reconciles conflicting records.
2. **Pregnancy and planning.** Agree on the escalation route and who can clear a model, mode or sensor combination. A warning, lack of evaluation and a conditional indication mean different things. Require the exact software and sensor label. See the four pregnancy rows and the supplier questions below.
3. **Interruption and re-entry.** Approve one local process for suspected delivery failure, ketones, backup injections, unavailable controllers, after-hours help, resumption and handoff. Include exercise, water, imaging and travel. Reuse it across the four guides, simulations and staff cases.
4. **Everyday teaching.** An educator should review meal examples, alerts, equipment changes, school and caregiver responsibilities, overnight escalation, and the choice to wait or continue current care. A dietitian should separately review portions, cooked weights and photo uncertainty.
5. **Clinic operations.** Identify who follows up, how quickly, what to do after failed contact, and who verifies trial deadlines. Days 3, 7, 14, 25 and 90 are pilot proposals. Decide whether one action should close all open clarification, help and training flags.
6. **Learning and assessment.** Decide what simplified simulation can safely demonstrate, what requires direct observation, which errors require retraining and who signs off competency. Verify patient comprehension separately from staff skill.

### Local evidence to request once

- **MiniMed and Simplera.** Ask the supplier for the current Israeli pump software, exact sensor insert, approved combination and a written response to three conflicts already raised in the [Hebrew verification sheet](clinical-verification-he.html). I rechecked the underlying passages.
  - The [Israeli product page][MI] discusses pregnancy generally. The [specific sensor insert, PDF p. 157][S157] carries a warning. Establish whether a superseding insert applies to the supplied sensor.
  - The [pump manual, printed p. 29][M301] and [insert, printed p. 161][S153] differ on adult abdominal placement. This affects teaching even though the register has no standalone site-placement row.
  - The [Hebrew table, printed p. 161][M169] and [note, printed p. 176][M154] conflict about temporary targets and automatic correction. The [manufacturer’s US explanation][MT] agrees with the table and the current app. This supports the interpretation but cannot resolve a local labelling conflict. One response covers six register entries.
  - Also check whether the [US carry-height guidance][US36] and [battery notice][BAT] apply to the specific Israeli units.
- **Tandem and other device suppliers.** Confirm installed pump and app versions, supported phones, languages, accessory kits and what happens if a phone is lost. Test sharing, revocation and support contacts in the local service. The guides reviewed here do not establish what a particular clinic actually issues.

## Source and wording work I can handle

- **Maccabi.** The [published adult criteria][K] refer to ongoing CGM entitlement and a specialist or diabetes clinic recommendation. The current [form](../src/app/staff/%28app%29/clinical-fields.tsx) asks about regular use. The [rules](../src/lib/matching.ts) have no separate recommendation check. Align the prompts and avoid implying that this screen establishes eligibility. The payer list supplies pairings. Sensor manufacturers or distributors supply wear periods.
- **Tandem.** The [t:slim setup][X320] and [Mobi setup][B90] sections specify a 200-unit maximum TDI input. The [t:slim][X3] and [Mobi][B3] warnings separately state minimum requirements. The current rule describes a treatment ceiling. Correct the wording and separately review how out-of-range inputs should be handled. Other wording issues include full versus empty weights, mobile control scope and the two [disconnection][X213] [recommendations][B203] rendered as requirements.
- **Omnipod.** Distinguish [Limited mode][O362], the [optional Libre missing-value notification][O325], the [automated-mode advisory][O377] and the [delivery restriction alert][O376]. These describe different events. Keep timing and exceptions consistent in the guide, script and simulation.
- **Traceability.** A source link alone is insufficient. Some rules link to all four manuals, some have no citation, and scripts often need a sensor leaflet or local FAQ. Point each claim to the smallest applicable passage, then link the repeated uses. Re-review shared changes once. Retain separate checks for translation, audio, visual demonstration and clinical interpretation.

## How to read the inventory

One primary next step per ID. A mixed paragraph has been routed to the most important unresolved issue. The labels describe my assessment of the main claim at this revision. They are not the approval status in the application.

| Group | Supported | Desk | Local | Clinical | Product | Total |
|---|---:|---:|---:|---:|---:|---:|
| Omnipod 5 | 27 | 7 | 0 | 5 | 0 | 39 |
| t:slim X2 | 25 | 4 | 1 | 9 | 0 | 39 |
| Mobi | 24 | 5 | 1 | 9 | 0 | 39 |
| MiniMed 780G | 17 | 2 | 9 | 11 | 0 | 39 |
| Matching rules | 9 | 1 | 1 | 6 | 4 | 21 |
| Whole areas | 0 | 0 | 0 | 5 | 0 | 5 |
| **Total** | **102** | **19** | **12** | **45** | **4** | **182** |

- **Supported** means I found support for the central statement in the named edition or could check a direct mapping to a stated preference. No new policy decision is needed for that statement. This does not certify every subordinate phrase, recording, illustration or local installation.
- **Desk** means additional source comparison, narrower wording or correction is possible without a new clinical policy. **Local** means a supplier, actual device or local service must resolve a material uncertainty.
- **Clinical** includes safety, workflow and educational decisions for the relevant professional. **Product** identifies assumptions about user preferences that a manual cannot settle.

### Scope and limits

I enumerated the IDs from [the register](../src/lib/review-register.ts), read the displayed text and compared the rules with their implementation. I checked original manufacturer and payer materials, including selected rendered pages. I retrieved the Tandem manuals directly. For Insulet and Medtronic documents unavailable through the live links, I used the project's saved original PDFs with matching identifiers. I could not confirm that every cached edition is still the newest Israeli issue. The [edition inventory](israel-manual-verification.md) records their provenance.

All 28 device scripts match the repository’s indexed transcript and MP3 hashes. This does not test pronunciation, spoken fidelity or the animation. The five area entries are broad reviews. They do not enumerate every clinical assertion, food calculation, staff case or introductory recording. No simulated outcome, clinical protocol or individual decision has been validated by this audit. [Signoffs](../src/lib/review-signoffs.json) remain untouched.

In the tables, source codes with numbers link to **PDF viewer pages**, including the reverse-ordered Hebrew MiniMed manual. The source key follows the inventory. For unresolved rows the links are starting evidence, not proof of every clause.

## Omnipod 5

| Register ID | Next step | Sources | Finding or question |
|---|---|---|---|
| `omnipod-5/fact/sensor` | Supported | [K][K] [G][G] [L][L] | Maccabi lists both pairings. Dexcom and the local Libre FAQ support the respective wear periods. Link them separately. |
| `omnipod-5/fact/size` | Supported | [O436][O436] | Dimensions and empty weight match the specification. |
| `omnipod-5/fact/reservoir` | Supported | [O101][O101] [O436][O436] | Minimum fill and nominal capacity are distinct values. Both match. |
| `omnipod-5/fact/tubing` | Supported | [O13][O13] [O97][O97] | Tubeless wear and the replacement window match. Earlier replacement remains possible. |
| `omnipod-5/fact/control` | Supported | [FC][FC] [O13][O13] | Israeli controller FAQ and G7 app requirement agree. Sensor phone and pump control are distinct. |
| `omnipod-5/fact/automation` | Supported | [O356][O356] [O435][O435] [FA][FA] | Prediction cycle, target schedule and user-initiated correction agree with the named system. |
| `omnipod-5/fact/modes` | Supported | [O371][O371] [O435][O435] | Activity and scheduled targets are supported. A night target uses the ordinary schedule. |
| `omnipod-5/fact/extended` | Supported | [O91][O91] | Extended bolus is a manual-mode feature. |
| `omnipod-5/fact/data` | Supported | [FD][FD] | Linked Discover account and report sharing are documented. Actual clinic linking is a separate local test. |
| `omnipod-5/fact/water` | Supported | [O206][O206] [O208][O208] [O436][O436] | Water rating belongs to the Pod. Controller is excluded. |
| `omnipod-5/fact/power` | Supported | [O436][O436] [O438][O438] [O213][O213] | Separate Pod and rechargeable controller power specifications. |
| `omnipod-5/fact/age` | Supported | [K][K] [O352][O352] | Catalogue age matches. Keep the separate SmartAdjust minimum-use warning visible. |
| `omnipod-5/fact/pregnancy` | Supported | [O352][O352] | Pregnancy warning concerns SmartAdjust. Do not generalize it to all insulin pumps. |
| `omnipod-5/topic/wear` | Desk | [O107][O107] [FL][FL] | Line of sight and sites are supported. Finish checking the adult versus child placement diagrams. |
| `omnipod-5/topic/meal` | Supported | [O244][O244] [O247][O247] [O251][O251] [O361][O361] [FF][FF] | SmartBolus inputs, trend effect, saved items and learning history. The local FAQ supplies the 50-item limit. |
| `omnipod-5/topic/extended` | Supported | [O91][O91] [O256][O256] | Manual-only restriction and split delivery agree. |
| `omnipod-5/topic/auto` | Clinical | [O361][O361] [O362][O362] [O363][O363] [O376][O376] [O377][O377] | Separate missing data from a delivery restriction. Clinical lead to review the patient response and escalation text. |
| `omnipod-5/topic/sport` | Desk | [O371][O371] [O207][O207] | Activity is documented. Check the adhesive waiting time and impact advice against local instructions. |
| `omnipod-5/topic/sleep` | Desk | [O68][O68] [O435][O435] [FL][FL] | Separate Pod and controller alerts. Verify the pressure and sound claims against the exact settings. |
| `omnipod-5/topic/water` | Desk | [O205][O205] [O206][O206] [O325][O325] [O377][O377] [DW][DW] [L][L] | Check the two-hour adhesive advice, sensor-specific water limits and timing of separate notifications. |
| `omnipod-5/topic/phone` | Supported | [FC][FC] [O13][O13] [O356][O356] [O342][O342] | Controller use, G7 app and Libre controller pathway. Out-of-range control and automation are different. |
| `omnipod-5/topic/change` | Desk | [O97][O97] [O101][O101] [O107][O107] [G][G] [L][L] | Fill and wear limits supported. Check the Pod variant descriptions against the local packaging guides and verify the deactivation sequence. |
| `omnipod-5/topic/power` | Supported | [O438][O438] [O356][O356] | Typical runtime is an estimate. Power loss affects the controller separately. |
| `omnipod-5/topic/travel` | Clinical | [O218][O218] [O219][O219] [FS][FS] | Align airport and medical imaging advice with each sensor and the clinic’s continuity plan. |
| `omnipod-5/topic/kids` | Clinical | [K][K] [LL][LL] [G7][G7] | Remote glucose viewing is documented. Agree who may operate the controller at school and respond to alerts. |
| `omnipod-5/topic/backup` | Clinical | [O365][O365] [O376][O376] [FT][FT] | Check leak, failed controller, backup injection and restart language with the diabetes team. |
| `omnipod-5/audio/wear` | Supported | [O13][O13] [O107][O107] [FL][FL] | Tubeless wear and communication positioning. |
| `omnipod-5/audio/meal` | Supported | [O244][O244] [O246][O246] [O251][O251] | Manual confirmation and calculator inputs. |
| `omnipod-5/audio/auto` | Supported | [O356][O356] [FA][FA] | Prediction horizon, update cycle and separate user action for corrections. |
| `omnipod-5/audio/water` | Desk | [O206][O206] [O362][O362] [O363][O363] | The script compresses signal loss and the later Limited state. Specify timing consistently. |
| `omnipod-5/audio/sleep` | Desk | [FL][FL] [O435][O435] | A scheduled target is supported. Verify the specific sleep-position advice or soften it. |
| `omnipod-5/audio/change` | Supported | [O97][O97] [O110][O110] | Single use and maximum wear. Retain earlier-change caveats in the companion text. |
| `omnipod-5/audio/power` | Supported | [O438][O438] [O356][O356] | Controller charging and meal controls. |
| `omnipod-5/system/regular` | Supported | [O435][O435] | Range, increment and number of target segments match. |
| `omnipod-5/system/sleep` | Supported | [O435][O435] [O371][O371] | Ordinary time segments cover night targets. No separate sleep mode identified in this edition. |
| `omnipod-5/system/activity` | Supported | [O371][O371] [O373][O373] | Target, duration, bolus calculator distinction and Pod change all addressed. |
| `omnipod-5/system/lost` | Supported | [O362][O362] [O363][O363] [O377][O377] [O325][O325] | Limited mode and the automated advisory agree. The optional Libre notification is separate. |
| `omnipod-5/system/recovery` | Clinical | [O365][O365] [O376][O376] [O377][O377] | Manufacturer distinguishes signal recovery and restricted delivery. Approve the clinical response and escalation sequence. |
| `omnipod-5/system/correction` | Supported | [O244][O244] [FA][FA] | Correction via the calculator is separate from basal adjustment. |

## Tandem t:slim X2

| Register ID | Next step | Sources | Finding or question |
|---|---|---|---|
| `tandem-tslim/fact/sensor` | Supported | [K][K] [G][G] | Listed pairing and standard G7 wear. Cite Dexcom for duration. |
| `tandem-tslim/fact/size` | Desk | [X444][X444] | Numbers match. Add that the quoted 112 g includes the full disposable, unlike the empty Pod. |
| `tandem-tslim/fact/reservoir` | Supported | [X24][X24] | Nominal cartridge capacity. |
| `tandem-tslim/fact/tubing` | Supported | [X24][X24] [X26][X26] [X37][X37] [X212][X212] | Tubing, disconnection and insulin-specific change limits. |
| `tandem-tslim/fact/control` | Desk | [X143][X143] [TA][TA] | Both mobile platforms are documented for compatible phones. Narrow the wording to supported functions. Full control is on the pump. |
| `tandem-tslim/fact/automation` | Supported | [X324][X324] [X325][X325] [X326][X326] [X333][X333] | Five-minute intervals, usual treatment range and conditional correction limit. |
| `tandem-tslim/fact/modes` | Supported | [X333][X333] [X334][X334] | Sleep and Exercise ranges and correction differences. |
| `tandem-tslim/fact/extended` | Supported | [X139][X139] [X143][X143] | Duration and pump-only extended control for this edition. |
| `tandem-tslim/fact/data` | Supported | [TS][TS] | Sharing workflow is documented. The current wording already qualifies regional availability. |
| `tandem-tslim/fact/water` | Supported | [X38][X38] [X212][X212] | Accidental immersion specification and swimming instruction are distinct. |
| `tandem-tslim/fact/power` | Supported | [X98][X98] | Charging method and suggested daily routine. |
| `tandem-tslim/fact/age` | Supported | [K][K] [X26][X26] | Catalogue and labelled age. Other conditions still apply. |
| `tandem-tslim/fact/pregnancy` | Supported | [X26][X26] | Conditional type 1 pregnancy indication requires a suitable CGM. Verify the installed release before clinical use. |
| `tandem-tslim/topic/wear` | Supported | [X39][X39] [X120][X120] [X217][X217] | Vents, sensor separation and pump orientation agree. |
| `tandem-tslim/topic/meal` | Desk | [X36][X36] [X133][X133] [X140][X140] [X142][X142] [TA][TA] | Cancellation, quick increments and app route supported. Check the complete button and reminder description. |
| `tandem-tslim/topic/extended` | Clinical | [X139][X139] [X143][X143] | Delivery options are documented. Clinical lead to review food or digestion examples and avoid implying a regimen. |
| `tandem-tslim/topic/auto` | Supported | [X324][X324] [X333][X333] [X109][X109] [X152][X152] [X274][X274] | Prediction, sleep, missing readings and resumption caveats match. |
| `tandem-tslim/topic/sport` | Clinical | [X334][X334] [X343][X343] [X212][X212] | Exercise timer supported. Agree what contact-sport disconnection advice belongs in patient material. |
| `tandem-tslim/topic/sleep` | Clinical | [X333][X333] [X98][X98] | Sleep and charging guidance supported. Review alert handling, audibility and who responds overnight. |
| `tandem-tslim/topic/water` | Clinical | [X212][X212] [X213][X213] [TF][TF] | The guide recommends suspension at the stated interval. The site makes it mandatory. Distinguish any stricter local protocol. |
| `tandem-tslim/topic/phone` | Local | [X143][X143] [TA][TA] | Confirm the installed app and pump languages and region-specific feature availability with the local distributor. |
| `tandem-tslim/topic/change` | Clinical | [X26][X26] [X34][X34] [X37][X37] [X120][X120] [G][G] | Insulin and set restrictions are documented. Approve the practical teaching sequence and monitoring advice. |
| `tandem-tslim/topic/power` | Supported | [X98][X98] | Charging while connected and daily charging routine. Preserve the low-power warnings. |
| `tandem-tslim/topic/travel` | Clinical | [X38][X38] [X213][X213] | Check local imaging and airport procedures separately, including continuity and time-zone responsibilities. |
| `tandem-tslim/topic/kids` | Clinical | [X28][X28] [G7][G7] [TC][TC] | PIN and viewing features supported. Confirm who can authorize and supervise a child’s bolus. |
| `tandem-tslim/topic/backup` | Clinical | [X212][X212] [TI][TI] [K][K] | Contact listings do not define backup treatment or emergency escalation. Confirm local response and replacement arrangements. |
| `tandem-tslim/audio/wear` | Supported | [X217][X217] [X120][X120] | Touchscreen, tubing and orientation. |
| `tandem-tslim/audio/meal` | Supported | [X133][X133] [X140][X140] [X142][X142] [TA][TA] | Phone bolus versus preset button increments. |
| `tandem-tslim/audio/auto` | Desk | [X109][X109] [X152][X152] [X325][X325] [X333][X333] | Restore the Sleep exception and active-delivery condition from the longer explanation. |
| `tandem-tslim/audio/water` | Clinical | [X212][X212] [X213][X213] | Swimming instruction is supported. Endorse the explicit planning and reconnection wording with the team. |
| `tandem-tslim/audio/sleep` | Supported | [X333][X333] [X340][X340] | Sleep scheduling and lack of automatic correction boluses during Sleep. |
| `tandem-tslim/audio/change` | Supported | [X26][X26] [X37][X37] [X120][X120] | Change interval varies by insulin. Site rotation is documented. |
| `tandem-tslim/audio/power` | Supported | [X98][X98] | Cable charging and continued operation. |
| `tandem-tslim/system/regular` | Supported | [X325][X325] [X333][X333] | Ordinary treatment range with neither activity enabled. |
| `tandem-tslim/system/sleep` | Supported | [X333][X333] [X334][X334] | Sleep range and no automatic correction boluses. |
| `tandem-tslim/system/activity` | Supported | [X334][X334] | Exercise range and possible corrections. |
| `tandem-tslim/system/lost` | Supported | [X109][X109] [X310][X310] | Fallback after a sensor gap is distinct from a manual stop. |
| `tandem-tslim/system/recovery` | Supported | [X152][X152] [X274][X274] | Sensor recovery and manual restart are separate. |
| `tandem-tslim/system/correction` | Supported | [X325][X325] [X333][X333] | Frequency ceiling and Sleep exception. It is not a guaranteed hourly dose. |

## Tandem Mobi

| Register ID | Next step | Sources | Finding or question |
|---|---|---|---|
| `tandem-mobi/fact/sensor` | Supported | [K][K] [G][G] | Maccabi pairing plus Dexcom wear period. |
| `tandem-mobi/fact/size` | Supported | [B378][B378] | Dimensions and full weight. |
| `tandem-mobi/fact/reservoir` | Supported | [B26][B26] [B27][B27] | Nominal cartridge capacity. |
| `tandem-mobi/fact/tubing` | Supported | [B27][B27] [B40][B40] [B202][B202] | Tubed design, disconnection and set replacement interval. Cartridge life has separate limits. |
| `tandem-mobi/fact/control` | Supported | [B3][B3] [B93][B93] [TM][TM] | Compatible iPhone control for 7.9, with preconfigured Quick Bolus exception. |
| `tandem-mobi/fact/automation` | Supported | [B286][B286] [B287][B287] [B288][B288] [B295][B295] | Control intervals, ordinary range and conditional correction. |
| `tandem-mobi/fact/modes` | Supported | [B295][B295] [B296][B296] | Activity ranges and Sleep exception. |
| `tandem-mobi/fact/extended` | Supported | [B139][B139] | Extended bolus duration in this edition. |
| `tandem-mobi/fact/data` | Supported | [TS][TS] | Conditional clinic reporting feature. Confirm local account operation separately. |
| `tandem-mobi/fact/water` | Supported | [B42][B42] [B202][B202] | New-pump test conditions and removal for swimming. |
| `tandem-mobi/fact/power` | Supported | [B55][B55] [B56][B56] | Charging pad and typical daily charging. |
| `tandem-mobi/fact/age` | Supported | [K][K] [B30][B30] | Age for this version. Additional warnings still apply. |
| `tandem-mobi/fact/pregnancy` | Supported | [B282][B282] | The warning is about evaluation of Control-IQ+ in pregnancy. Keep it distinct from a contraindication. |
| `tandem-mobi/topic/wear` | Desk | [B42][B42] [B118][B118] [SL6][SL6] [TF][TF] | Height and single-use sleeve supported. Confirm the local accessory packaging and exact skin warning. |
| `tandem-mobi/topic/meal` | Desk | [B39][B39] [B93][B93] [B133][B133] [B141][B141] | Main workflow and cancel period supported. Check the entire shortcut, reminder and feedback sequence. |
| `tandem-mobi/topic/extended` | Clinical | [B139][B139] | Extended timing supported. Clinician to check whether the meal examples are suitable. |
| `tandem-mobi/topic/auto` | Supported | [B286][B286] [B295][B295] [B108][B108] [B146][B146] [B245][B245] | Prediction, Sleep, data loss and resumption caveats. |
| `tandem-mobi/topic/sport` | Clinical | [B296][B296] [B304][B304] [B202][B202] | Manual Exercise end for 7.9. Agree wording on disconnecting during contact sports. |
| `tandem-mobi/topic/sleep` | Clinical | [B52][B52] [B53][B53] [B295][B295] | Status lights and Sleep are documented. Review urgent alert, phone and overnight response advice. |
| `tandem-mobi/topic/water` | Clinical | [B202][B202] [B203][B203] [TF][TF] | Distinguish a manufacturer recommendation from a clinic requirement and specify who teaches safe resumption. |
| `tandem-mobi/topic/phone` | Local | [B3][B3] [B93][B93] [TM][TM] | Confirm exact app, available languages, device replacement and phone-loss workflow on the supplied build. |
| `tandem-mobi/topic/change` | Clinical | [B29][B29] [B35][B35] [B40][B40] [B93][B93] [G][G] | Keep cartridge and infusion-set clocks distinct. Have an educator check interruption, restart and monitoring steps. |
| `tandem-mobi/topic/power` | Desk | [B55][B55] [B56][B56] [SL6][SL6] | Charging while attached is supported. Verify sleeve removal and depleted-battery language in context. |
| `tandem-mobi/topic/travel` | Clinical | [B42][B42] [B43][B43] [B203][B203] | Confirm local imaging, airport and phone procedures together with treatment continuity. |
| `tandem-mobi/topic/kids` | Clinical | [B30][B30] [B93][B93] [G7][G7] [TC][TC] | Caregiver Quick Bolus warning is supported. Confirm school supervision and unavailable-phone planning. |
| `tandem-mobi/topic/backup` | Clinical | [B93][B93] [TM][TM] [K][K] | Local backup orders and escalation take clinical review. Independently recheck technical contacts. |
| `tandem-mobi/audio/wear` | Desk | [B23][B23] [SL6][SL6] [TF][TF] | Check that sleeve availability, separate purchase and tube options match the local kit. |
| `tandem-mobi/audio/meal` | Supported | [B3][B3] [B133][B133] [B141][B141] | iPhone calculator and preset button increments. |
| `tandem-mobi/audio/auto` | Desk | [B27][B27] [B287][B287] [B295][B295] | Mention Sleep exception. Separate pump-to-CGM communication from phone display. |
| `tandem-mobi/audio/water` | Clinical | [B202][B202] [B203][B203] | Swimming restriction supported. Review individual planning and restart wording. |
| `tandem-mobi/audio/sleep` | Supported | [B52][B52] [B53][B53] [B295][B295] | Sleep correction distinction, indicator lights and app detail. |
| `tandem-mobi/audio/change` | Supported | [B93][B93] | Cartridge workflow needs the app connection to finish. |
| `tandem-mobi/audio/power` | Supported | [B55][B55] [B56][B56] | Pad charging, timing and continued operation. |
| `tandem-mobi/system/regular` | Supported | [B287][B287] [B295][B295] | Ordinary range in the absence of an activity. |
| `tandem-mobi/system/sleep` | Supported | [B295][B295] | Sleep range and correction exception. |
| `tandem-mobi/system/activity` | Supported | [B296][B296] | Exercise range and possible corrections. |
| `tandem-mobi/system/lost` | Supported | [B108][B108] [B283][B283] | Programmed-rate fallback after a sensor gap. |
| `tandem-mobi/system/recovery` | Supported | [B146][B146] [B245][B245] | Recovery of data and manual restart are different events. |
| `tandem-mobi/system/correction` | Supported | [B287][B287] [B295][B295] | Conditional frequency ceiling outside Sleep. |

## MiniMed 780G and Simplera Sync

| Register ID | Next step | Sources | Finding or question |
|---|---|---|---|
| `minimed-780g/fact/sensor` | Supported | [K][K] [S145][S145] | Maccabi pairing and sensor lifetime from the sensor insert. |
| `minimed-780g/fact/size` | Desk | [M40][M40] [M37][M37] [MI][MI] | Size and weight numbers match. Say without battery and consumables to preserve the test condition. |
| `minimed-780g/fact/reservoir` | Supported | [M268][M268] | 300-unit reservoir option documented. |
| `minimed-780g/fact/tubing` | Supported | [MI][MI] [Q30][Q30] [E30][E30] | Standard and Extended sets have different wear limits. Pair with the correct reservoir. |
| `minimed-780g/fact/control` | Supported | [A31][A31] [M163][M163] | Phone is a secondary display. Add the app guide to the current pump-only citation. |
| `minimed-780g/fact/automation` | Local | [M166][M166] [M169][M169] [M154][M154] [MT][MT] | Regular targets and cadence supported. Resolve the Hebrew temporary-target conflict once for all affected rows. |
| `minimed-780g/fact/modes` | Local | [M36][M36] [M169][M169] [M154][M154] [MT][MT] | Duration and steps agree. Same temporary-target conflict. |
| `minimed-780g/fact/extended` | Supported | [M114][M114] [M109][M109] | Manual-only extended and combination options. |
| `minimed-780g/fact/data` | Supported | [M210][M210] [A6][A6] [MI][MI] | Uploads, reporting and separate care partner access. Test actual clinic credentials independently. |
| `minimed-780g/fact/water` | Supported | [MI][MI] | Local FAQ recommends removal. Preserve the recommendation wording. |
| `minimed-780g/fact/power` | Supported | [M275][M275] [MI][MI] | Single AA cell documented. |
| `minimed-780g/fact/age` | Supported | [K][K] [M305][M305] | Distinguish payer age from the additional minimum daily requirement in this edition. |
| `minimed-780g/fact/pregnancy` | Local | [S157][S157] [MI][MI] | The cited leaflet warning is real. Obtain the current sensor insert and indication for the supplied pairing. The product page is broader. |
| `minimed-780g/topic/wear` | Local | [US36][US36] [M40][M40] | Height limit found in US training. Obtain the applicable Israeli instruction before using it as a local limit. |
| `minimed-780g/topic/meal` | Clinical | [M169][M169] [M157][M157] [M114][M114] [M306][M306] | Manual and SmartGuard differences supported. Clinical lead must own the outside-injection and restart plan. |
| `minimed-780g/topic/extended` | Clinical | [M109][M109] [M114][M114] [M169][M169] | Method and duration supported. Review meal examples and keep automated corrections separate from extended delivery. |
| `minimed-780g/topic/auto` | Clinical | [M168][M168] [M164][M164] [M153][M153] [M151][M151] [M36][M36] | Check how the lesson distinguishes a transient gap, countdown, exit, manual basal and re-entry. |
| `minimed-780g/topic/sport` | Local | [M169][M169] [M154][M154] [MT][MT] | Same temporary-target clarification. Any disconnection plan also belongs to the clinical team. |
| `minimed-780g/topic/sleep` | Clinical | [M152][M152] [MI][MI] | Confirm practical alarm escalation, audibility and who responds overnight. |
| `minimed-780g/topic/water` | Clinical | [MI][MI] [S143][S143] | Water recommendation and sensor rating are separate. Review continuity and restart wording. |
| `minimed-780g/topic/phone` | Supported | [A31][A31] [A15][A15] [M210][M210] [MC][MC] | Display-only app and upload dependency. Link to current device compatibility instead of promising support. |
| `minimed-780g/topic/change` | Clinical | [Q30][Q30] [E30][E30] [Q42][Q42] [E42][E42] [S145][S145] [M301][M301] [S153][S153] [K][K] | Review exact set, reservoir, monitoring interval, insulin limits and training demonstration as one procedure. |
| `minimed-780g/topic/power` | Local | [M273][M273] [M275][M275] [BAT][BAT] | Battery interval verified. Obtain the Israeli equivalent or applicability statement for the US safety notice. |
| `minimed-780g/topic/travel` | Clinical | [M43][M43] [TR][TR] | Separate device guidance, local radiology, sensor handling and continuity planning. US travel text alone is insufficient. |
| `minimed-780g/topic/kids` | Clinical | [MI][MI] [M147][M147] [M146][M146] | Use the Israeli five-care-partner statement. Review the limits of locks, adult responsibility and school handoff. |
| `minimed-780g/topic/backup` | Clinical | [M306][M306] [K][K] | Emergency response, leak troubleshooting, alternate insulin and replacement handoff require a local protocol. |
| `minimed-780g/audio/wear` | Supported | [MI][MI] [US36][US36] | Tubing, controls and ordinary carry options. No local height limit is asserted in this script. |
| `minimed-780g/audio/meal` | Supported | [M125][M125] [M157][M157] [M169][M169] | Meal entry, confirmation and missed-meal reminders. |
| `minimed-780g/audio/auto` | Local | [M169][M169] [M154][M154] [MT][MT] | Same conflict about automatic correction with a temporary target. |
| `minimed-780g/audio/water` | Clinical | [MI][MI] | The local recommendation is documented. Approve the reconnection discussion. |
| `minimed-780g/audio/sleep` | Desk | [US36][US36] [M169][M169] | Check the placement illustration and retain conditions for continued automation and audible alerts. |
| `minimed-780g/audio/change` | Supported | [Q30][Q30] [Q42][Q42] [E30][E30] [E42][E42] | Standard versus Extended wear, including matched reservoir. |
| `minimed-780g/audio/power` | Supported | [M275][M275] [M273][M273] | AA power and replacement planning. |
| `minimed-780g/system/regular` | Supported | [M166][M166] | Three selectable ordinary targets. |
| `minimed-780g/system/sleep` | Supported | [M169][M169] [M166][M166] | Operating mode and ordinary settings. No dedicated Sleep feature identified in this edition. |
| `minimed-780g/system/activity` | Local | [M36][M36] [M169][M169] [M154][M154] [MT][MT] | Same temporary-target conflict. Prefer a written local clarification. |
| `minimed-780g/system/lost` | Supported | [M152][M152] [M164][M164] [M153][M153] | Keep the distinct thresholds for intermittent data, communication alert and countdown separate. Do not imply every short gap starts a countdown. |
| `minimed-780g/system/recovery` | Clinical | [M151][M151] [M152][M152] [M165][M165] | Exit and checklist confirmed. Review the instruction to verify actual manual delivery and re-entry. |
| `minimed-780g/system/correction` | Local | [M169][M169] [M154][M154] [MT][MT] | Correction cadence supported. Same temporary-target conflict. |

## Matching rules

| Register ID | Next step | Sources | Finding or question |
|---|---|---|---|
| `rule/type2-no-hybrid` | Supported | [K][K] | Scope to Maccabi’s published hybrid route. A coverage finding is not a medical exclusion or a ban on other pumps. |
| `rule/other-type` | Clinical | [K][K] | Policy for unlisted diabetes types. Decide who reviews exceptions. |
| `rule/criterion` | Supported | [K][K] | Type 1 criteria map to the published alternatives. This is one step in eligibility. |
| `rule/adult-rapid` | Supported | [K][K] | Adult short-acting insulin duration matches the listed condition. |
| `rule/adult-cgm` | Desk | [K][K] | Use ongoing CGM entitlement rather than reported use. The adult specialist or diabetes clinic recommendation is also missing as a separate check. |
| `rule/min-age` | Supported | [K][K] [O352][O352] [X26][X26] [B30][B30] [M305][M305] | Age floor agrees for the listed pairings. Other conditions remain separate. |
| `rule/reservoir` | Clinical | [O97][O97] [X26][X26] [B29][B29] [Q30][Q30] [E30][E30] | Two-day flag and default wear window are draft policy. Capacity divided by daily use cannot guarantee duration. |
| `rule/dose-range` | Clinical | [O352][O352] [X3][X3] [X320][X320] [B3][B3] [B90][B90] [M170][M170] | Separate warnings from programmable input limits. Decide what triggers review and whether multiple findings should be returned. |
| `rule/pregnancy` | Clinical | [O352][O352] [X26][X26] [B282][B282] [S157][S157] | Four different label statements. Decide planning versus current pregnancy, escalation and whether to hold a mode, a pairing or a model. |
| `rule/tubing` | Supported | [O13][O13] [X212][X212] [B202][B202] [MI][MI] | Direct mapping of an explicit tubing preference. No new clinical threshold. |
| `rule/size` | Product | [O436][O436] [X444][X444] [B378][B378] [M40][M40] | 50 cm³ is a design choice using the enclosing box. Prefer showing dimensions if the threshold cannot be justified. |
| `rule/needs-phone` | Product | [B3][B3] [B93][B93] [TM][TM] | Compatible phone requirement is factual. Decide whether no current iPhone should block Mobi or prompt a compatibility discussion. |
| `rule/control` | Supported | [FC][FC] [TA][TA] [TM][TM] [A31][A31] | Control routes can be checked directly. Platform alone does not prove handset compatibility. |
| `rule/water` | Product | [O206][O206] [X212][X212] [B202][B202] [MI][MI] | The instructions are documented. Let users say whether they value staying attached or disconnecting. |
| `rule/sensor` | Supported | [K][K] | The listed pairings match the catalogue. Label them as covered combinations rather than universal compatibility. |
| `rule/review-input` | Clinical | [K][K] | Review missing input handling and the questionnaire’s 65-unit split. The split is a reconciliation convention. |
| `rule/planning` | Clinical | [O352][O352] [X26][X26] [B282][B282] [S157][S157] | Agree discrepancy routing, who resolves it and how the clinical record is reconciled. |
| `rule/language` | Local | [TA][TA] [TM][TM] | Confirm pump, controller and app language independently on Israeli releases before making categorical claims. |
| `rule/extended` | Supported | [O91][O91] [X139][X139] [B139][B139] [M114][M114] | Direct mapping to a stated preference and versioned mode support. |
| `rule/intervention` | Product | [FA][FA] [X325][X325] [B287][B287] [M169][M169] | A separate correction is not evidence of lower workload. Prefer neutral descriptions or ask directly about the feature. |
| `rule/power` | Supported | [O438][O438] [X98][X98] [B55][B55] [M275][M275] | Hardware mapping can be checked. Keep disposable Pod distinct from replaceable AA. |

## Whole areas

| Register ID | Next step | Sources | Finding or question |
|---|---|---|---|
| `area/clinic` | Clinical | [K][K] | Operations lead to own workflow, escalation and trial follow-up. The five proposed review times are local design choices. |
| `area/learn` | Clinical | [NHS][NHS] | Educator and patient review of balance, comprehension, family consent and whether waiting is presented fairly. |
| `area/lab` | Clinical | [O356][O356] [X324][X324] [B286][B286] [M169][M169] | Clinical educator to check safety, fictional responses and misleading realism. Software tests can check controls separately. |
| `area/staff` | Clinical | [O376][O376] [X152][X152] [B146][B146] [M151][M151] | Training lead to own critical errors, escalation cases, observed competence and assessment criteria. |
| `area/carbs` | Clinical | [FOOD][FOOD] | Dietitian to approve portions, cooked versus raw assumptions, acceptable estimation errors and assisted-entry caveats. Arithmetic and source mapping are technical checks. |

## Source key

| Code | Source |
|---|---|
| K | [Maccabi eligibility, device table and supplies][K] |
| G | [Dexcom Israel sensor comparison][G] |
| L | [Geffen Libre FAQ][L] |
| O | [Omnipod 5 Israel PT-003176-AW Rev. 01][O] |
| FC | [Geffen controller FAQ][FC] |
| FA | [Geffen SmartAdjust FAQ][FA] |
| FD | [Omnipod Discover onboarding][FD] |
| FL | [Geffen line of sight][FL] |
| FF | [Geffen system FAQ][FF] |
| DW | [Dexcom water specifications][DW] |
| FS | [Geffen safety information][FS] |
| LL | [Geffen LibreLinkUp][LL] |
| G7 | [Dexcom Israel G7 and Follow][G7] |
| FT | [Geffen troubleshooting][FT] |
| X | [Tandem t:slim X2 7.10.4 AW-1020200_A][X] |
| TA | [Tandem Israel mobile app leaflet][TA] |
| TS | [Tandem Source reports][TS] |
| TF | [Tandem Israel FAQ][TF] |
| TC | [Tandem caregiver access][TC] |
| TI | [Tandem Israel support][TI] |
| B | [Tandem Mobi 7.9 AW-1016151_C][B] |
| TM | [Tandem Israel Mobi][TM] |
| SL | [Mobi adhesive sleeve AW-1017648][SL] |
| S | [Simplera Sync M056003C002_1][S] |
| M | [MiniMed 780G with Simplera Sync M060261C008_1][M] |
| MI | [Medtronic Israel 780G product page and FAQ][MI] |
| Q | [Quick-set M028797C013_1][Q] |
| E | [Extended M028796C014_1][E] |
| A | [MiniMed Mobile M059372C015_1][A] |
| MT | [MiniMed temporary target, US][MT] |
| US | [MiniMed training, US][US] |
| MC | [Medtronic Israel compatibility][MC] |
| BAT | [US MiniMed battery notice][BAT] |
| TR | [US MiniMed travel][TR] |
| NHS | [NHS England decision guide, context only][NHS] |
| FOOD | [Food data sources and limits][FOOD] |

[K]: https://www.maccabi4u.co.il/eligibilites/3286/
[G]: https://www.dexcom.com/he-il/compare-cgm-systems
[L]: https://geffenmedical.co.il/freestyle-libre/freestyle-libre-faq/
[O436]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=436
[O101]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=101
[O13]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=13
[O97]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=97
[FC]: https://geffenmedical.co.il/omnipod5/controller/
[O356]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=356
[O435]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=435
[FA]: https://geffenmedical.co.il/omnipod5/faq-smartadjust-technology/
[O371]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=371
[O91]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=91
[FD]: https://geffenmedical.co.il/wp-content/uploads/2026/02/Get-Started-Onboarding-Guide.pdf
[O206]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=206
[O208]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=208
[O438]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=438
[O213]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=213
[O352]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=352
[O107]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=107
[FL]: https://geffenmedical.co.il/omnipod5/line-of-sight/
[O244]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=244
[O247]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=247
[O251]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=251
[O361]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=361
[FF]: https://geffenmedical.co.il/omnipod5/system/
[O256]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=256
[O362]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=362
[O363]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=363
[O376]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=376
[O377]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=377
[O207]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=207
[O68]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=68
[O205]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=205
[O325]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=325
[DW]: https://www.dexcom.com/faqs/can-i-get-dexcom-g7-wet
[O342]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=342
[O218]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=218
[O219]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=219
[FS]: https://geffenmedical.co.il/omnipod5/omnipod5-safety/
[LL]: https://geffenmedical.co.il/omnipod5/librelinkup/
[G7]: https://www.dexcom.com/he-IL/dexcom-g7-cgm-system
[O365]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=365
[FT]: https://geffenmedical.co.il/omnipod5/troubleshooting/
[O246]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=246
[O110]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=110
[O373]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf#page=373
[X444]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=444
[X24]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=24
[X26]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=26
[X37]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=37
[X212]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=212
[X143]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=143
[TA]: https://tandemisrael.co.il/wp-content/uploads/2025/06/עלון-מקוצר-למטופל-אפליקציית-מובייל.pdf
[X324]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=324
[X325]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=325
[X326]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=326
[X333]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=333
[X334]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=334
[X139]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=139
[TS]: https://www.tandemdiabetes.com/support-center/software-and-apps/tandem-source/article/share-tandem-source-reports-with-hcp
[X38]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=38
[X98]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=98
[X39]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=39
[X120]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=120
[X217]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=217
[X36]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=36
[X133]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=133
[X140]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=140
[X142]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=142
[X109]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=109
[X152]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=152
[X274]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=274
[X343]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=343
[X213]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=213
[TF]: https://tandemisrael.co.il/faq/
[X34]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=34
[X28]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=28
[TC]: https://www.tandemdiabetes.com/support-center/software-and-apps/tconnect-mobile-app/article/caregiver-access-bolus-delivery-via-mobile-app
[TI]: https://tandemisrael.co.il/
[X340]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=340
[X310]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=310
[B378]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=378
[B26]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=26
[B27]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=27
[B40]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=40
[B202]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=202
[B3]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=3
[B93]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=93
[TM]: https://tandemisrael.co.il/mobi/
[B286]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=286
[B287]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=287
[B288]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=288
[B295]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=295
[B296]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=296
[B139]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=139
[B42]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=42
[B55]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=55
[B56]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=56
[B30]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=30
[B282]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=282
[B118]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=118
[SL6]: https://assets.ctfassets.net/k5s5iz8jouwn/7vDUReXtcoq4ovqzRXfeET/fcaa2fd5073321da769d880c922316d9/Instructions-Use-Adhesive-Sleeve-Tandem-Mobi-Digital-AW1017648.pdf#page=6
[B39]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=39
[B133]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=133
[B141]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=141
[B108]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=108
[B146]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=146
[B245]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=245
[B304]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=304
[B52]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=52
[B53]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=53
[B203]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=203
[B29]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=29
[B35]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=35
[B43]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=43
[B23]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=23
[B283]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=283
[S145]: https://www.medtronic.com/content/dam/emanuals/diabetes/M056003C002DOC1_A_FINAL_WEB.pdf#page=145
[M40]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=40
[M37]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=37
[MI]: https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system
[M268]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=268
[Q30]: https://www.medtronic.com/content/dam/emanuals/diabetes/M028797C013DOC1_A_FINAL_WEB.pdf#page=30
[E30]: https://www.medtronic.com/content/dam/emanuals/diabetes/M028796C014DOC1_A_FINAL_WEB.pdf#page=30
[A31]: https://www.medtronic.com/content/dam/emanuals/diabetes/M059372C015DOC1_A_FINAL_WEB.pdf#page=31
[M163]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=163
[M166]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=166
[M169]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=169
[M154]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=154
[MT]: https://www.minimed.com/en-us/support/product-support/780g/temp-target
[M36]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=36
[M114]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=114
[M109]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=109
[M210]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=210
[A6]: https://www.medtronic.com/content/dam/emanuals/diabetes/M059372C015DOC1_A_FINAL_WEB.pdf#page=6
[M275]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=275
[M305]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=305
[S157]: https://www.medtronic.com/content/dam/emanuals/diabetes/M056003C002DOC1_A_FINAL_WEB.pdf#page=157
[US36]: https://www.minimed.com/content/dam/documents/en-us/minimed-780g-system-training-guide-v660-US.pdf#page=36
[M157]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=157
[M306]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=306
[M168]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=168
[M164]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=164
[M153]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=153
[M151]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=151
[M152]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=152
[S143]: https://www.medtronic.com/content/dam/emanuals/diabetes/M056003C002DOC1_A_FINAL_WEB.pdf#page=143
[A15]: https://www.medtronic.com/content/dam/emanuals/diabetes/M059372C015DOC1_A_FINAL_WEB.pdf#page=15
[MC]: https://www.medtronic-diabetes.com/he-IL/check-compatibility-app
[Q42]: https://www.medtronic.com/content/dam/emanuals/diabetes/M028797C013DOC1_A_FINAL_WEB.pdf#page=42
[E42]: https://www.medtronic.com/content/dam/emanuals/diabetes/M028796C014DOC1_A_FINAL_WEB.pdf#page=42
[M301]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=301
[S153]: https://www.medtronic.com/content/dam/emanuals/diabetes/M056003C002DOC1_A_FINAL_WEB.pdf#page=153
[M273]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=273
[BAT]: https://www.minimed.com/content/dam/documents/en-us/MiniMed-600-series-700-series-pump-systems-battery-status-alerts-alarms-letter.pdf.coredownload.inline.pdf
[M43]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=43
[TR]: https://www.minimed.com/en-us/support/product-support/780g/travel
[M147]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=147
[M146]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=146
[M125]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=125
[M165]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=165
[X3]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=3
[X320]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf#page=320
[B90]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf#page=90
[M170]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf#page=170
[NHS]: https://www.england.nhs.uk/wp-content/uploads/2024/01/PRN00250-decision-support-tool-making-a-decision-about-managing-type-1-diabetes-v2.pdf
[FOOD]: carbs.md
[O]: https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf
[X]: https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf
[B]: https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf
[SL]: https://assets.ctfassets.net/k5s5iz8jouwn/7vDUReXtcoq4ovqzRXfeET/fcaa2fd5073321da769d880c922316d9/Instructions-Use-Adhesive-Sleeve-Tandem-Mobi-Digital-AW1017648.pdf
[S]: https://www.medtronic.com/content/dam/emanuals/diabetes/M056003C002DOC1_A_FINAL_WEB.pdf
[M]: https://www.medtronic.com/content/dam/emanuals/diabetes/M060261C008DOC1_A_FINAL_WEB.pdf
[Q]: https://www.medtronic.com/content/dam/emanuals/diabetes/M028797C013DOC1_A_FINAL_WEB.pdf
[E]: https://www.medtronic.com/content/dam/emanuals/diabetes/M028796C014DOC1_A_FINAL_WEB.pdf
[A]: https://www.medtronic.com/content/dam/emanuals/diabetes/M059372C015DOC1_A_FINAL_WEB.pdf
[US]: https://www.minimed.com/content/dam/documents/en-us/minimed-780g-system-training-guide-v660-US.pdf
