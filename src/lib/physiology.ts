// Educational T1D sandbox. No patient records, pump settings or dose calculation.
// Adapted from PMC8417413, equations 1, 4 and 5, Table 1. See docs/virtual-patients.md.
export const weights = [55, 70, 90] as const;
export const sensitivities = { low: 0.8, usual: 1, high: 1.2 } as const;
export const digestion = { fast: 20, mixed: 40, slow: 60 } as const;
export type Traits = {
  kg: (typeof weights)[number];
  sensitivity: keyof typeof sensitivities;
  digestion: keyof typeof digestion;
};
export const referencePatient: Traits = { kg: 70, sensitivity: "usual", digestion: "mixed" };
export const pulses = [1, 2] as const;
export type Pulse = (typeof pulses)[number];

const p1 = 0.0041,
  p2 = 0.0155,
  p3 = 6.913e-6,
  k21 = 0.0085,
  ka = 0.011,
  out = ka + 0.0247,
  ke = 0.0357;
const resting = 124;
const basalAction = (p1 * (172 - resting)) / resting;
function constants(traits: Traits) {
  const gain = p3 * sensitivities[traits.sensitivity];
  const insulinVolume = 104 * traits.kg; // mL
  // Initialize the depot at equilibrium, so a pause only stops NEW input.
  const steadyInsulin = 10 + (basalAction * p2) / gain;
  const background = (steadyInsulin * ke * insulinVolume * out) / ka; // micro-units/min, model internal only
  return { gain, insulinVolume, steadyInsulin, background };
}
export function initialBody(traits: Traits, glucose = resting) {
  const { steadyInsulin, background } = constants(traits);
  return {
    glucose,
    sensor: glucose,
    stomach: 0,
    gut: 0,
    walking: 0,
    effort: 0,
    recovery: 0,
    depot: background / k21,
    absorption: background / out,
    insulin: steadyInsulin,
    action: 0,
  };
}
type Body = ReturnType<typeof initialBody>;
export function createPatient(traits: Traits = referencePatient, glucose = resting) {
  return {
    traits,
    body: initialBody(traits, glucose),
    withoutBolus: initialBody(traits, glucose),
    boluses: [] as { minute: number; units: Pulse }[],
    comparison: [] as (number | null)[],
  };
}
export type Patient = ReturnType<typeof createPatient>;
export function eat(patient: Patient, grams: number): Patient {
  if (!Number.isInteger(grams) || grams < 1 || grams > 999) return patient;
  const feed = (b: Body) => ({ ...b, stomach: b.stomach + grams * 1000 });
  return { ...patient, body: feed(patient.body), withoutBolus: feed(patient.withoutBolus) };
}
export function walk(patient: Patient): Patient {
  return { ...patient, body: { ...patient.body, walking: 30 }, withoutBolus: { ...patient.withoutBolus, walking: 30 } };
}
export function bolus(patient: Patient, units: Pulse, minute: number): Patient {
  if (!pulses.includes(units)) return patient;
  return {
    ...patient,
    body: { ...patient.body, depot: patient.body.depot + units * 1e6 },
    boluses: [...patient.boluses.slice(-59), { minute, units }],
  };
}

// Five one-minute mass balances. Both arms share food, walking and interruptions.
// Do not round or clip the hidden states to the sensor's display limits.
function integrate(start: Body, traits: Traits, flow: boolean): Body {
  const { gain, insulinVolume, background, steadyInsulin } = constants(traits);
  const tau = digestion[traits.digestion];
  const b = { ...start };
  for (let m = 0; m < 5; m++) {
    const gastric = b.stomach / tau,
      intestinal = b.gut / tau;
    const transfer = k21 * b.depot,
      absorbed = ka * b.absorption;
    const plasmaChange = absorbed / insulinVolume - ke * b.insulin;
    const actionChange = gain * (b.insulin - steadyInsulin) - p2 * b.action;
    // Simplified fixed walk. The activity button on a pump is not physical exercise.
    const extraUse = 0.000339 * b.effort;
    const extraAction = b.recovery * Math.max(0, basalAction + b.action + (gain * 10) / p2);
    const glucoseChange =
      p1 * (172 - b.glucose) -
      (basalAction + b.action + extraUse + extraAction) * b.glucose +
      (0.8 * intestinal) / (1.6 * traits.kg);
    b.stomach -= gastric;
    b.gut += gastric - intestinal;
    b.depot += (flow ? background : 0) - transfer;
    b.absorption += transfer - out * b.absorption;
    b.insulin += plasmaChange;
    b.action += actionChange;
    b.effort += ((b.walking > 0 ? 16 : 0) - b.effort) / 5;
    b.recovery = Math.min(0.25, b.recovery * (1 - 1 / 600) + 0.000259 * b.effort);
    b.walking = Math.max(0, b.walking - 1);
    b.sensor += (b.glucose - b.sensor) / 7;
    b.glucose = Math.max(0, b.glucose + glucoseChange);
  }
  return b;
}
export function displayGlucose(sensor: number) {
  return Math.round(Math.max(40, Math.min(400, sensor)));
}
export function progressPatient(p: Patient, flow: boolean, missing: boolean): Patient {
  const body = integrate(p.body, p.traits, flow);
  const withoutBolus = integrate(p.withoutBolus, p.traits, flow);
  return {
    ...p,
    body,
    withoutBolus,
    comparison: [...p.comparison.slice(-288), missing ? null : displayGlucose(withoutBolus.sensor)],
  };
}
