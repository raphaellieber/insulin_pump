import { prefText, preference, pumpClock, type Preference } from "./pump-preferences";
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
  | "demo"
  | "choice"
  | "profile"
  | "activateProfile"
  | "deleteProfile"
  | "duplicateProfile"
  | "newProfile"
  | "segments"
  | "segmentTime"
  | "segmentInfo"
  | "bolusSettings"
  | "pumpInfo"
  | "limits"
  | "device"
  | "selfTest"
  | "testPattern"
  | "review"
  | "delivery"
  | "guardSettings"
  | "clock"
  | "screen"
  | "bluetooth"
  | "quickSettings"
  | "pumpSounds"
  | "pumpAlerts"
  | "reminders"
  | "alertSettings"
  | "notifications"
  | "cgmAlerts"
  | "connectSensor"
  | "sensorInfo"
  | "supplies"
  | "fillTubing"
  | "fillCannula"
  | "both"
  | "sgReview"
  | "graphRange"
  | "food"
  | "portion"
  | "glucoseEntry"
  | "target"
  | "podLock"
  | "sleepPreview"
  | "pumpHistory"
  | "mealHistory"
  | "supplyHistory"
  | "eventDetail"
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
  return { ...s, editor: null, ...parent, screen: parent?.screen ?? "home", stack: s.stack.slice(0, -1), notice: "" };
}
// These controls explain the field without accepting or calculating a therapy value.
const fieldHelp = {
  "Basal Rate": "קצב הבזאל בפרופיל מתייחס למקטע הזמן הנבחר. בהדגמה ניתן לשנות את שעת תחילת המקטע בלבד.",
  "Correction Factor": "פקטור התיקון מתאר את השינוי המשוער בסוכר ליחידת אינסולין. בהדגמה אין חישוב של תיקון.",
  "Carb Ratio": "היחס בפרופיל מתאר כמה גרם פחמימות מתאימים ליחידת אינסולין. בדוגמה מוצגות רק הפחמימות.",
  "Target BG": "זהו היעד בפרופיל. למצב האוטומטי עשויים להיות יעדים משלו. הערך אינו ניתן לעריכה בהדגמה.",
  "Insulin Duration": "זמן האינסולין הפעיל משמש בחישובי המערכת. בהדגמה אין חישוב של אינסולין פעיל.",
  Carbohydrates: "אפשר לתרגל הזנת גרמים דרך מסך הארוחה. ההגדרה בפרופיל נשארת קבועה בהדגמה.",
  "Extended Bolus": "ב־Omnipod 5 האפשרות לפריסת בולוס זמינה במצב ידני בלבד. בתרגול נשארים במצב הנוכחי.",
  "Max Bolus": "מגבלה על גודל מנה אחת. בהדגמה אין הזנת מינון או מתן אינסולין.",
  "Basal Rate Limit": "מגבלה על הקצב הבזאלי. בהדגמה אין שינוי בקצב או מתן אינסולין.",
};
export function menuFor(s: Instrument): Menu {
  const pod = s.id === "omnipod-5",
    mini = s.id === "minimed-780g",
    mobi = s.id === "tandem-mobi",
    slim = s.id === "tandem-tslim";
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
    prefs: { ...s.prefs, quick: Number(!s.quickEnabled) },
    quickEnabled: !s.quickEnabled,
    quickTaps: null,
    notice: s.quickEnabled ? "" : "לחיצה ארוכה על כפתור המשאבה תפתח תרגול לחיצות ללא מינון.",
  }));
  const history = link("history", "History", "פרטי היסטוריה");
  const alerts = link("alerts", "Alerts (" + s.unread + ")", "התראות (" + s.unread + ")");
  const load = link("load", mobi ? "Load Cartridge" : "Load", "ניהול Pod");
  const profiles = link("profiles", mini ? "Basal Patterns" : "Personal Profiles", "תוכניות בזאל");
  const automation = link("automation", mini ? "SmartGuard · " + status(s) : "Control-IQ+", "החלפת מצב");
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
  const cancel = row("cancel", tr("Cancel", "ביטול"), () => closePanel(s));
  const confirm = (title: string, fn: () => Instrument) => display(title, row("confirm", tr("Confirm", "אישור"), fn), cancel);
  const fields = (en: (keyof typeof fieldHelp)[], he?: string[]) =>
    en.map((key, i) => row(key, (pod ? (he?.[i] ?? key) : key) + " · —", () => ({ ...s, notice: fieldHelp[key] })));
  const setting = (key: Preference) => {
    const editor = preference(s, key);
    return row(key, editor.title + " · " + prefText(s, key), () => ({
      ...openPanel({ ...s, editor }, "choice"),
      cursor: mini ? Math.max(0, editor.options.indexOf(editor.selected)) : 0,
    }));
  };
  switch (s.panel) {
    case "choice": {
      const c = s.editor!;
      const { key, title, labels, options, selected } = c;
      const save = () => {
        let next: Instrument = { ...s, prefs: { ...s.prefs, [key]: selected } };
        if (key === "keypad") next = { ...next, sound: selected > 1, vibration: selected === 1 };
        if (key === "quick") next = { ...next, quickEnabled: !!selected, quickTaps: null };
        if (key === "offset") next = reconcileSleep(next);
        if (key === "snooze" && !selected) next.snoozedUntil = 0;
        if (key === "bgReminder" && !selected) next.bgRemindAt = 0;
        if (key === "airplane" && selected) next.prefs.wifi = 0;
        if (key === "wifi" && selected) next.prefs.airplane = 0;
        return record(closePanel(next), title + " · " + labels[options.indexOf(selected)]);
      };
      return display(
        title,
        ...options.map((n, i) =>
          row("choose-" + n, (n === selected ? "✓ " : "") + labels[i], () => ({
            ...s,
            editor: { ...c, selected: n },
            notice: n === selected ? tr("Selected", "נבחר") : "",
          })),
        ),
        row("save", tr("Save", "שמירה"), save),
      );
    }
    case "profile": {
      const active = s.selectedProfile === s.profile;
      return display(
        s.profiles[s.selectedProfile]!,
        link("segments", tr("Edit", "עריכה"), "עריכה"),
        active ? row("active", tr("Active", "פעילה")) : link("activateProfile", "Activate", "הפעלה"),
        ...(s.profiles.length < 6 ? [link("duplicateProfile", "Duplicate", "שכפול")] : []),
        ...(active ? [] : [link("deleteProfile", "Delete", "מחיקה")]),
      );
    }
    case "activateProfile":
      return confirm(tr("Activate?", "להפעיל תוכנית?"), () =>
        done({ ...s, profile: s.selectedProfile }, "הפעלת " + s.profiles[s.selectedProfile]),
      );
    case "deleteProfile":
      return confirm(tr("Delete?", "למחוק תוכנית?"), () => {
        if (s.profile === s.selectedProfile) return closePanel(s);
        const profiles = s.profiles.filter((_, i) => i !== s.selectedProfile);
        return record(
          {
            ...closePanel(
              closePanel({
                ...s,
                profiles,
                profileStarts: s.profileStarts.filter((_, i) => i !== s.selectedProfile),
                profile: s.profile - Number(s.profile > s.selectedProfile),
                selectedProfile: 0,
              }),
            ),
            cursor: 0,
          },
          "מחיקת תוכנית לדוגמה",
        );
      });
    case "duplicateProfile":
    case "newProfile": {
      const name = "Demo " + [1, 2, 3, 4, 5, 6].find((n) => !s.profiles.includes("Demo " + n));
      return display(
        s.panel === "newProfile" ? tr("New Profile", "תוכנית חדשה") : tr("Duplicate", "שכפול"),
        row("name", name),
        row("save", tr("Save", "שמירה"), () => {
          const next = closePanel(s.panel === "newProfile" ? s : closePanel(s));
          const copy = s.panel === "duplicateProfile" ? s.profileStarts[s.selectedProfile]! : 480;
          return record(
            { ...next, cursor: 0, profiles: [...s.profiles, name], profileStarts: [...s.profileStarts, copy] },
            "שמירת " + name,
          );
        }),
        cancel,
      );
    }
    case "segments":
      return display(
        tr("Timed Settings", "מקטעי זמן"),
        row("midnight", tr("00:00 · Details", "00:00 · פרטים"), () => openPanel({ ...s, segment: 0 }, "segmentInfo")),
        row("day", timeLabel(s.profileStarts[s.selectedProfile]!) + tr(" · Details", " · פרטים"), () =>
          openPanel({ ...s, segment: 1 }, "segmentInfo"),
        ),
        link("segmentTime", "Edit Start Time", "שינוי זמן התחלה"),
        link("bolusSettings", "Bolus Settings", "הגדרות בולוס"),
      );
    case "segmentTime":
      return display(
        tr("Start Time", "זמן התחלה"),
        ...[360, 480, 600, 720].map((minute) =>
          row("start-" + minute, (s.profileStarts[s.selectedProfile] === minute ? "✓ " : "") + timeLabel(minute), () =>
            record(
              closePanel({ ...s, profileStarts: s.profileStarts.map((v, i) => (i === s.selectedProfile ? minute : v)) }),
              "שעת התחלה · " + timeLabel(minute),
            ),
          ),
        ),
      );
    case "segmentInfo":
      return display(
        timeLabel(s.segment ? s.profileStarts[s.selectedProfile]! : 0) + " · Demo",
        ...fields(
          ["Basal Rate", "Correction Factor", "Carb Ratio", "Target BG"],
          ["בזאל", "פקטור תיקון", "יחס פחמימה", "יעד סוכר"],
        ),
      );
    case "bolusSettings":
      if (mini)
        return display(
          "Bolus Wizard Setup",
          ...fields(["Carb Ratio"]),
          row("Correction Factor", "Insulin Sensitivity · —", () => ({ ...s, notice: fieldHelp["Correction Factor"] })),
          ...fields(["Target BG"]),
          row("Insulin Duration", "Active Insulin Time · —", () => ({ ...s, notice: fieldHelp["Insulin Duration"] })),
        );
      if (pod)
        return display(
          "הגדרות בולוס",
          ...fields(
            ["Target BG", "Carb Ratio", "Correction Factor", "Insulin Duration", "Extended Bolus", "Max Bolus"],
            ["יעד סוכר וסף לתיקון", "יחס אינסולין לפחמימה", "פקטור תיקון", "משך פעילות האינסולין", "בולוס ממושך", "בולוס מרבי"],
          ),
        );
      return display(
        tr("Bolus Settings", "הגדרות בולוס"),
        ...fields(["Insulin Duration", "Carbohydrates", "Max Bolus"], ["משך אינסולין פעיל", "פחמימות", "בולוס מרבי"]),
      );
    case "pumpInfo":
      return display(
        tr("Pump Info", "אודות"),
        ...(mini ? [battery, supply, row("mode", status(s))] : []),
        row("model", mini ? "MiniMed 780G" : mobi ? "Tandem Mobi" : pod ? "Omnipod 5" : "t:slim X2"),
        row("version", tr("Guide", "מדריך") + " · " + (slim ? "7.10.4" : mobi ? "7.9" : pod ? "IL" : "780G")),
        row("serial", tr("Serial · DEMO", "מספר סידורי · DEMO")),
        row("offline", tr("Offline simulator", "סימולציה בלבד")),
      );
    case "limits":
      return display("Delivery Limits", ...fields(["Max Bolus", "Basal Rate Limit"]));
    case "device":
      return display(
        "Device Settings",
        sensor,
        link("clock", "Time & Date"),
        link("pumpInfo", "Device Info"),
        link("screen", "Display"),
        link("selfTest", "Self Test"),
        link("review", "Review Settings"),
      );
    case "selfTest":
      return display(
        "Self Test · Demo",
        row("test", "Check display", () => openPanel(s, "testPattern")),
        cancel,
      );
    case "testPattern":
      return display(
        "Display Test",
        row("ok", "Finish demo", () => record(closePanel(closePanel(s)), "בדיקת מסך לדוגמה")),
      );
    case "review":
      return display(
        "Review Settings",
        row("profile", s.profiles[s.profile]!),
        row("format", prefText(s, "format")),
        row("backlight", prefText(s, "timeout")),
        row("automation", on(!s.manual)),
        row("vol", "Volume · " + s.prefs.volume),
      );
    case "delivery":
      return display(
        "Delivery Settings",
        link("bolusSettings", "Bolus Wizard Setup"),
        profiles,
        link("limits", "Max Basal/Bolus"),
        link("review", "Review Settings"),
      );
    case "guardSettings":
      return display(
        "SmartGuard Settings",
        row("target", "Target · Demo", () => ({
          ...s,
          notice: "כאן מופיע היעד של SmartGuard. כדי לתרגל יעד זמני בחרו Temp Target בתפריט SmartGuard.",
        })),
        setting("autoCorrection"),
      );
    case "clock":
      return display(tr("Time & Date", "שעה ותאריך"), row("now", pumpClock(s)), setting("offset"), setting("format"));
    case "screen":
      return display(
        tr(mini ? "Display" : "Display Settings", "תצוגת מסך"),
        ...(mini || pod ? [setting("brightness")] : []),
        setting("timeout"),
      );
    case "bluetooth":
      return display(
        "Bluetooth",
        row("phone", "Mobile Connection · " + on(s.phone), () =>
          record({ ...s, phone: !s.phone }, "Bluetooth · " + on(!s.phone)),
        ),
        link("paired", "Paired Devices"),
      );
    case "quickSettings":
      return display("Quick Bolus", quick, row("demo", "Demo · taps only"));
    case "pumpSounds":
      return display(
        mobi ? "Pump Sounds" : "Sound Volume",
        ...(
          [
            "alarmTone",
            "alertTone",
            "reminderTone",
            ...(mobi ? [] : ["keypad" as const]),
            "bolusTone",
            "quickTone",
            "fillTone",
            "cgmTone",
          ] as const
        ).map(setting),
        ...(mobi ? [setting("snooze")] : []),
      );
    case "pumpAlerts":
      return display(tr("Pump Alerts", "התראות"), setting("lowSupply"), alerts);
    case "reminders":
      return pod
        ? display("תזכורות", setting("podExpiry"), setting("lowSupply"), setting("confidence"), setting("program"))
        : display("Reminders", setting("bgReminder"), setting("mealReminder"), link("reminder", "Site Reminder"));
    case "alertSettings":
      return display(
        mini ? "Alert Settings" : mobi ? "Alerts & Sounds" : "Alerts & Reminders",
        ...(mini ? [setting("highAlert"), setting("lowAlert")] : [link("pumpAlerts", "Pump Alerts")]),
        link("reminders", mini ? "Reminders" : "Pump Reminders"),
        ...(mobi
          ? [link("pumpSounds", "Pump Sounds"), link("cgmAlerts", "CGM Alerts"), link("notifications", "Notifications")]
          : []),
        alerts,
      );
    case "notifications":
      return display("Notifications", alerts, link("pastAlerts", "Alert History"), row("os", "Phone settings · Demo"));
    case "cgmAlerts":
      return display("CGM Alerts", setting("highAlert"), setting("lowAlert"), setting("lostAlert"), alerts);
    case "connectSensor":
      return confirm(s.sensorStopped ? tr("Start sensor?", "להפעיל חיישן?") : tr("Stop sensor?", "לעצור חיישן?"), () => {
        const stopped = !s.sensorStopped;
        const updated = connection(
          { ...s, sensorStopped: stopped, ...(mini && stopped ? { manual: true, mode: "regular" as const, until: 0 } : {}) },
          stopped ? "missing" : "recovered",
        );
        return record(closePanel(updated), stopped ? "עצירת חיישן בדוגמה" : "חזרת קריאות בדוגמה · אתחול חיישן דולג");
      });
    case "sensorInfo":
      return display(
        tr("CGM Info", "מידע על החיישן"),
        row("model", mini ? "Simplera Sync · Demo" : "Dexcom G" + s.prefs.sensorType),
        row(
          "link",
          s.sensorStopped
            ? tr("Stopped", "נעצר")
            : s.signal === "missing"
              ? tr("Signal lost", "אין אות")
              : tr("Connected", "מחובר"),
        ),
        row("sg", (value(s) ?? "—") + " mg/dL"),
        row("last", pumpClock(s, s.minute - s.lost)),
      );
    case "supplies":
      return display(
        tr("Supplies", "מצב ה־Pod"),
        supply,
        row("age", tr("Elapsed", "זמן בשימוש") + " · " + durationLabel(s.minute - s.replacedAt)),
        history,
      );
    case "fillTubing":
    case "fillCannula":
      return display(
        s.panel === "fillTubing" ? "Fill Tubing" : "Fill Cannula",
        row("demo", "Simulation only"),
        row("dry", s.panel === "fillTubing" ? "Disconnect from body first" : "No insulin delivery"),
        row("finish", "Finish demo", () => record(closePanel(s), s.panel === "fillTubing" ? "הדגמת צינורית" : "הדגמת קנולה")),
        cancel,
      );
    case "both":
      return confirm("Replace both?", () =>
        done(
          {
            ...s,
            supply: 100,
            lastSet: s.minute,
            replacedAt: s.minute,
            siteReminder: s.siteInterval ? s.minute + s.siteInterval * 60 : 0,
          },
          "החלפת מכל וסט לדוגמה",
        ),
      );
    case "sgReview":
      return display("Sensor Review", ...[3, 6, 12, 24].map((n) => row("review-" + n, n + " hr · " + rangeStats(s, n).within)));
    case "graphRange":
      return display("Graph Display", setting("graphHigh"), setting("graphLow"), link("display", "Time Span"));
    case "food":
      return display(
        "מזון בהתאמה אישית",
        ...s.customFoods.map((food, i) =>
          row("food-" + i, food.name + " · " + food.grams + " גרם", () => openPanel({ ...s, food: i, portions: 1 }, "portion")),
        ),
      );
    case "portion": {
      const food = s.customFoods[s.food]!,
        grams = food.grams * s.portions;
      return display(
        food.name,
        row("amount", "מנות · " + s.portions, () => ({ ...s, portions: (s.portions % 4) + 1 })),
        row("total", grams + " גרם פחמימות"),
        ...(s.suspended
          ? []
          : [
              row("use", "שימוש בדוגמה", () => ({
                ...s,
                digits: String(grams),
                savedDigits: "",
                screen: "bolus",
                cursor: 0,
                glucose: null,
              })),
            ]),
        cancel,
      );
    }
    case "glucoseEntry":
      return display(
        tr("Blood Glucose", "רמת סוכר בדם"),
        ...[92, 118, 164].map((n) => row("bg-" + n, n + " mg/dL", () => closePanel({ ...s, bgSample: n }))),
      );
    case "target":
      return display("טווח יעד רמת סוכר", row("range", "70–180 mg/dL"), summary);
    case "podLock":
      return display("מסך נעילה", setting("wallpaper"), link("sleepPreview", "", "תצוגה מקדימה"));
    case "sleepPreview":
      return display(
        "מסך נעילה",
        row("clock", pumpClock(s)),
        row("wake", "פתיחה", () => closePanel(s)),
      );
    case "pumpHistory":
      return display(
        "Pump History",
        link("log", "Complete"),
        link("mealHistory", "Bolus History"),
        link("pastAlerts", "Alerts & Alarms"),
        link("supplyHistory", "Load History"),
      );
    case "mealHistory":
    case "supplyHistory": {
      const meals = s.panel === "mealHistory";
      const rows = s.log
        .filter((e) => (meals ? e.text.includes("ארוחה לדוגמה") || e.text.startsWith("בולוס מדומה") : e.text.includes("החלפת")))
        .map((e, i) => row("entry-" + i, pumpClock(s, e.minute) + " · " + e.text));
      return display(meals ? "Bolus History" : "Load History", ...(rows.length ? rows : [row("empty", "No events")]));
    }
    case "eventDetail": {
      const item = s.selectedEvent!;
      return display(
        tr("Details", "פרטי אירוע"),
        row("time", pumpClock(s, item.minute)),
        row("description", item.text),
        row("kind", item.alert ? tr("Alert", "התראה") : tr("Event", "אירוע")),
      );
    }

    case "options":
      return pod
        ? display(
            "תפריט",
            automation,
            ...controls,
            ...(s.manual || s.suspended ? [suspend] : []),
            load,
            sensor,
            link("bg", "", "הזנת רמת סוכר בדם"),
            ...(s.manual ? [profiles] : []),
            link("food", "", "מזון בהתאמה אישית"),
            history,
            alerts,
            settings,
            link("reminders", "", "תזכורות"),
            link("target", "", "טווח יעד רמת סוכר"),
            link("bolusSettings", "", "בולוס"),
            link("pumpInfo", "", "אודות"),
          )
        : display("Options", suspend, load, nav("activity", "Activity"), link("pump", "My Pump"), sensor, settings, history);
    case "actions":
      return display("Actions", suspend, ...controls, load);
    case "pump":
      return mobi
        ? display(
            "Pump",
            profiles,
            automation,
            link("quickSettings", "Quick Bolus Settings"),
            link("limits", "Delivery Limits"),
            link("clock", "Pump Time & Date"),
            link("pumpInfo", "Pump Info"),
            statusRow,
          )
        : display("My Pump", profiles, automation, link("alertSettings", "Alerts & Reminders"), link("pumpInfo", "Pump Info"));
    case "pumpSettings":
      return display("Pump Settings", quick, link("limits", "Delivery Limits"), link("pumpSounds", "Sound Volume"));
    case "app":
      return display("App", link("graphRange", "Graph Display"), link("paired", "Paired Pump"), history);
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
    // A demonstration screen is a picture: its rows light up but lead nowhere.
    case "demo":
      return {
        title: s.demo?.title ?? "",
        rows: (s.demo?.rows ?? []).map(([key, label, checked], i) => ({ key: key || "text-" + i, label, checked, run: key ? () => s : undefined })),
      };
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
        row("active", s.suspended ? "Suspended" : s.manual ? "Manual mode" : s.signal === "missing" ? "Check SmartGuard" : "SmartGuard on"),
        sensor,
        automation,
      );
    case "graphs":
      return display(
        "History & Graph",
        history,
        link("sgReview", "Sensor Glucose Review"),
        row("graph", "Graph", () => ({ ...s, screen: "graph", span: 3, offset: 0, notice: "" })),
        summary,
      );
    case "guard":
      return display(
        "SmartGuard",
        ...controls,
        link("checklist", "Checklist"),
        link("guardSettings", "SmartGuard Settings"),
        automation,
      );
    case "insulin":
      return display(
        "Insulin",
        ...(s.suspended ? [] : [nav("bolus", "Bolus")]),
        profiles,
        suspend,
        link("delivery", "Delivery Settings"),
      );
    case "settings":
      if (mobi)
        return display(
          "Settings",
          link("pump", "Pump"),
          link("sensor", "CGM"),
          link("alertSettings", "Alerts & Sounds"),
          link("app", "App"),
          link("help", "Help"),
        );
      if (mini)
        return display(
          "Settings",
          link("alertSettings", "Alert Settings"),
          link("delivery", "Delivery Settings"),
          link("device", "Device Settings"),
        );
      if (slim)
        return display(
          "Device Settings",
          link("screen", "Display Settings"),
          link("bluetooth", "Bluetooth Settings"),
          link("clock", "Time and Date"),
          link("pumpSounds", "Sound Volume"),
          row("pin", "Security PIN · Demo only", () => ({
            ...s,
            notice: "הגדרת קוד אישי אינה זמינה בהדגמה. אפשר לנסות את נעילת המסך בכפתור העליון.",
          })),
        );
      return display(
        "כללי",
        setting("wifi"),
        setting("airplane"),
        link("screen", "", "תצוגת מסך"),
        link("podLock", "", "מסך נעילה"),
        link("clock", "", "שינוי שעה"),
        sound,
        link("paired", "", "חיבורים"),
        statusRow,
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
        mini ? "Sensor" : pod ? "ניהול חיישן" : mobi ? "Dexcom G" + s.prefs.sensorType : "My CGM",
        link("connectSensor", s.sensorStopped ? "Start Sensor" : "Stop Sensor", s.sensorStopped ? "הפעלת חיישן" : "עצירת חיישן"),
        link("sensorInfo", "CGM Info", "מידע על החיישן"),
        ...(mini || pod ? [] : [link("cgmAlerts", "CGM Alerts")]),
        ...(!mini && s.sensorStopped ? [setting("sensorType")] : []),
        ...(!s.sensorStopped
          ? [
              row(
                "connect",
                s.signal === "missing" ? tr("Restore signal · Demo", "חזרת אות בדוגמה") : tr("Signal loss · Demo", "אובדן אות לדוגמה"),
                () => connection(s, s.signal === "missing" ? "recovered" : "missing"),
              ),
            ]
          : []),
        summary,
        alerts,
      );
    case "status":
      if (mini)
        return display(
          "Status",
          { ...suspend, label: s.suspended ? "Resume Insulin" : "Suspend All Delivery" },
          link("pumpInfo", "Pump"),
          sensor,
        );
      return display(
        tr("Status", "מצב המערכת"),
        row("mode", status(s)),
        battery,
        supply,
        sensor,
        alerts,
      );
    case "sound":
      return display(
        tr("Sound & Vibration", "צליל ורטט"),
        change("sound", "Sound", "צליל"),
        change("vibration", "Vibration", "רטט"),
        ...(mini ? [setting("volume"), link("alertSettings", "Alert Settings")] : []),
        alerts,
      );
    case "load":
      return display(
        tr(mini ? "Reservoir & Set" : "Load Cartridge", "ניהול Pod"),
        ...(mini ? [link("both", "New Reservoir & Set")] : []),
        link("replace", mini ? "New Reservoir" : "Change Cartridge", "החלפת Pod"),
        ...(!pod
          ? [
              ...(!mini ? [link("fillTubing", "Fill Tubing")] : []),
              link("fillCannula", "Fill Cannula"),
              link("reminder", "Site Reminder"),
              link("set", mini ? "New Set Only" : "Change Set"),
            ]
          : []),
        link("supplies", "Supplies", "מצב ה־Pod"),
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
          done(
            { ...s, supply: 100, replacedAt: s.minute, podReminderSent: false },
            pod ? "החלפת Pod לדוגמה" : "החלפת מכל לדוגמה",
          ),
        ),
        row("cancel", tr("Cancel", "ביטול"), () => closePanel(s)),
      );
    case "bg":
      return display(
        tr("Blood Glucose", "רמת סוכר בדם"),
        link("glucoseEntry", "BG · " + s.bgSample + " mg/dL", "סוכר · " + s.bgSample + " mg/dL"),
        row("save", tr("Save example", "שמירת הדוגמה"), () => done(s, "בדיקה לדוגמה · " + s.bgSample + " mg/dL")),
      );
    case "profiles":
      return display(
        tr(mini ? "Basal Patterns" : "Personal Profiles", "תוכניות בזאליות"),
        ...(slim ? [link("pumpSettings", "Pump Settings")] : []),
        ...s.profiles.map((name, i) =>
          row("profile-" + i, (i === s.profile ? "✓ " : "") + name, () => openPanel({ ...s, selectedProfile: i }, "profile")),
        ),
        ...(s.profiles.length < 6 ? [link("newProfile", "New", "תוכנית חדשה")] : []),
      );
    case "automation":
      return display(
        tr(mini ? "SmartGuard" : "Control-IQ+", "החלפת מצב"),
        row("mode", status(s)),
        row("toggle", s.manual ? tr(mini ? "Check / On · Demo" : "Turn On", "מעבר לאוטומטי") : tr("Turn Off", "מעבר לידני"), () => {
          if (s.suspended || (s.manual && s.signal === "missing"))
            return { ...s, notice: "אפשר לחזור לאוטומטי בהדגמה כשהחיישן מחובר והפעולה אינה מושהית." };
          if (mini && s.manual && !s.stack.some((item) => item.panel === "checklist"))
            return openPanel(s, "checklist");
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
              pausedMinutes: 0,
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
        tr("History", "פרטי היסטוריה"),
        link("log", "Event Log", "סיכום אירועים"),
        summary,
        link("pastAlerts", "Alert History", "היסטוריית התראות"),
        ...(pod ? [] : [link("pumpHistory", mini ? "Daily History" : "Pump History")]),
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
              row(
                "item-" + i,
                pumpClock(s, e.minute) + " · " + e.text,
                current && mobi ? () => acknowledge(s, e) : () => openPanel({ ...s, selectedEvent: e }, "eventDetail"),
              ),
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
