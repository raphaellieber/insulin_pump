import { expect, it } from "vitest";
import { PUMPS, SENSOR_PAIRING, sensorWearSources } from "./pumps";
import { sensors } from "./sensors";

it("covers each sensor once and keeps the guide consistent with the sourced pump facts", () => {
  expect(new Set(sensors.map((s) => s.id)).size).toBe(sensors.length);
  expect(sensors.map((s) => s.name).sort()).toEqual([...new Set(Object.values(SENSOR_PAIRING).flat())].sort());
  for (const pump of PUMPS) {
    const paired = sensors.filter((s) => s.pumps.includes(pump));
    expect(paired.map((s) => s.name)).toEqual(SENSOR_PAIRING[pump.id]);
    for (const sensor of paired) {
      expect(pump.facts.sensor.text).toContain(`${sensor.name} לעד ${sensor.days} ימים`);
      expect(sensorWearSources[pump.id]).toContainEqual([sensor.name, sensor.wearSource]);
      expect(new URL(sensor.manual).protocol).toBe("https:");
    }
  }
});
