# Clinical review of the Hebrew staff centre

**28 December 2026 · IL-2026-12-28.2 · Hold for local clinical sign-off**

This is a source review and software test record for the [staff centre](https://insulinpump.vercel.app/staff/knowledge). The review covered 42 lessons and 20 cases on each of four models, including the patient guide excerpts that appear in staff lessons. Use fictional data under supervision. Independent clinical assessment, physical pump testing, Israeli protocol approval and accreditation remain open. The review does not validate patient matching, eligibility, personal prescriptions, insulin delivery or a specific hospital protocol.

## How to use this record

Open a topic with `/staff/knowledge/<model>?topic=<id>`. Use `omnipod-5`, `minimed-780g`, `tandem-tslim` or `tandem-mobi`. The lesson gives the clinical sequence, then a small device task. The task tests one observation or interaction. Ask for the missing physical demonstration and clinical reasoning in the tables below. An observer should stop the exercise for any unsafe decision even if the software shows completion.

## Device evidence and limits

| System | Source checked | Application and open checks |
| --- | --- | --- |
| t:slim X2 | [Israel library](https://www.tandemdiabetes.com/en-IL/support/resources/documents) · [7.10.4 AW-1020200](https://assets.ctfassets.net/k5s5iz8jouwn/6M7CvTt21i4jwBWiYUGp4o/9b61efa797919b217f9cb0c36fd9a4c6/user-guide-tslimx2-control-iq-7-10-4-mgdL-en-aw1020200.pdf) · PDF pp. 26–35, 120, 331 and Control-IQ+ chapter | Confirm software, insulin-specific change intervals, pregnancy-compatible sensor, caregiver PIN and Quick Bolus, alarm and tubing disconnection. Verify phone functions on the supplied app. |
| Tandem Mobi | [Israel 7.9 AW-1016151](https://assets.ctfassets.net/k5s5iz8jouwn/7i9cfRrf3ahGWrmZVHOMU2/14479c295a484c6e2be505078df8d14a/user-guide-tandem-mobi-control-iq-7-9-mgdl-en-il-aw1016151.pdf) · PDF pp. 28–35, 118, 143, 148, 189, 282–293 | Check disconnected cancellation, partial delivery, stopped pump, load completion, lights, phone compatibility and exercise stop. The pregnancy indication in the X2 document cannot be transferred to Mobi. |
| MiniMed 780G | [Australian M078921C001_2](https://www.medtronic-diabetes.com.au/sites/default/files/MiniMed-780G-System-User-Guide.pdf) pp. 37–39, 95, 122, 185–207, 257, 342 · [international Simplera Sync mg/dL M018856C023_2](https://resources.cloud.medtronic-diabetes.com/sites/prd/files/documents/2026-02/ifu_mm780g_sy_mg_m018856c023doc1_b_final_web.pdf) · [Israel product information](https://www.medtronic-diabetes.com/he-IL/insulin-pump-therapy/minimed-780g-system) | Replaced the US Guardian 4 reference. Australian units are mmol/L. The site teaches mg/dL. Obtain the exact local manual for the sensor, firmware, alerts, eligibility and pregnancy before release. A demonstration cue after 5 minutes of missing readings and an example exit at 4 hours represent one scenario. A real countdown depends on the pump state. |
| Omnipod 5 | [Israel library](https://www.omnipod.com/en-il/current-podders/resources/paperless) · [Hebrew technical guide](https://www.omnipod.com/sites/default/files/omnipod-5_technical-user-guide_il-hebrew.pdf) chapters 18, 22–24 · [Insulet warnings and Limited mode](https://www.omnipod.com/sites/default/files/Omnipod-5_User-guide.pdf#page=389) | Israel indexing and selected pages were available. Direct retrieval of the entire Hebrew PDF failed. Verify the revision, target steps, sensor pairing, calculator during Activity, alarm wording and controller behavior on the issued Israeli configuration. Displaced the Qatar reference. Foreign safety notices require local lot and territory confirmation. |

Use manufacturer warnings and local labeling before interpreting general education pages. For example, an hourly maximum alone cannot predict a Tandem correction. The Israeli guides specify the forecast, rate state, lockouts, extended delivery exception and upper bound. Removed the blanket US percentage and starting formulas. International literature on injected insulin and pump accounting must be reconciled with the device instructions. The course does not teach entering fictitious boluses or resuming automation after a fixed interval.

## Clinical sources

- ADA Standards of Care 2027 on [behavioral support](https://doi.org/10.2337/dc27-S005), [hypoglycemia, CGM and crises](https://doi.org/10.2337/dc27-S006), [technology](https://doi.org/10.2337/dc27-S007), [older adults](https://doi.org/10.2337/dc27-S013), [children](https://doi.org/10.2337/dc27-S014), [pregnancy](https://doi.org/10.2337/dc27-S015) and [hospital care](https://doi.org/10.2337/dc27-S016).
- [EASD/ISPAD exercise statement](https://link.springer.com/article/10.1007/s00125-024-06308-z), [AID consensus](https://academic.oup.com/edrv/article/44/2/254/6692818), [ADCES delivery failure pathway](https://www.adces.org/education/danatech/insulin-pumps/troubleshooting-pumps/troubleshooting-unexplained-hyperglycemia), [Endocrine Society recommendation 3.1](https://www.endocrine.org/clinical-practice-guidelines/inpatient-hyperglycemia-guideline-resources) and [MDA emergency contact](https://www.mdais.org/101).
- [Dexcom medication interference](https://www.dexcom.com/en-us/interference) and [Abbott Libre 2 Plus interference](https://www.freestyle.abbott/en-eg/support/what-substances-could-interfere-with-the-results-generated-by-the-freestyle-libre-2-plus-system-1.html). Confirm each warning in the insert supplied with the sensor.

## Lesson audit and observed skills

| Lesson ID | Clinical issue and what the observer must hear or see | Evidence |
| --- | --- | --- |
| intro | Read the timestamp, trend, mode and delivery state. Ask who responds without remote access. | ADA 7 |
| fit | Distinguish eligibility, sensor compatibility, minimum dose or weight, coverage and personal preference. | ADA 7, device warnings |
| wear | Observe tubing, secure wear, accessible controls, site rotation and skin inspection. | Device guides |
| family | Identify the authorized adult and backup at school. Demonstrate the device safeguards and local response when sharing fails. | ADA 14, device guides |
| backup | Locate written basal continuity, injection supplies, meter, ketones, glucagon, emergency contacts and restart instructions offline. | ADA 6–7, ADCES |
| meal | Distinguish entered food, suggested amount, confirmation, cancellation, partial delivery and what was eaten. Verify the glucose source in manual mode. | AID consensus, device guides |
| extended | Identify the operating mode, supported duration, immediate portion and remaining portion after interruption. | Device guides |
| change | Demonstrate on training supplies. Disconnect before tubing fill, distinguish cannula fill, remove the previous Pod, inspect the site and schedule a blood glucose check. | Device guides, ADCES |
| activity | Compare planned and unexpected exercise, intensity, prior insulin, glucose direction, prevention supplies, ketones and delayed lows. | EASD/ISPAD |
| sleep | Verify the actual mode, schedule, previous activity, alarm responder and possible compression. | ADA 6, device guides |
| water | Review each component separately. Plan interruption and check delivery and signal after reconnecting. | Device guides |
| power | Identify the affected component. Act promptly without relying on estimated remaining runtime. | Device guides |
| travel | Obtain component-specific imaging clearance, an interruption plan and documented clock and storage arrangements. | ADA 16, device guides |
| learn | Separate first-use history, sensor warmup and prediction. Never generate training delivery history on a therapeutic pump. | Device guides |
| settings | Trace the active interval, units, profile and mode at the time of the event. | Device guides |
| targets | Explain algorithm range, correction target, threshold and report range separately. | ADA 6, device guides |
| ratio | Compare similar meals and actual timing, insulin and activity before attributing a pattern to the ratio. | AID consensus |
| factor | Identify where the factor is used and what the units mean. Distinguish manual and automated calculations. | Device guides |
| duration | Distinguish configured duration from residual drug action and identify unrecorded injections. | AID consensus, device guides |
| correction | Check previous starts, cancellations, active insulin, Sleep and temporary target before interpreting a missing correction. | Device guides |
| starting | Reconcile prescribed settings, insulin type, units, source period and dual verification before use. | ADA 7, device guides |
| adapt | Define one hypothesis, an authorized change, monitoring, stop criteria and review date. | ADA 6–7 |
| delivery | Assess emergency symptoms first, check ketones and blood glucose, use the prescribed backup route for suspected failure and arrange repeat checks. | ADA 6, ADCES |
| low | Assess swallowing and severity, choose oral glucose or emergency help and glucagon as appropriate, reassess and review recurrence. | ADA 6, 14 |
| occlusion | Identify the alarm, site, line, delivered fraction and restart. Disconnect before clearing Tandem occlusions. | Device guides, ADCES |
| lost | Locate the last reading at the pump or Pod independently of the phone and cloud. Demonstrate meter access. | ADA 7, device guides |
| recovery | Check new sensor data, delivery and actual mode separately. Demonstrate the SmartGuard Checklist after a prolonged exit. | Device guides |
| phone | Recognize stale data, missing controls and failed cancellation. Demonstrate the alternate plan. | Device guides |
| duplicate | Obtain urgent review and supervision for possible excess insulin even at normal glucose. Check every caregiver and route. | ADA 6, AID consensus |
| mismatch | Verify with a meter without delaying emergency care. Check pressure, timing, drugs and sensor-specific interference. | ADA 7, sensor inserts |
| restart | Reconcile injections and pump history. Obtain an individualized return plan for both basal delivery and automation. | AID consensus, device guides |
| sick | Recognize DKA without marked hyperglycemia, especially in pregnancy or with SGLT2 therapy. Maintain basal coverage and escalate promptly. | ADA 6, 15 |
| pregnancy | Check the actual indication and sensor, intrapartum responsibility and immediate postpartum reassessment including lactation. | ADA 15, device guides |
| hospital | Reassess self-management daily and at any change. Use the hospital protocol, confirmatory point-of-care testing and a managed alternative if needed. | ADA 7, 16, Endocrine Society |
| support | Treat new confusion as urgent. Observe independent operation, communication needs and backup caregiver competence. | ADA 5, 13 |
| distress | Rule out immediate danger, speak privately without blame, assess insulin restriction and engage qualified support. | ADA 5, 14 |
| supplies | Confirm exact products, concentration, expiry, available quantity and urgent access if continuity is threatened. | ADA 6, device guides |
| handoff | Obtain read-back of current status, glucose and ketone units, external injections, next check and named owner. | ADA 14, 16 |
| platform | Check consent, account, date, time zone and last upload against the device log. | ADA 7, platform instructions |
| agp | Review data coverage, low exposure and individual days. Identify the appropriate pregnancy range and explain GMI limitations. | ADA 6, 15 |
| review | Agree on one measurable concern, pending uncertainties, escalation route and follow-up owner. | ADA 5–7 |
| evidence | Use the [published results table, p. 6](https://pmc.ncbi.nlm.nih.gov/articles/PMC13074138/pdf/#page=6). The 780G lower confidence limit is 18.3 in that table. Compare baseline, sensors and design before interpreting group changes. | Khan et al., 2026 |

## Cases and expected reasoning

The eight safety exercises require a correct immediate decision before the on-screen task opens. After an incorrect choice the learner sees the safer response and rationale. Preserve the first attempt separately. Technical success cannot override an unsafe first decision.

| Case ID | What the observer should verify |
| --- | --- |
| safety-low | Emergency call, no oral intake, glucagon per training. Review the low trace only after emergency action. |
| safety-sick | Pregnancy, vomiting and deep breathing warrant emergency evaluation even at the displayed 165 mg/dL. |
| safety-delivery | Rising readings, wet site and ketones warrant immediate backup action despite no occlusion alarm and displayed delivery. |
| safety-duplicate | Arrange urgent monitoring and supervision. A second report and a single recorded meal do not establish the total dose. |
| safety-mismatch | Symptoms with a flat in-range trace require independent verification and timely care. |
| safety-restart | Obtain the long-acting product, amount, time and return orders. A replacement pump has incomplete history. |
| safety-hospital | The responsible team takes over after sedation and ensures continuity under institutional orders. |
| safety-distress | Assess safety privately, arrange specialist help and follow up. Avoid inferring intent from a log. |
| case-1 | At 02:10 inspect the mode and previous bolus. Distinguish basal adjustment from a separate correction. |
| case-2 | Compare the device gap with the shared graph. The example retains the 16:00 reading and recovers at 16:35. |
| case-3 | Reconcile the calculator components and actual delivery for each meal. Simulation ends at review. |
| case-4 | Identify which insulin contributes to each model's active insulin estimate. |
| case-5 | Identify the canceled review. Verify actual food and dosing before interpreting the rise. |
| case-6 | Compare three nights against the setting actually active, prior exercise and possible artifacts. One simulated night illustrates the inspection. |
| case-7 | Compare start, intensity, timer, active insulin and later lows across activities. |
| case-8 | A user correction without a carbohydrate record leaves the meal history unresolved. |
| case-9 | Find the earliest warning despite later alerts. Distinguish limited operation, profile fallback and true exit. |
| case-10 | Demonstrate one task on the new interface and identify which history transfers. |
| case-11 | Verify the active profile, time segment and order before changing anything. |
| case-12 | Compare a dated local event against the most recent upload. Missing cloud data cannot establish interrupted insulin. |

## Verification and release

The production build passed 107 automated tests. Edge completed 62 guided and 62 independent paths per model, 496 runs in total. A stale carbohydrate field in the Mobi duplicate-dose case blocked progression during testing. The corrected scenario starts with an empty entry field and preserves the earlier event in history.

Run `npm run check`, `npm run e2e` and `npx tsx scripts/e2e-staff.ts` on the production build with Edge. The last command exercises rendered controls in guided and independent modes, traverses the case decisions and checks that the safety branch stays closed until the correct answer. It replays DOM events. The pilot suite samples physical clicks and mobile interaction. Neither exercise measures human proficiency, alarm response times or physiological outcomes.

Before lifting the hold, record the device, firmware, sensor, supplies, label revision and local safety notices for each configuration. Have the diabetes consultant, diabetes nurse educator, pharmacy and relevant inpatient, pediatric and obstetric leads sign their sections. Collect observed performance on training devices and previously unseen scenarios, including the critical failures in the [education review](staff-education-review.md). Reopen the affected rows after any software, protocol, sensor or labeling change.
