import type { Instrument } from "./instrument";
import { durationLabel, timeLabel } from "./simulation";

export const defaults = {
  timeout: 0,
  brightness: 100,
  format: 24,
  offset: 0,
  volume: 2,
  keypad: 0,
  reminderTone: 0,
  cgmTone: 0,
  highAlert: 1,
  lowAlert: 1,
  lostAlert: 1,
  lowSupply: 1,
  snooze: 0,
  podExpiry: 4,
  confidence: 1,
  program: 1,
  wifi: 1,
  airplane: 0,
  graphHigh: 180,
  graphLow: 70,
  sensorType: 7,
  quick: 0,
  autoCorrection: 1,
  alertTone: 0,
  alarmTone: 0,
  bolusTone: 0,
  fillTone: 0,
  quickTone: 0,
  bgReminder: 0,
  mealReminder: 0,
  wallpaper: 0,
};
export type Preference = keyof typeof defaults;
export type Choice = { key: Preference; title: string; options: number[]; labels: string[]; selected: number };
export function preference(s: Instrument, key: Preference): Choice {
  const pod = s.id === "omnipod-5",
    mini = s.id === "minimed-780g",
    mobi = s.id === "tandem-mobi";
  const tr = (en: string, he: string) => (pod ? he : en);
  function choices(title: string, options: number[], labels = options.map(String)): Choice {
    return { key, title, options, labels, selected: s.prefs[key] };
  }
  const toggle = (title: string) => choices(title, [0, 1], pod ? ["כבוי", "פעיל"] : ["Off", "On"]);
  switch (key) {
    case "timeout": {
      const seconds = mini ? [15, 30, 60, 180] : [15, 30, 60, 120];
      return choices(
        tr(mini ? "Backlight" : "Screen Timeout", "זמן כיבוי מסך"),
        [0, ...seconds],
        [tr("Off · Demo", "ללא כיבוי בהדגמה"), ...seconds.map((n) => n + tr(" sec", " שניות"))],
      );
    }
    case "brightness":
      return choices(
        tr("Brightness", "בהירות"),
        [60, 70, 80, 90, 100],
        mini ? ["1", "2", "3", "4", "5"] : ["60%", "70%", "80%", "90%", "100%"],
      );
    case "format":
      return choices(tr("Time Format", "תבנית שעה"), [12, 24], ["12 h", "24 h"]);
    case "offset":
      return choices(
        tr("Set Time · Demo", "שעון לדוגמה"),
        [-60, 0, 60],
        [-60, 0, 60].map((n) => timeLabel(s.minute + n)),
      );
    case "volume":
      return choices("Volume", [1, 2, 3, 4, 5]);
    case "snooze":
      return choices("Snooze", [0, 10, 20, 30], ["Off", "10 min", "20 min", "30 min"]);
    case "podExpiry":
      return choices(
        "פקיעת תוקף ה־Pod",
        Array.from({ length: 24 }, (_, i) => i + 1),
        Array.from({ length: 24 }, (_, i) => durationLabel((i + 1) * 60)),
      );
    case "highAlert":
      return toggle("High Alert");
    case "lowAlert":
      return toggle("Low Alert");
    case "lostAlert":
      return toggle("Out of Range");
    case "lowSupply":
      return toggle(tr(mini ? "Low Reservoir" : "Low Insulin", "רמת אינסולין נמוכה"));
    case "program":
      return toggle("תזכורות לתוכנית");
    case "confidence":
      return toggle("תזכורות ביטחון");
    case "wifi":
      return toggle("Wi-Fi");
    case "airplane":
      return toggle("מצב טיסה");
    case "graphHigh":
      return choices("High · mg/dL", [160, 180, 200, 220]);
    case "graphLow":
      return choices("Low · mg/dL", [65, 70, 75, 80]);
    case "sensorType":
      return choices("Select Sensor", [6, 7], ["Dexcom G6", "Dexcom G7"]);
    case "quick":
      return toggle("Quick Bolus");
    case "autoCorrection":
      return toggle("Auto Correction");
    case "bgReminder":
      return choices("After Bolus BG", [0, 60, 90, 120, 150, 180], ["Off", "1 hr", "1:30 hr", "2 hr", "2:30 hr", "3 hr"]);
    case "mealReminder":
      return choices("Missed Meal", [0, 480, 780, 1140], ["Off", "08:00", "13:00", "19:00"]);
    case "wallpaper":
      return choices("רקע מסך הנעילה", [0, 1, 2], ["סגול", "כחול", "ירוק"]);
    default: {
      const soundNames = {
        keypad: "Keypad",
        reminderTone: "Reminders",
        cgmTone: "CGM Alerts",
        alertTone: "Alerts",
        alarmTone: "Alarms",
        bolusTone: "Bolus",
        fillTone: "Fill Tubing",
        quickTone: "Quick Bolus",
      };
      if (mobi && key === "cgmTone")
        return choices(soundNames[key], [0, 1, 2, 3], ["Off · Demo", "Beep", "Vibrate", "HypoRepeat"]);
      return choices(soundNames[key], [0, 1, 2, 3, 4], ["Off · Demo", "Vibrate", "Low", "Medium", "High"]);
    }
  }
}
export function prefText(s: Instrument, key: Preference) {
  const c = preference(s, key);
  return c.labels[c.options.indexOf(c.selected)]!;
}
export function pumpClock(s: Instrument, minute = s.minute) {
  const n = minute + s.prefs.offset;
  if (s.prefs.format === 24) return timeLabel(n);
  const h = Math.floor((((n % 1440) + 1440) % 1440) / 60);
  return (h % 12 || 12) + timeLabel(n).slice(2) + (h >= 12 ? " PM" : " AM");
}
