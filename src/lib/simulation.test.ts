import { it, expect } from "vitest";
import { back, digit, go, meter, miniPress, setMode, setSignal, type Instrument } from "./instrument";
import { advance, timeLabel, value, startScene, status } from "./simulation";
import { menuFor, openPanel } from "./device-menu";
import { PUMPS } from "./pumps";

function pick(s: Instrument, key: string) {
  const row = menuFor(s).rows.find((r) => r.key === key);
  expect(row?.run, key).toBeDefined();
  return row!.run!();
}

it.each(PUMPS)("$id keeps free practice independent from guided practice and uses the same meal trace for any example", (p) => {
  const meal = (n: string) => {
    const s = go(meter(p.id, true), "carbs");
    const filled = n.split("").reduce(digit, s);
    expect(filled.digits).toBe(n);
    return advance(go(go(filled, "review"), "done"), 7);
  };
  const a = meal("18"),
    b = meal("120");
  expect(a.readings).toEqual(b.readings);
  expect(value(a)).toBeGreaterThan(180);
  expect(a.log[1]?.text).toContain("18");
  expect(a.unread).toBe(1);
  expect(digit(go(meter(p.id), "carbs"), "1").digits).toBe("");
});

it.each(PUMPS)("$id records interruptions, sensor gaps and recovery", (p) => {
  const s = advance(setSignal(meter(p.id, true), "missing"), 4);
  expect(s.lost).toBe(20);
  expect(value(s)).toBeNull();
  expect(status(s)).toBe(p.tubeless ? "אוטומטי מוגבל" : p.id === "minimed-780g" ? "בדיקת SmartGuard" : "לפי הפרופיל");
  const recovered = setSignal(s, "recovered");
  expect(recovered.readings.at(-2)).toBeNull();
  expect(value(recovered)).not.toBeNull();
  expect(recovered.lost).toBe(0);
  expect(advance(s, 44).manual).toBe(p.id === "minimed-780g");
});

it.each(PUMPS)("$id stops the activity timer and supports reversible device actions", (p) => {
  const s = meter(p.id, true);
  const timed = setMode(s, "exercise");
  expect(advance(timed, 11).mode).toBe("exercise");
  expect(advance(timed, 12)).toMatchObject({ mode: "regular", until: 0, unread: 1 });
  const loaded = pick(pick(openPanel(s, "load"), "replace"), "new");
  expect(loaded.supply).toBe(100);
  expect(loaded.screen).toBe("home");
  const stopped = pick(openPanel(timed, "suspend"), "toggle");
  expect(advance(stopped, 24)).toMatchObject({ supply: s.supply, until: 0, mode: "regular", suspended: true });
  expect(pick(openPanel(stopped, "suspend"), "toggle").suspended).toBe(false);
  expect(back(openPanel(s, "suspend")).suspended).toBe(false);
  const low = advance(startScene(s, "low"), 4);
  expect(value(low)).toBeLessThan(70);
  expect(pick(openPanel(low, "alerts"), "read").unread).toBe(0);
});

it("opens all nine 780G menus and keeps the physical return path", () => {
  const s = meter("minimed-780g", true);
  const grid = miniPress(s, "select");
  for (let i = 0; i < 9; i++) {
    const panel = miniPress({ ...grid, cursor: i }, "select");
    expect(panel.screen).toBe("panel");
    expect(menuFor(panel).rows.length).toBeGreaterThan(0);
    expect(back(panel)).toMatchObject({ screen: "menu", cursor: i });
  }
  expect(miniPress(s, "up").panel).toBe("status");
  expect(miniPress(s, "right").panel).toBe("summary");
  expect(miniPress(s, "down").screen).toBe("bolus");
  expect(miniPress(miniPress(miniPress(s, "graph"), "up"), "left")).toMatchObject({ span: 6, offset: 1 });
});

it("keeps manual and automatic Omnipod controls separate", () => {
  const s = openPanel(meter("omnipod-5", true), "options");
  expect(menuFor(s).rows.some((r) => r.key === "suspend")).toBe(false);
  const manual = openPanel(pick(pick(s, "automation"), "toggle"), "options");
  expect(menuFor(manual).rows.some((r) => r.key === "exercise")).toBe(false);
  expect(pick(pick(manual, "suspend"), "toggle").suspended).toBe(true);
});

it("playback rolls past midnight with bounded charts and histories", () => {
  const s = advance(meter("tandem-mobi", true), 576);
  expect(s.readings).toHaveLength(289);
  expect(timeLabel(s.minute)).toBe("12:30");
  expect(timeLabel(s.minute - 1440)).toBe("12:30");
  expect(timeLabel(startScene(s, "night").minute)).toBe("22:00");
});
