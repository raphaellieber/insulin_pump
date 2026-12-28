# Pilot feedback register

Companion to the [implementation plan](implementation-plan.md). See the [pilot release notes](pilot-release.md) for what changed and what remains open. This register paraphrases requests and records the decisions they raise. Technical examples and numbers below are unverified prompts for clinical review. They are unsuitable for use as instructions, dosing advice or scoring rules.

## Source index

The site received 13 submissions on 22–27 December 2026. Times below are UTC. The first questionnaire entry overlaps the second. The third completes the proposed questionnaire. Treat them as one evolving specification. The two follow-up messages are tracked separately. Submission counts do not establish how many people commented.

| ID | Received | Surface | Intent and delivery |
|---|---|---|---|
| F01 | Dec 22 19:31 | Questionnaire | Capture the practical constraints that make a pump usable. Merge the initial six topics with F02–03 in E. |
| F02 | Dec 22 19:34 | Open questionnaire | Replace the question set with a more decision-oriented interview. E–F. |
| F03 | Dec 22 19:35 | Open questionnaire | Separate current sensor from willingness to change. D–F. |
| F04 | Dec 23 08:14 | Lesson | Make the introduction concise, reassuring and realistic about daily life. B, H. |
| F05 | Dec 23 09:27 | Comparison | Compare real routines, automation, pregnancy, modes and extended bolus consistently. D, G. |
| F06 | Dec 23 13:24 | MiniMed 780G | Explain user workload, reminders, fallback, equipment and troubleshooting. D, G, H. |
| F07 | Dec 23 19:48 | MiniMed 780G | Shorten the page and reconcile technical claims across surfaces. D, G. |
| F08 | Dec 26 15:24 | Tandem t:slim X2 | Clarify control, placement, menus, meal calculations, sleep, power, supplies and software. D, G, H. |
| F09 | Dec 26 15:28 | Comparison | Add outcomes evidence, sensor lifespan and Tandem targets. D, G. |
| F10 | Dec 26 18:07 | Tandem Mobi | Distinguish phone, button and pump behavior. Show practical costs, wear choices and alerts. D, G, H. |
| F11 | Dec 26 21:33 | Omnipod 5 | Distinguish Pod, sensor and controller responsibilities, adaptation and limited operation. D, G, H. |
| F12 | Dec 27 08:03 | Home | Let visitors find, watch and try each model before choosing. B, H. |
| F13 | Dec 27 08:04 | Comparison | Make data management and sharing part of device choice. G. |
| M1 | Follow-up | Access and results | Public education, individual patient access, separate staff access, four explained options and deeper staff content. B–G. |
| M2 | Follow-up | Staff | Teach algorithms, setup, influential settings, modes, fallback and practical interventions. D, G. |

## Questionnaire

F01–03 and M1 · E–F. Keep the requested order as the initial design. The patient sees the applicable questions only. The last column proposes a use for each answer to validate with the clinical team. No weights or eligibility thresholds have been approved.

| # | Decision to understand | Proposed answer design | Use and edge case |
|---|---|---|---|
| 1 | How often might supplies need attention? | Average daily insulin including basal and boluses, up to and including 65 units or above 65. Offer unsure. | Assess capacity with verified clinical inputs. Test the exact boundary, unknown and a disagreement with the recorded amount. A band is never an exact dose. |
| 2 | Can the person operate the relevant interface? | Hebrew essential or comfortable with basic English. | Check language separately on pump, controller and app for the chosen control method. Flag unverified language availability. |
| 3 | How important is an extended bolus? | Essential or flexible, with a plain-language explanation. | Compare availability in the relevant mode and version. Distinguish extended delivery from a delayed start. |
| 4 | Which controls would they accept? | Multiple choices among smartphone app, separate controller and pump controls. Any method is exclusive. | Evaluate the full set of acceptable methods. Avoid penalizing a device when one accepted route works. |
| 5 | Which phone is available? | iPhone, Android or no smartphone. | Separate required from optional phone functions. Ask staff to verify exact compatibility when needed. Test phone-only preference with no compatible phone. |
| 6 | Is detachment or tubeless wear preferable? | Detachable tubing, strongly prefer tubeless or indifferent. | Explain shower, contact sport and discreet removal trade-offs. Check that size and tubing are scored independently. |
| 7 | How important are size and discretion? | Essential, important but secondary or low priority. | Compare the worn setup, including accessories. Confirm what counts as discreet with patient testing. |
| 8 | Is pregnancy being considered in the coming years? | Yes, no, uncertain, skip or not applicable. | Invite relevant respondents to opt in privately. Keep planning separate from confirmed pregnancy, coverage and labeled use. Route uncertainty to discussion. |
| 9 | Do insulin needs vary with the menstrual cycle? | Significant, some, none, skip or not applicable. | Ask independently of pregnancy plans. Treat as a conversation prompt unless an approved rule supports a specific effect. |
| 10 | How much intervention does the person want? | Prefer greater automation or greater ability to intervene. Allow uncertainty. | Compare specific daily tasks, control options and corrections. Avoid labeling one approach universally better. |
| 11 | How important is remaining connected in water? | Essential with frequent swimming, nice to have or low priority. | Distinguish the practical activity from a technical rating. Include the sensor and accessories. |
| 12 | Which sensor is used now? | Dexcom G7, Libre, Simplera Sync, none, other or unsure. Clarify exact variant when needed. | Compare model-level support. A brand match alone cannot establish compatibility. |
| 13 | How important is keeping it? | Open to a similar alternative, important to retain or no current sensor. | If none, mark not applicable and skip. Remove any obsolete answer after going back. Never penalize someone for having no current sensor. |

**Acceptance.** The server validates every branch, including optional sensitive topics. A patient can skip either sensitive item without explanation or a scoring penalty. Avoid inferring applicability from names. Keep the existing optional consultation topics separate from the 13. Check the answer summary, printed result, staff rule explanation and saved draft against the same wording and version.

## Lesson and home

F04, F12 and M1 · B, H.

- Give the individual pump directory equal prominence with learning and comparison. Reveal all four guides without account creation. Test from the mobile menu and the home hero. Distinguish patient login from general access.
- Remove the long production subtitle below the lesson heading. Keep required attribution in the title and audio metadata. Review any additional credit obligations before changing visible placement.
- Rework sleep around the desire for less interrupted nights without promising uninterrupted sleep or omitting essential alert information. Replace the combined sports and intimacy heading with special situations. Use Omnipod 5 to explain disposable wear and why removal matters. Check replacement timing against the local guide.
- Make the urgency of interrupted delivery and the role of a backup plan easy to understand. Have a clinician approve time language. Review text, narration and visual cues together.
- Expand the pump videos enough that someone watching alone understands daily use, limitations and user actions. Test comprehension before extending duration further. Offer the corresponding simulator from every guide.

## Comparison

F05, F09 and F13 · D, G. Keep the existing size, reservoir, age and operation rows. Add or revise the following. Apply verified changes to each related guide, scene, staff view and rule.

| Topic | What the visitor needs to know | What the team must check |
|---|---|---|
| Tubing and supplies | Can I disconnect, what gets replaced and how often? | Separate set, reservoir, Pod, sensor and adhesive. Check insulin type, set variant, maximum permitted duration and usual clinic routine. |
| Automation and targets | What is adjusted automatically and what still requires me? | Identify shared algorithm families and version differences, fixed versus selectable targets and target ranges by mode. Distinguish basal adjustment, suggested correction and automatic correction. |
| Modes | What changes during sleep, activity or a temporary target? | Dedicated row and expandable mode comparison. Move repeated mode lists out of the automation summary. Include availability and relevant exceptions. |
| Extended bolus | Can delivery be spread over time or stopped early? | Verify mode, software, duration limits and cancellation. Keep terminology consistent with the questionnaire. |
| Water | What happens in a shower, pool or sea? | Present depth, duration and conditions separately from practical guidance. Verify sensor limits, signal interruption, disconnect, pause and resumption. Preserve the useful detail of the existing Pod row. |
| Power | What routine will I need? | Check proposed brief daily charging during a shower against device-specific use and safety guidance. Distinguish routine, full-charge estimate, replaceable battery and disposable power. |
| Pregnancy | Which indication and conditions apply locally? | Use concise status plus relevant standard, population, mode, compatible sensor and conditions. Distinguish unknown, unstudied, restricted and approved. Keep payer rules separate. |
| Sensors | Can I keep mine and how often will I change it? | Exact supported model, wear interval, required phone or receiver, and any version or availability exceptions. |
| Data management | How can I or the clinic see and share information? | Check local platform names, automatic versus manual upload, app or computer requirements, remote viewing, caregiver access and clinic reports. Distinguish viewing from control. Include detailed report workflow for staff. |
| Real-world time in range (TIR) | What outcomes have actually been observed? | For each study record definition, cohort, age, baseline, sample size, device and software, duration, sensor wear, design, uncertainty, funding and source. Prefer comparable head-to-head evidence. |

**TIR publication rule.** Have a clinical reviewer assess comparability. If cohorts or definitions differ, offer separately contextualized study summaries, with methods available to staff. Withhold a pooled chart or numerical device ordering when a comparison would mislead. State when data are insufficient. Exclude observational TIR figures from personal scoring.

## Pump guide worklists

F05–11 · D, G, H. Apply the shared items once across all applicable models. Each list below refers to planned edits or evidence checks. Resolve the clinical questions in the next section before writing definitive instructions.

### Across the guides

- Lead with who might like the device and the compromises they would live with. Reduce repetitions and remove generic appointment questions and standalone intimacy sections. Preserve relevant information about disconnection and individual concerns in appropriate contexts.
- Replace ambiguous references to a dose with the appropriate insulin dose, meal insulin, basal delivery or correction. Name what the person enters and what the device measures, calculates, suggests, delivers or requires them to confirm. Distinguish time-window reminders from meal detection.
- Shorten repeated supplier, payer and manufacturer introductions. Retain accessible citations, applicable conditions, uncertainty and safety warnings. Move technical details into expandable explanations or the staff library according to whom they affect.
- Review equipment duration, rotation of sites, interruption and resumption, emergency supplies, unexplained high glucose, insulin condition and replacement support across all relevant pages. Do not promise a loaner, replacement, free accessory or coverage without checking the actual local terms.

### MiniMed 780G

F06–07 and the cross-device water request in F08.

- **Suitability.** Describe the desired level of intervention, remaining meal tasks and battery routine. Avoid implying there is no work beyond meals.
- **Wearing and water.** Review the request to delete the height warning against the exact instructions. Simplify source introductions. Confirm the sequence for disconnecting, pausing and resuming, including water and exercise.
- **Meals.** Check the role of trend, sensor value, entered carbohydrates and active insulin. Explain reminder windows and suitability for regular schedules. Remove the generic extended-bolus referral while keeping any actual limitation clear.
- **Automation.** Distinguish basal changes, automatic correction frequency and safe basal behavior. Confirm timers, conditions and recovery. Carry verified wording into the specifications and video.
- **Supplies and backup.** Reconcile standard and extended sets, reservoir changes, sensor warmup and battery replacement timing. Review requested removal of battery caveats. Have the clinic resolve the proposed change from checking equipment to replacing it and clarify supplier replacement conditions.
- **Pregnancy.** State the applicable indication and standard succinctly with any necessary qualifications.

### Tandem t:slim X2 and Mobi

F05, F08–10. Review shared behavior in `tandem-shared.ts` first. Apply it to both devices only after checking model, software and local availability.

- **Meals.** Separate bolus calculator inputs from algorithm forecasts. Compare quick-button increments with a calculated bolus. Establish when a recommendation about button use is warranted. Explain timed reminders and what meal input is needed in each mode.
- **Automation.** Confirm target ranges, basal adjustment, automatic corrections, sleep behavior, activity and loss of sensor data. Explain which programmed profile takes over, when and how normal operation resumes. Check nighttime alarm guidance.
- **Water and power.** Confirm pause and restart steps, device-specific water limits and charging routines. Review the requested daily charging example and show separately how long typical use can last.
- **Practical safety.** Review ready access to sugar, backup equipment, unexpected highs, support and travel. Use concise pregnancy labels with supported conditions.

#### t:slim X2 specifics

- Replace repeated Android suitability copy with the degree of user control. Verify available menu languages, supported phone operations and update limitations.
- Check same-side sensor placement, pump orientation, Bluetooth communication, vents and case restrictions. Evaluate the requested removal of the vent warning against the current guide.
- Verify extended-bolus duration, shorter selections, cancellation and version differences. Check temporary basal availability, range and units. Explain software upgrades, eligibility and any dependency on supplier support.
- Review condensed set and cartridge changes, site rotation, insulin-specific limits and how much filling detail belongs in training. Revise the change and power chapters alongside the main text. Verify pregnancy indication, target and sensor conditions before simplifying.

#### Mobi specifics

- Compare long and short tubing and an adhesive pouch, including extra cost, actual wear range, replacement and charging implications. Review height and magnet precautions separately.
- Explain what requires the phone, what the button can do without it and how preset increments work. Resolve the conflict between a proposed blanket no-phone restriction and the button example. Distinguish caregiver access, remote control and local control.
- Walk through a broken phone connection during an equipment change. Identify what stops, what the display indicates and how recovery is confirmed. Check the proposed removal of adhesive reuse and travel-loaner statements.
- Explain device-specific water resistance and green, yellow and red indicators with text and icons. Test that users can identify an alert without seeing its color.

### Omnipod 5

F11.

- **Fit and placement.** Replace the automatic insertion selling point with the implications of removing a disposable Pod. Check line of sight between sensor and Pod. Remove or substantiate the free demo offer. Use Pod consistently for the replaceable unit.
- **Meals and corrections.** Name the entered carbohydrate amount. Check glucose trend and active insulin effects, including any limits to suggested bolus increases or decreases. Make clear who initiates a correction and who confirms it. Remove the generic extended-bolus referral.
- **Adaptation.** Verify prediction horizon, basal update cadence, targets, increments, time segments, use of daily insulin, first Pod behavior and subsequent adaptation. Have the clinical lead review any suggested behavioral message around meal or correction boluses.
- **Missing data and water.** Replace vague low-rate language with the verified limited-state behavior in both places. Explain the practical consequence simply and retain the exact calculation and exit conditions for staff. Check Dexcom G7 water limits separately.
- **Apps and family.** Confirm the Dexcom G7 and Libre 2 Plus pathways, compatible phone, app and controller requirements. Clarify remote monitoring versus insulin delivery. Remove unnecessary caregiver examples.
- **Travel and pregnancy.** Resolve airport screening conflicts before editing the advice. State the verified scope of any pregnancy restriction and whether it applies to automation or the entire device.

## Clinical review queue

The [Israeli manual review](israel-manual-verification.md) records the disposition of R1–R11 for IL-2026-12-28.3, with sources, device-specific limits and open human checks. Preserve these original questions as the audit trail.

Prioritize questions that could change a person's treatment expectations or remove an existing precaution. These are **hypotheses from the feedback**, including the proposed numbers. A reviewer should answer each for the local version, cite the exact source, record exceptions and mark unsupported requests explicitly. Do not use this list as a source of device facts.

| ID | Question for review | Surfaces held until resolved |
|---|---|---|
| R1 | Can a universal three-day interval be justified for each set, cartridge, insulin and Pod, including shorter limits and longer-wear alternatives? What is the difference between a typical routine and a maximum? | Supply rows, reservoir matching, lesson, guides, recordings and practice |
| R2 | What are the pregnancy indications, relevant standards, target conditions, sensor requirements and distinctions between planning and current pregnancy? What does the suggested Tandem target of 120 refer to and in which units? | Suitability, comparison, pregnancy rules and clinical guidance |
| R3 | Which placement, height, vent, travel, battery, overnight alarm, water and disconnection warnings must stay? How should emergency supplies, uninterrupted delivery and unexplained highs be described? | Safety paragraphs, lesson, animations, simulation and troubleshooting |
| R4 | Which event starts each sensor-loss timer? Check the suggested 20 minutes on Tandem and Omnipod, four-hour MiniMed fallback and lower-of-two-rates description for the Pod. What restores automation or requires manual action? | Fallback timelines, water and sleep explanations, device alerts and training |
| R5 | Which historic data, look-back periods, forecasts and limits actually apply? Investigate the MiniMed basal maximum, the claim that Tandem only looks forward, the proposed fourfold basal ceiling on Tandem and Omnipod and first-Pod initialization. | Algorithm chapter, diagrams and staff cases |
| R6 | In which modes are separate corrections delivered? Check the proposed MiniMed five-minute cadence and Tandem 60% calculation, triggers, timing, lockouts and sleep behavior. Which corrections require opening a calculator or confirmation? | All automation rows, result wording, modes, alerts and narrated examples |
| R7 | How does each system change a meal bolus? Check Safe Meal Bolus applicability and the proposed four-hour forecast, the role of a 30-minute prediction on Tandem and the proposed Omnipod trend adjustment up to 30% or down to zero. | Meal, quick bolus, automation, practice and staff explanations |
| R8 | Which active insulin settings, targets, basal profiles, correction factors and ratios are editable or influential in each mode? What evidence supports claims about the dominant setting, including Tandem correction factor and MiniMed active insulin time? Which initialization formulas and optimization advice are manufacturer-backed? | Staff settings matrix, setup guidance and practical tips |
| R9 | Verify the proposed Tandem eight-hour extended bolus, cancellation, temporary basal range of 0–250% and ambiguous 15–72 duration units. Check the ten-minute daily charge example and Mobi pouch wear estimate of 3–10 days. | Mode and power rows, suitability, accessories, training and narration |
| R10 | For Omnipod, verify the proposed one-hour prediction, five-minute basal adjustment, target range of 110–150 mg/dL in steps of 10, up to eight periods, adaptation between Pods and supported sensors. | Pod chapters, staff technical comparison and sensor rules |
| R11 | Are the real-world TIR cohorts comparable? Are the local data platforms, app capabilities, sensor intervals, accessory costs and support terms current? | Comparison evidence, report guidance and cost or compatibility wording |

### How to close a request

For each item record its source ID, underlying purpose, affected claim IDs, decision (adopt, adapt, retain existing wording, defer or decline), reason, reviewer, evidence and verification result. If one comment contains several decisions, record them separately. For example, shortening a replacement paragraph can proceed as an editorial task while R1 remains unresolved. The released text must retain any applicable limits.
