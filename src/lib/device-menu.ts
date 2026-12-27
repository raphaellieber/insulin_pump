import type { Instrument, Screen } from "./instrument";
import { connection, record, status, timeLabel, value } from "./simulation";

export type Panel =
  | "history"
  | "alerts"
  | "sound"
  | "load"
  | "replace"
  | "sensor"
  | "automation"
  | "suspend"
  | "profiles"
  | "settings"
  | "paired"
  | "status"
  | "bg"
  | "summary"
  | "graphs"
  | "duration"
  | "log"
  | "options"
  | "actions"
  | "guard"
  | "insulin"
  | "pump";
export type Entry = { key: string; label: string; run?: () => Instrument };
export type Menu = { title: string; rows: Entry[] };
export function openPanel(s: Instrument, name: Panel): Instrument {
  return {
    ...s,
    screen: "panel",
    cursor: 0,
    notice: "",
    stack: [...s.stack, { screen: s.screen, cursor: s.cursor, panel: s.panel }],
    panel: name,
  };
}
export function closePanel(s: Instrument): Instrument {
  const parent = s.stack.at(-1);
  return { ...s, ...parent, screen: parent?.screen ?? "home", stack: s.stack.slice(0, -1), notice: "" };
}
export function menuFor(s: Instrument): Menu {
  const pod = s.id === "omnipod-5",
    mini = s.id === "minimed-780g",
    mobi = s.id === "tandem-mobi";
  const tr = (en: string, he: string) => (pod ? he : en);
  const row = (key: string, label: string, run?: () => Instrument): Entry => ({ key, label, run });
  const link = (name: Panel, en: string, he = "") => row(name, tr(en, he), () => openPanel(s, name));
  const nav = (screen: Screen, en: string, he = "") => row(screen, tr(en, he), () => ({ ...s, screen, cursor: 0, notice: "" }));
  const done = (next: Instrument, text: string) =>
    record({ ...next, screen: "home", stack: [], notice: text, cursor: 0, digits: "" }, text);
  const on = (b: boolean) => (b ? tr("On", "פעיל") : tr("Off", "כבוי"));
  const suspend = link(
    "suspend",
    s.suspended ? "Resume Insulin" : mini ? "Suspend All" : "Stop Insulin",
    s.suspended ? "חידוש אינסולין" : "השהיית אינסולין",
  );
  const sensor = link("sensor", mini ? "Sensor" : "My CGM", "ניהול חיישן");
  const sound = link("sound", "Sound & Vibration", "צליל ורטט");
  const quick = row("quick", "Quick Bolus · " + on(s.quickEnabled), () => ({
    ...s,
    quickEnabled: !s.quickEnabled,
    quickTaps: null,
    notice: s.quickEnabled ? "" : "לחיצה ארוכה על כפתור המשאבה תפתח תרגול לחיצות ללא מינון.",
  }));
  const history = link("history", "History", "היסטוריה");
  const alerts = link("alerts", "Alerts (" + s.unread + ")", "התראות (" + s.unread + ")");
  const load = link("load", mobi ? "Load Cartridge" : "Load", "ניהול Pod");
  const profiles = link("profiles", mini ? "Basal Patterns" : "Personal Profiles", "תוכניות בזאל");
  const automation = link("automation", mini ? "SmartGuard " + on(!s.manual) : "Control-IQ+", "החלפת מצב");
  const activity = nav("exercise", mini ? "Temp Target" : "Exercise", "פעילות");
  const sleep = nav("sleep", "Sleep");
  const controls = s.suspended || s.manual ? [] : [activity, ...(pod || mini ? [] : [sleep])];
  const settings = link("settings", "Device Settings", "הגדרות");
  const statusRow = link("status", "Pump Status", "מצב המערכת");
  const summary = link("summary", "Time in Range", "זמן בטווח");
  const display = (title: string, ...rows: Entry[]) => ({ title, rows });
  const percent = s.supply + "%";
  const battery = row("battery", tr("Battery", "סוללה") + " · " + s.battery + "%");
  const supply = row("supply", (pod ? "Pod" : mini ? "Reservoir" : "Cartridge") + " · " + percent);
  const change = (key: "sound" | "vibration", en: string, he: string) =>
    row(key, tr(en, he) + " · " + on(s[key]), () => record({ ...s, [key]: !s[key] }, he + " · " + (!s[key] ? "פעיל" : "כבוי")));
  switch (s.panel) {
    case "options":
      return pod
        ? display(
            "תפריט",
            automation,
            ...controls,
            ...(s.manual || s.suspended ? [suspend] : []),
            load,
            sensor,
            history,
            alerts,
            settings,
          )
        : display("Options", suspend, load, nav("activity", "Activity"), link("pump", "My Pump"), sensor, settings, history);
    case "actions":
      return display("Actions", suspend, ...controls, load, history);
    case "pump":
      return display("My Pump", profiles, automation, quick, statusRow, alerts);
    case "graphs":
      return display("History & Graph", history, nav("graph", "Graph"), summary);
    case "guard":
      return display("SmartGuard", ...controls, link("status", "Checklist"), automation);
    case "insulin":
      return display("Insulin", ...(s.suspended ? [] : [nav("bolus", "Bolus")]), profiles, suspend);
    case "settings":
      return display(
        tr("Settings", "הגדרות"),
        ...(mobi ? [profiles, automation, sensor, quick] : []),
        sound,
        alerts,
        row("brightness", tr("Brightness", "בהירות") + " · " + s.brightness + "%", () => ({
          ...s,
          brightness: s.brightness === 100 ? 80 : 100,
        })),
        link("paired", "Paired Devices", "חיבורים"),
        statusRow,
        ...(pod ? [profiles] : []),
        ...(mini ? [] : [history]),
      );
    case "paired":
      return display(
        tr("Paired Devices", "חיבורים"),
        sensor,
        row("phone", tr("Phone", "טלפון") + " · " + on(s.phone), () =>
          done({ ...s, phone: !s.phone }, s.phone ? "ניתוק טלפון לדוגמה" : "חיבור טלפון לדוגמה"),
        ),
      );
    case "sensor":
      return display(
        tr("Sensor", "חיישן"),
        row("sg", (value(s) ?? "—") + " mg/dL"),
        row("connect", s.signal === "missing" ? tr("Reconnect", "חיבור מחדש") : tr("Disconnect", "ניתוק לדוגמה"), () =>
          connection(s, s.signal === "missing" ? "recovered" : "missing"),
        ),
        summary,
        alerts,
      );
    case "status":
      return display(
        tr("Status", "מצב המערכת"),
        row("mode", status(s)),
        battery,
        supply,
        ...(mini ? [suspend] : []),
        sensor,
        alerts,
      );
    case "sound":
      return display(
        tr("Sound & Vibration", "צליל ורטט"),
        change("sound", "Sound", "צליל"),
        change("vibration", "Vibration", "רטט"),
        alerts,
      );
    case "load":
      return display(
        tr(mini ? "Reservoir & Set" : "Load Cartridge", "ניהול Pod"),
        supply,
        row("age", tr("Elapsed", "זמן בשימוש") + " · " + Math.floor((s.minute - s.replacedAt) / 60) + " h"),
        link("replace", mini ? "New Reservoir & Set" : "Change Cartridge", "החלפת Pod"),
        history,
      );
    case "replace":
      return display(
        tr("Change · Demo", "החלפה בהדגמה"),
        row("new", tr("Confirm change", "אישור החלפה"), () =>
          done({ ...s, supply: 100, replacedAt: s.minute }, pod ? "החלפת Pod לדוגמה" : "החלפת מכל לדוגמה"),
        ),
        row("cancel", tr("Cancel", "ביטול"), () => closePanel(s)),
      );
    case "bg":
      return display(
        "Blood Glucose",
        row("sample", "Demo · 118 mg/dL"),
        row("save", "Save example", () => done(s, "בדיקה לדוגמה · 118 mg/dL")),
      );
    case "profiles":
      return display(
        tr("Profiles", "תוכניות לדוגמה"),
        ...[0, 1].map((i) =>
          row("profile-" + i, (i === s.profile ? "✓ " : "") + "Demo " + (i + 1), () =>
            done({ ...s, profile: i }, "פרופיל לדוגמה " + (i + 1)),
          ),
        ),
      );
    case "automation":
      return display(
        tr(mini ? "SmartGuard" : "Control-IQ+", "החלפת מצב"),
        row("mode", status(s)),
        row("toggle", s.manual ? tr("Turn On", "מעבר לאוטומטי") : tr("Turn Off", "מעבר לידני"), () => {
          if (s.suspended || (s.manual && s.signal === "missing"))
            return { ...s, notice: "אפשר לחזור לאוטומטי בהדגמה כשהחיישן מחובר והפעולה אינה מושהית." };
          return done({ ...s, manual: !s.manual, mode: "regular", until: 0 }, s.manual ? "מעבר לאוטומטי" : "מעבר לידני");
        }),
      );
    case "suspend":
      return display(
        tr("Confirm · Demo", "אישור בהדגמה"),
        row("toggle", s.suspended ? tr("Resume", "חידוש") : tr("Stop", "השהיה"), () =>
          done(
            { ...s, suspended: !s.suspended, mode: "regular", until: 0, quickTaps: null },
            s.suspended ? "חידוש בהדגמה" : "השהיה בהדגמה",
          ),
        ),
        row("cancel", tr("Cancel", "ביטול"), () => closePanel(s)),
      );
    case "duration":
      return display(
        tr("Duration", "משך הפעילות"),
        ...[60, 90, 120, 180].map((n) =>
          row("duration-" + n, (s.duration === n ? "✓ " : "") + timeLabel(n), () => closePanel({ ...s, duration: n })),
        ),
      );
    case "history":
      return display(tr("History", "היסטוריה"), link("log", "Event Log", "יומן אירועים"), summary, alerts);
    case "log":
    case "alerts": {
      const all = s.panel === "log";
      const items = s.log.filter((e) => all || e.alert);
      return display(
        all ? tr("Event Log", "יומן אירועים") : tr("Alerts", "התראות"),
        ...(!all && s.unread ? [row("read", tr("Mark as read", "סימון כנקרא"), () => ({ ...s, unread: 0, cursor: 0 }))] : []),
        ...(items.length
          ? items.map((e, i) => row("item-" + i, timeLabel(e.minute) + " · " + e.text))
          : [row("empty", tr("No alerts", "אין התראות"))]),
      );
    }
    case "summary": {
      const data = s.readings.slice(-36).filter((v): v is number => v !== null);
      const within = data.filter((v) => v >= 70 && v <= 180).length;
      return display(
        tr("Last 3 hours", "3 שעות אחרונות"),
        row("range", "70–180 mg/dL"),
        row("percent", data.length ? Math.round((within / data.length) * 100) + "%" : "—"),
        row("count", data.length + " / 36"),
      );
    }
  }
}
