import { it, expect } from "vitest";
import { referencePatient, weights, type Traits } from "./physiology";
import { go, meter, setSignal, back, setMode, type Instrument } from "./instrument";
import { advance, withPatient, simulateBolus, hasFlow, value, rampTo, startScene } from "./simulation";
import { openPanel, menuFor } from "./device-menu";
import { PUMPS } from "./pumps";

const base = withPatient(meter("tandem-mobi", true));
function meal(s: Instrument, pulse: 0 | 1 | 2 = 0) {
  return go({ ...go(s, "review"), digits: "36", mealPulse: pulse }, "done");
}
function toggle(s: Instrument) {
  return menuFor(openPanel(s, "suspend")).rows.find((r) => r.key === "toggle")!.run!();
}
it.each(PUMPS)("only confirmed virtual events affect $id and checkpoint replay is deterministic", (p) => {
  const s = withPatient(meter(p.id, true));
  const pending = { ...go(s, "review"), mealPulse: 2 as const, digits: "36" };
  const cancel = back(pending);
  expect(cancel.patient).toEqual(s.patient);
  expect(cancel.mealPulse).toBe(0);
  const a = meal(s, 2);
  expect(a.patient!.boluses).toEqual([{ minute: s.minute, units: 2 }]);
  expect(value(a)).toBe(value(s));
  expect(advance(a).patient!.body.glucose).toBeGreaterThan(advance(a).patient!.body.sensor);
  const after = advance(a, 24);
  expect(after.patient!.comparison.at(-1)).toBe(value(advance(meal(s), 24)));
  expect(value(after)).toBeLessThan(value(advance(meal(s, 1), 24))!);
  expect(advance(advance(a, 6), 18)).toEqual(after);
  expect(s.patient!.boluses).toEqual([]);
  expect(advance(s, 24).patient!.body.glucose).toBeCloseTo(124, 6);
  expect(simulateBolus({ ...s, learning: true }, 2).patient).toBe(s.patient);
});
it("suspension stops new input but retains insulin already present, and resuming changes the trajectory", () => {
  const dosed = simulateBolus(base, 2);
  const paused = toggle(dosed);
  expect(hasFlow(paused)).toBe(false);
  expect(simulateBolus(paused, 1)).toBe(paused);
  expect(value(advance(paused, 24))).toBeLessThan(value(advance(toggle(base), 24))!);
  const resumed = toggle(advance(paused, 24));
  expect(hasFlow(resumed)).toBe(true);
  expect(value(advance(resumed, 36))).toBeLessThan(value(advance(paused, 60))!);
});
it("keeps metabolism and both histories consistent during loss of sensor data", () => {
  const a = meal(base, 1);
  const gap = advance(setSignal(a, "missing"), 18);
  expect(value(gap)).toBeNull();
  const recovered = setSignal(gap, "recovered");
  expect(value(recovered)).toBe(value(advance(a, 18)));
  expect(recovered.patient!.comparison.at(-1)).toBe(value(advance(meal(base), 18)));
  expect(recovered.patient!.comparison.at(-2)).toBeNull();
  expect(recovered.readings.at(-2)).toBeNull();
});
it("separates mass, insulin sensitivity and digestion effects", () => {
  const model = (t: Partial<Traits>) => withPatient(meter(base.id, true), { ...referencePatient, ...t });
  const read = (t: Partial<Traits>, n: number) => value(advance(meal(model(t)), n))!;
  expect(read({ kg: 55 }, 12)).toBeGreaterThan(read({ kg: 90 }, 12));
  expect(read({ digestion: "fast" }, 6)).toBeGreaterThan(read({ digestion: "slow" }, 6));
  expect(read({ sensitivity: "high" }, 12)).toEqual(read({ sensitivity: "low" }, 12));
  const response = (t: Partial<Traits>) => value(advance(simulateBolus(model(t), 1), 36))!;
  expect(response({ sensitivity: "high" })).toBeLessThan(response({ sensitivity: "low" }));
});
it("separates walking from the device setting, preserves overlapping events and isolates scripted drills", () => {
  const bolused = simulateBolus(base, 1);
  const again = simulateBolus(advance(bolused, 6), 1);
  expect(again.patient!.boluses.length).toBe(2);
  expect(value(advance(again, 30))).toBeLessThan(value(advance(bolused, 36))!);
  expect(value(advance(startScene(base, "walk"), 8))).toBeLessThan(value(advance(setMode(base, "exercise"), 8))!);
  expect(startScene(again, "low").patient).toBeNull();
  const graph = rampTo(again, 170, 30);
  expect(simulateBolus(graph, 2)).toBe(graph);
  expect(value(advance(graph, 6))).toBe(170);
  expect(advance({ ...base, dayRunning: true }, 3).patient!.body.stomach).toBe(36000);
});
it("keeps internal states finite and sensor history bounded across all 27 fictional profiles", () => {
  for (const kg of weights)
    for (const sensitivity of ["low", "usual", "high"] as const)
      for (const digestion of ["fast", "mixed", "slow"] as const) {
        const patient = withPatient(meter(base.id, true), { kg, sensitivity, digestion });
        const result = advance({ ...meal(patient, 2), dayRunning: true }, 576);
        expect(Object.values(result.patient!.body).every(Number.isFinite)).toBe(true);
        expect(result.patient!.comparison).toHaveLength(289);
        expect(result.readings.every((v) => v !== null && v >= 40 && v <= 400)).toBe(true);
      }
});

it("tracks the analytic meal and insulin inputs across six hours for all preset combinations", () => {
  // Cross-check the solver, never clinical accuracy. Independently evaluate both
  // input kernels and step the remaining equations at 1/20 of a minute.
  let largest = 0;
  for (const kg of weights)
    for (const sensitivity of ["low", "usual", "high"] as const)
      for (const digestion of ["fast", "mixed", "slow"] as const) {
        let sample = meal(withPatient(meter(base.id, true), { kg, sensitivity, digestion }), 2);
        const tau = { fast: 20, mixed: 40, slow: 60 }[digestion];
        const gain = { low: 0.8, usual: 1, high: 1.2 }[sensitivity] * 0.000006913;
        const k = 0.0085,
          r = 0.0357,
          dt = 0.05,
          steady = (0.0041 * (172 - 124)) / 124;
        let insulin = 0,
          action = 0,
          glucose = 124,
          sensor = 124;
        for (let j = 0; j < 7200; j++) {
          const t = j * dt;
          const secondDepot = ((2e6 * k) / (r - k)) * (Math.exp(-k * t) - Math.exp(-r * t));
          const appearance = (0.8 * 36000 * t * Math.exp(-t / tau)) / tau ** 2;
          sensor += (dt * (glucose - sensor)) / 7;
          glucose += dt * (0.0041 * (172 - glucose) - (steady + action) * glucose + appearance / (1.6 * kg));
          action += dt * (-0.0155 * action + gain * insulin);
          insulin += dt * ((0.011 * secondDepot) / (104 * kg) - r * insulin);
          if ((j + 1) % 100 === 0) {
            sample = advance(sample);
            largest = Math.max(largest, Math.abs(sensor - sample.patient!.body.sensor));
          }
        }
      }
  expect(largest).toBeLessThan(4);
});
