# Virtual patients in Freestyle

This is an unvalidated educational model of fictional type 1 diabetes. It cannot determine a dose, predict an individual's glucose or test the safety of a device. No clinical records, questionnaire answers, CGM feeds or device connections enter the model. The same model runs locally for staff and patients on all four pump interfaces.

## A reproducible classroom exercise

1. Open a pump in Freestyle. Pause the demonstration clock and save a checkpoint.
2. Enter a fictional meal on the device. At review, select an optional virtual bolus below the device. Canceling leaves both the meal and insulin unapplied. Confirmation records them as distinct events.
3. Advance the clock in stages. The solid line follows the virtual patient. The dashed line follows the same patient with all virtual boluses omitted. It retains background delivery, pauses, meals and walking. Both histories omit missing sensor samples. The comparison shows simulated history only.
4. Restore the checkpoint. Repeat the exercise with the bolus at a different time using the virtual patient panel. Observe the delay and overlap. Suspending delivery in the device stops new background input. Insulin already in the model continues through the compartments.
5. Under the virtual patient, change one characteristic, restart and repeat the same events. Ask which difference appeared first and what cannot be concluded from the curves.

Guided lessons retain their fixed starting conditions. After a meal lesson, the optional comparison slider runs a separate example with adjustable insulin sensitivity. It makes no changes to the learner’s session. The explicit rise, fall and custom chart drills end the physiology run. Restore a checkpoint to return to the saved run. The daily schedule and the meal shortcut introduce fictional food alone. Neither triggers an automatic bolus. Entering a meal in the pump assumes the fictional food is eaten at confirmation. Quick Bolus remains a button rehearsal only.

## Model and assumptions

The implementation in [physiology.ts](../src/lib/physiology.ts) adapts the glucose regulation, gut absorption and subcutaneous insulin equations from [Simulation-Based Evaluation of Treatment Adjustment to Exercise in Type 1 Diabetes](https://pmc.ncbi.nlm.nih.gov/articles/PMC8417413/) (equations 1, 4 and 5, Table 1). The paper's dosing algorithms are excluded. This adaptation has not been validated against that publication's outputs or clinical data.

- Each five-minute sample uses five explicit one-minute Euler steps. Insulin enters a subcutaneous depot in micro-units, passes through a second compartment and plasma, then affects glucose through a delayed action state. Background input is initialized at equilibrium for a fictional resting value of 124 mg/dL. The device's displayed automation, sleep, activity and therapy settings do not drive a manufacturer control algorithm.
- Food enters two sequential compartments in mg. In the continuous limit this gives the meal appearance kernel in equation 4. Mass changes both glucose and insulin distribution volumes. Insulin sensitivity scales the action gain. The three digestion settings change the transit constant. The 27 combinations are teaching examples, with no inference from a real person's weight or total daily insulin.
- The example walk uses a simplified effort signal, extra glucose use and bounded, decaying enhancement of insulin action. A pump activity setting alone does not represent exercise.
- The sensor is a first-order filter with a seven-minute time constant, an illustrative approximation informed by the fasting tracer study [Time Lag of Glucose From Intravascular to Interstitial Compartment in Type 1 Diabetes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4495531/). It does not replicate a sensor brand. Graphs are limited to 40–400 mg/dL. Display clipping does not reset the internal state.
- The initial 24-hour history and staff case starting screens are illustrations. Past events in a chapter are not reconstructed as prior insulin exposure. Each new patient starts with resting insulin compartments. The fixed bolus presets, reference weight, meal sizes, exercise intensity and initial glucose are design choices. They are unrelated to what any individual should use.
- Prolonged interruption, very large meals, repeated boluses and extreme glucose values are outside the useful range of this simplified model. It omits counterregulation, ketones, illness, growth, pregnancy, renal function, variable infusion sites and real-world sensor error. Battery, reservoir and expiry indicators are illustrative. They do not determine the timing of an insulin interruption in this model.

## Verification

Run `npm run check`, `npm run e2e` and `npx tsx scripts/e2e-staff.ts`. Tests exercise direction and delay, cancellation, overlapping events, suspension, recovery, graph gaps, checkpoint replay, day transitions and all 27 profiles. Browser checks confirm the meal review path on each instrument and compare both traces. These are software checks. Clinical use would require independent clinical validation, local device review and governance.

A separate numerical regression evaluates the analytical food and insulin input curves and uses a finer time step for the remaining equations. It compares 1,944 simulated sensor values across all 27 profiles over six hours after a single example meal and bolus at rest. The test tolerance is an implementation check only. It says nothing about agreement with a person’s glucose.
