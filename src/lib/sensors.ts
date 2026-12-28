import { PUMPS, SENSOR_PAIRING, sensorWearSources } from "./pumps";
import { MINI_MANUAL, OMNI_MANUAL } from "./systems";

// The names are the exact variants in the Maccabi pump table, not sensor families.
const models = [
  {
    id: "dexcom-g7",
    name: "Dexcom G7",
    days: 10,
    warmup: "כ־30 דקות",
    note: "עם Omnipod 5 צריך טלפון שמתאים לאפליקציית Dexcom G7. את המשאבה מפעילים בשלט נפרד.",
    manual: OMNI_MANUAL + "#page=13",
    manualLabel: "החיבור למשאבה",
  },
  {
    id: "libre-2-plus",
    name: "Libre 2 Plus",
    days: 15,
    warmup: "כשעה",
    note: "עם Omnipod 5 מפעילים את החיישן דרך השלט של המשאבה. בדקו שעל אריזת החיישן כתוב FreeStyle Libre 2 Plus.",
    manual: OMNI_MANUAL + "#page=320",
    manualLabel: "הפעלה ואתחול",
  },
  {
    id: "simplera-sync",
    name: "Simplera Sync",
    days: 7,
    warmup: "כשעתיים",
    note: "במסך המשאבה אפשר לראות כמה זמן נשאר עד לסיום האתחול. אחר כך המשאבה מתחילה לקבל את הקריאות מהחיישן.",
    manual: MINI_MANUAL + "#page=180",
    manualLabel: "האתחול במסך המשאבה",
  },
];

const wearSources = Object.fromEntries(Object.values(sensorWearSources).flat());

export const sensors = models.map((sensor) => ({
  ...sensor,
  wearSource: wearSources[sensor.name],
  pumps: PUMPS.filter((pump) => SENSOR_PAIRING[pump.id].includes(sensor.name)),
}));
