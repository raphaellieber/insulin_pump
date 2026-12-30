import { describe, expect, it } from "vitest";
import { demosFor } from "./demos";
import { PUMPS } from "./pumps";

/** The everyday actions the clinical team asked for, per pump. */
const wanted = {
  "omnipod-5": ["meal", "correction-sensor", "correction-manual", "activity", "settings", "food-add", "food-use"],
  "tandem-tslim": ["meal", "extended", "correction", "sleep", "sleep-week", "sleep-weekend", "activity", "temp", "settings"],
  "tandem-mobi": ["meal", "extended", "correction", "sleep", "sleep-week", "sleep-weekend", "activity", "temp", "settings"],
  "minimed-780g": ["meal", "activity", "settings", "settings-manual"],
};

describe.each(PUMPS.map((p) => p.id))("demonstrations of %s", (id) => {
  const demos = demosFor(id);
  it("covers every requested action", () => {
    expect(demos.map((d) => d.id)).toEqual(wanted[id]);
  });
  it("lights a control on every step except a closing one, and never shows a dose", () => {
    for (const demo of demos)
      demo.steps.forEach((step, i) => {
        if (!step.hint) expect(i, step.id).toBe(demo.steps.length - 1);
        expect(step.text.length, step.id).toBeGreaterThan(10);
        const screen = step.state.demo;
        const labels = [screen?.title, screen?.pad, ...(screen?.rows ?? []).map(([, label]) => label)].join(" ");
        expect(labels, step.id).not.toMatch(/\d\s?(U\b|י׳(?!\/))/);
        // On a touch screen the lit control must be one that is drawn.
        if (step.state.panel === "demo" && id !== "minimed-780g" && step.hint) {
          const drawn = screen!.rows.map(([key]) => key).concat(screen!.ok ? "ok" : [], screen!.primary ? "primary" : []);
          expect(drawn, step.id).toContain(step.hint);
        }
      });
  });
  it("uses the amount from a meal exercise", () => {
    expect(JSON.stringify(demosFor(id, "58")[0])).toContain("58");
  });
});
