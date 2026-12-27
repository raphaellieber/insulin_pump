import type { Instrument, Screen } from "./instrument";
import {
  acknowledge,
  reconcileSleep,
  activity,
  connection,
  durationLabel,
  rangeStats,
  record,
  status,
  timeLabel,
  value,
} from "./simulation";

export type Panel =
  | "calculation"
  | "glucose"
  | "schedule"
  | "app"
  | "help"
  | "pumpSettings"
  | "set"
  | "reminder"
  | "checklist"
  | "activityConfirm"
  | "display"
  | "pastAlerts"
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
export type Entry = { key: string; label: string; checked?: boolean; run?: () => Instrument };
export type Menu = { title: string; rows: Entry[] };
export function openPanel(s: Instrument, name: Panel): Instrument {
  return {
    ...s,
    screen: "panel",
    cursor: name === "duration" && s.id === "minimed-780g" ? s.duration / 30 - 1 : 0,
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
    record(
      {
        ...(next.suspended !== s.suspended || next.manual !== s.manual ? reconcileSleep(next) : next),
        screen: "home",
        stack: [],
        notice: text,
        cursor: 0,
        digits: "",
      },
      text,
    );
  const on = (b: boolean) => (b ? tr("On", "פעיל") : tr("Off", "כבוי"));
  const suspend = link(
    "suspend",
    s.suspended ? "Resume Insulin" : mini ? "Suspend All" : mobi ? "Stop Insulin" : "STOP INSULIN",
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
  const exercise = nav("exercise", mini ? "Temp Target" : "Exercise", "פעילות");
  const sleep = nav("sleep", "Sleep");
  const toggleMode = (mode: "exercise" | "sleep"): Entry => ({
    key: mode,
    label: mode === "exercise" ? "Exercise" : "Sleep",
    checked: s.mode === mode,
    run: () => activity(s, s.mode === mode ? "regular" : mode),
  });
  const controls =
    s.suspended || s.manual
      ? []
      : mobi
        ? [toggleMode("exercise"), toggleMode("sleep"), link("schedule", "Sleep Schedules")]
        : [exercise, ...(pod || mini ? [] : [sleep])];
  const settings = link("settings", "Device Settings", "הגדרות");
  const statusRow = { ...link("status", "Pump Status", "מצב המערכת"), key: mobi ? "pumpStatus" : "status" };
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
      return display("Actions", suspend, ...controls, load);
    case "pump":
      return mobi
        ? display("Pump", profiles, automation, quick, statusRow)
        : display("My Pump", profiles, automation, link("sound", "Alerts & Reminders"), link("status", "Pump Info"));
    case "pumpSettings":
      return display("Pump Settings", quick, link("sound", "Sound Volume"));
    case "app":
      return display("App", link("display", "Graph Display"), link("paired", "Paired Pump"), history);
    case "help":
      return display(
        "Help",
        row("model", "Tandem Mobi 7.9"),
        row("info", "Demo · no delivery"),
        row("manual", "מדריך היצרן נמצא מתחת לסימולטור"),
      );
    case "display":
      return display(
        "Graph Display",
        ...[1, 3, 6, 12, 24].map((span) =>
          row("span-" + span, (s.span === span ? "✓ " : "") + span + " hr", () => closePanel({ ...s, offset: 0, span })),
        ),
      );
    case "calculation":
      return display(
        "Calculation",
        row("food", "Carbs · " + (s.digits || "0") + " g"),
        row("glucose", "Glucose · " + (s.glucose ?? value(s) ?? "—") + " mg/dL"),
        row("iob", "Insulin On Board · — U"),
        row("demo", "Demo · No dose calculated"),
      );
    case "glucose": {
      const sg = value(s);
      return display(
        tr("Glucose · Demo", "סוכר לדוגמה"),
        ...(sg === null
          ? [row("noSensor", tr("No CGM data", "אין נתוני חיישן"))]
          : [row("useSensor", tr("Use CGM", "שימוש בחיישן") + " · " + sg, () => closePanel({ ...s, glucose: sg }))]),
        ...[92, 118, 164].map((glucose) =>
          row("sample-" + glucose, tr("Sample", "דוגמה") + " · " + glucose + " mg/dL", () => closePanel({ ...s, glucose })),
        ),
      );
    }
    case "schedule":
      return display("Sleep Schedule");
    case "activityConfirm":
      return display(
        "אישור פעילות",
        row("time", durationLabel(s.duration) + " שעות"),
        row("confirm", "הפעלת פעילות", () => activity({ ...s, screen: "basal", stack: [], cursor: 0 }, "exercise")),
        row("cancel", "ביטול", () => closePanel(s)),
      );
    case "checklist":
      return display(
        "SmartGuard",
        row("cgm", s.signal === "missing" ? "Sensor · no data" : "Sensor · connected"),
        row("active", s.suspended ? "Suspended" : s.manual ? "Manual mode" : "SmartGuard on"),
        sensor,
        automation,
      );
    case "graphs":
      return display("History & Graph", history, nav("graph", "Graph"), summary);
    case "guard":
      return display("SmartGuard", ...controls, link("checklist", "Checklist"), automation);
    case "insulin":
      return display("Insulin", ...(s.suspended ? [] : [nav("bolus", "Bolus")]), profiles, suspend);
    case "settings":
      if (mobi)
        return display(
          "Settings",
          link("pump", "Pump"),
          link("sensor", "CGM"),
          link("sound", "Alerts & Sounds"),
          link("app", "App"),
          link("help", "Help"),
        );
      return display(
        tr("Settings", "הגדרות"),

        sound,
        alerts,
        row("brightness", tr("Brightness", "בהירות") + " · " + s.brightness + "%", () => ({
          ...s,
          brightness: s.brightness === 100 ? 80 : 100,
        })),
        link("paired", "Paired Devices", "חיבורים"),
        statusRow,
        ...(pod && s.manual ? [profiles] : []),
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
        link("replace", mini ? "New Reservoir" : "Change Cartridge", "החלפת Pod"),
        ...(!pod ? [link("set", mini ? "New Set Only" : "Change Set"), link("reminder", "Site Reminder")] : []),
        history,
      );
    case "reminder":
      return display(
        "Site Reminder",
        ...[0, 24, 48, 72].map((h) =>
          row("site-" + h, (s.siteInterval === h ? "✓ " : "") + (h ? h + " h" : "Off"), () =>
            record(
              closePanel({ ...s, siteInterval: h, siteReminder: h ? s.minute + h * 60 : 0 }),
              h ? "תזכורת לסט בעוד " + h + " שעות" : "תזכורת לסט בוטלה",
            ),
          ),
        ),
      );
    case "set":
      return display(
        "Set · Demo",
        row("elapsed", Math.floor((s.minute - s.lastSet) / 60) + " h"),
        row("change", "Confirm change", () =>
          done({ ...s, lastSet: s.minute, siteReminder: s.siteInterval ? s.minute + s.siteInterval * 60 : 0 }, "החלפת סט לדוגמה"),
        ),
        row("cancel", "Cancel", () => closePanel(s)),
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
        ...(s.id === "tandem-tslim" ? [link("pumpSettings", "Pump Settings")] : []),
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
          return done(
            { ...s, manual: !s.manual, mode: "regular", until: 0, scheduledSleep: false },
            s.manual ? "מעבר לאוטומטי" : "מעבר לידני",
          );
        }),
      );
    case "suspend":
      return display(
        tr("Confirm · Demo", "אישור בהדגמה"),
        ...(pod && !s.suspended
          ? [
              row("pauseDuration", "משך · " + durationLabel(s.pauseDuration), () => ({
                ...s,
                pauseDuration: (s.pauseDuration % 120) + 30,
              })),
            ]
          : []),
        row("toggle", s.suspended ? tr("Resume", "חידוש") : tr("Stop", "השהיה"), () =>
          done(
            {
              ...s,
              suspended: !s.suspended,
              mode: "regular",
              until: 0,
              quickTaps: null,
              scheduledSleep: false,
              remindAt: pod && !s.suspended ? s.minute + s.pauseDuration : 0,
            },
            s.suspended ? "חידוש בהדגמה" : "השהיה בהדגמה",
          ),
        ),
        row("cancel", tr("Cancel", "ביטול"), () => closePanel(s)),
      );
    case "duration":
      return display(
        tr("Duration", "משך הפעילות"),
        ...Array.from({ length: mini ? 48 : 24 }, (_, i) => (i + 1) * (mini ? 30 : 60)).map((n) =>
          row("duration-" + n, (s.duration === n ? "✓ " : "") + durationLabel(n), () => closePanel({ ...s, duration: n })),
        ),
      );
    case "history":
      return display(
        tr("History", "היסטוריה"),
        link("log", "Event Log", "יומן אירועים"),
        summary,
        link("pastAlerts", "Alert History", "היסטוריית התראות"),
      );
    case "pastAlerts":
    case "log":
    case "alerts": {
      const all = s.panel === "log";
      const current = s.panel === "alerts";
      const items = s.log.filter((e) => (current ? e.pending : all || e.alert));
      return display(
        all ? tr("Event Log", "יומן אירועים") : tr("Alerts", "התראות"),
        ...(current && s.unread ? [row("read", tr("Mark as read", "סימון כנקרא"), () => acknowledge(s))] : []),
        ...(current ? [link("pastAlerts", "Alert History", "היסטוריית התראות")] : []),
        ...(items.length
          ? items.map((e, i) =>
              row("item-" + i, timeLabel(e.minute) + " · " + e.text, current && mobi ? () => acknowledge(s, e) : undefined),
            )
          : [row("empty", tr("No alerts", "אין התראות"))]),
      );
    }
    case "summary": {
      const hours = mini || mobi ? 24 : 3;
      const stats = rangeStats(s, hours);
      return display(
        tr("Last " + hours + " hours", hours + " שעות אחרונות"),
        row("range", "70–180 mg/dL · " + stats.within),
        row("high", tr("Above", "מעל") + " · " + stats.above),
        row("low", tr("Below", "מתחת") + " · " + stats.below),
        row("count", stats.count + " / " + hours * 12),
      );
    }
  }
}
