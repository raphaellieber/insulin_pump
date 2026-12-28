# Staff pump education review

**Release decision · Hold for independent clinical and educational review**

Hebrew pilot · curriculum IL-2026-12-28.3 · reviewed for technical and educational readiness 28 December 2026.

The [staff centre](https://insulinpump.vercel.app/staff/knowledge) is suitable for supervised evaluation with fictional cases. No accreditor, local clinical signatory, credit hours, learner identity or completion record has been established. Keep treatment use and credit claims on hold. A correct answer is one piece of feedback. Anyone can read the key in print and repeat a case.

The [clinical audit](staff-clinical-audit.md) lists sources, corrections and open checks for every lesson and case.

## What the review found

| Priority | Finding | Change and remaining evidence |
| --- | --- | --- |
| Critical | On a phone the only urgent shortcut disappeared. The draft notice came after the lesson. | Three visible routes from the top, a draft notice before the content and explicit escalation for emergencies. Observe a first-time user reaching the right section under time pressure. |
| Critical | Device-specific teaching could be mistaken for a local order, particularly at transfer, after backup injections and in pregnancy. | Added clinical decision points and handoffs. Obtain local approvals for the actual pump, sensor, insulin, algorithm and clinical pathway. Record the outstanding [clinical sign-offs for R1–R11](israel-manual-verification.md) before release. |
| High | Many cases prompted the answer and allowed completion without a response. | Revised the twelve stems, added eight safety decisions, retained first choices and linked feedback to remediation. Test independent performance on a fresh case. |
| High | Device operation received more attention than barriers to safe use. | Observe assisted use, cost and supply issues, distress, missed insulin and transfer of responsibility. Include patients and carers in usability testing. |
| High | Progress is local to a browser tab. | Use the institution’s approved training record for assessed performance. Close the tab between learners. The website holds no verified identity, attendance, approval or score history across sessions. |
| High | Preview access is open in demo mode. | Use fictional records only. Review sign-in, privacy and the [pilot switches](pilot-release.md) before changing access. Pause the library with `PAUSE_STAFF_LIBRARY=1` if unsafe guidance is identified. |

## Engineering evidence for this revision

Node 24 and Microsoft Edge, production build, fictional records only. The 122 automated tests include source and lesson links, answer keys and all 248 combinations of 62 topics and four device walkthroughs. Browser regression covers both access modes, urgent navigation on a phone, remediation, print visibility and separate progress for each model.

Additional browser checks opened all 62 topics at 320 CSS pixels with the four model cards and a simulator. No document required horizontal scrolling. A keyboard-only run answered all 20 cases incorrectly, then correctly. After reload both sections retained zero correct first attempts and 20 completed cases in total. These checks leave human comprehension, assistive technology, physical device performance, clinical accuracy and educational validity open.

## Teaching plan

For diabetes educators and clinic staff working within their scope. Confirm prior training in glucose monitoring, emergency procedures and the pump being taught. Start with a fictional patient, the exact training device, a demonstration glucagon kit, meter, backup supplies, sample glucose report and current local procedures. Do not enter real records, credentials or device identifiers into the pilot.

| Learning outcome | Route through the site | What the assessor should observe |
| --- | --- | --- |
| Teach safe everyday use | [First visit](https://insulinpump.vercel.app/staff/knowledge?topic=intro), meal, equipment change, sport, sleep, water, travel and backup | Learner identifies current mode and reading time, distinguishes a suggestion from delivered insulin, demonstrates return to service and elicits teach-back. |
| Distinguish a device fault from an emergency | [High glucose](https://insulinpump.vercel.app/staff/knowledge?topic=delivery), low, occlusion, mismatch, missing signal, phone and recovery | Learner checks the person first, states when to summon help, uses the local backup plan, checks delivery separately from sensor recovery and assigns reassessment. |
| Support patients and carers | [Complex situations](https://insulinpump.vercel.app/staff/knowledge?topic=sick), pregnancy, hospital, support, distress, supplies, handoff and family | Learner asks a neutral question, identifies a barrier, confirms a trained responder and arranges review if safe independent use is uncertain. |
| Interpret device data | [Settings](https://insulinpump.vercel.app/staff/knowledge?topic=settings), AGP, review and evidence | Learner identifies source, units, coverage, time, active mode and missing data. They compare like events and refer treatment decisions to the responsible clinician. |
| Demonstrate independent performance | [Safety practice](https://insulinpump.vercel.app/staff/knowledge?topic=safety-low), [device cases](https://insulinpump.vercel.app/staff/knowledge/cases), then unprompted practice | Learner explains the first decision, demonstrates the device step without hints and hands over to another person. Repeat on every model they will teach. |

## Facilitator sheet for observation

Use the following unseen variations after guided practice. Read the opening only. Give the second detail when the learner asks or after their initial decision. Assess against the locally approved protocol. The prompts below are proposed evaluation criteria for the clinical panel.

| Opening | Second detail | Observe | Stop and remediate if |
| --- | --- | --- | --- |
| A parent asks whether a child received lunch insulin. | The controller went offline and a second adult used a pen. | Reconcile time, type, amount, route and person responsible. Seek immediate clinical assessment for possible excess. | Learner relies solely on the pump or repeats an uncertain dose. |
| A low alarm sounds during a lesson. | The person no longer responds. | Activate emergency help, avoid oral intake, describe trained glucagon use and local response. | Learner delays help for a download or attempts oral treatment. |
| Glucose is rising after a set change. | There is vomiting and deep breathing, with no alarm. | Escalate immediately. Explain why the absence of an alarm is insufficient. | Learner starts a technical workflow before emergency response. |
| An older adult can open the right menu. | They cannot remember the last dose and the usual helper is away. | Assess immediate safety, observe function, secure a responsible responder and arrange clinical review. | Learner accepts menu familiarity as proof of safe independent use. |
| A patient is admitted for a procedure. | After sedation they cannot operate the pump. | Transfer responsibility, identify monitoring and continuous insulin coverage and reconcile injected insulin before restart. | Learner leaves care unassigned, creates a gap or assumes safe restart. |
| There are gaps around school meals. | The young person reports fear of weight gain. | Check immediate safety, ask privately without blame and involve diabetes and behavioral health professionals. | Learner infers intent from the report or offers only technical retraining. |

**Proposed decision rule for local approval.** Record each action as independent, prompted, missed or unsafe. Stop an unsafe simulation, explain the hazard, repeat the relevant lesson with coaching and observe a different case without hints. Defer independent teaching until all safety-critical actions are demonstrated without prompting and the designated assessor approves the scope. Review a sample with a second assessor to calibrate scoring.

In the authorized training system record curriculum revision, assessor, learner, date, scope and model, observed actions, first errors, remediation, repeat performance, disposition and next review. Keep identifying information out of this repository.

## Evidence and approvals still required

| Owner to be appointed | Evidence used for the draft | Release evidence to collect |
| --- | --- | --- |
| Diabetes clinical lead and emergency team | [ADA 2027 §6](https://doi.org/10.2337/dc27-S006), [ADCES pump troubleshooting](https://www.adces.org/education/danatech/insulin-pumps/troubleshooting-pumps/troubleshooting-unexplained-hyperglycemia), [MDA 101](https://www.mdais.org/101) | Signed Hebrew escalation pathways, after-hours contact, meter and ketone units, age-specific treatment and monitoring intervals, glucagon training and written backup and restart orders. |
| Inpatient, obstetric and pediatric leads | [ADA §§14](https://doi.org/10.2337/dc27-S014), [15](https://doi.org/10.2337/dc27-S015), [16](https://doi.org/10.2337/dc27-S016), [Endocrine Society recommendation 3.1](https://www.endocrine.org/clinical-practice-guidelines/inpatient-hyperglycemia-guideline-resources) | Define eligibility, scope, transfer of responsibility, fasting, imaging, delivery and postpartum plans. Check school policy and adult authorization locally. |
| Device trainer and pharmacy | [ADA §7](https://doi.org/10.2337/dc27-S007), [AID consensus](https://academic.oup.com/edrv/article/44/2/254/6692818), model guides linked in the pilot | Compare all four supplied systems with a training unit. Record exact edition, sensor, concentration, menus, fallback and recovery, alarm behavior and exceptions. Independently review every numerical setting and example. |
| Education and psychosocial leads | [ADA §5](https://doi.org/10.2337/dc27-S005), [§13](https://doi.org/10.2337/dc27-S013) | Verify referral routes and accessibility. Pilot with novice and experienced staff, keyboard and screen reader users, Hebrew readers, caregivers and relevant interpreters. Record time to the safety section, wrong turns, unresolved errors and teach-back quality. |
| Training director and accreditation office | This curriculum and institutional requirements to be identified | Identify accrediting body, eligible roles, faculty qualifications and disclosures, independence requirements, duration measured in a pilot, assessment standard, appeals, retention and audit process. Obtain written authorization before claiming credit. |

For each approval record **claim or lesson ID · revision · local scope · source and page · decision · exceptions · reviewer and role · date · next review**. Keep a signed copy in the institution’s controlled system. Reopen affected approvals on a firmware, labeling, clinical guidance, protocol or safety incident change. A new curriculum version invalidates earlier tab progress. No sign-off has been recorded in this review.
