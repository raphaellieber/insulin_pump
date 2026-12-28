export type PumpId = "minimed-780g" | "tandem-tslim" | "tandem-mobi" | "omnipod-5";

/** A comparison fact. `verify` marks anything the clinical team must confirm before real use. */
export type Fact = { text: string; source: string; verify?: string };

export type Pump = {
  id: PumpId;
  name: string;
  short: string;
  supplier: { name: string; phone: string };
  tagline: string;
  tubeless: boolean;
  /** Can be taken off and put back without replacing the set. */
  detachable: boolean;
  reservoirUnits: number;
  /** Longest wear of one infusion set or pod, in days. */
  wearDays: number;
  sensors: ("dexcom" | "libre" | "medtronic")[];
  bolusFrom: { iphone: boolean; android: boolean; pump: boolean; controller: boolean };
  power: "charge" | "battery" | "disposable";
  swim: "yes" | "limited" | "no";
  /** Set when the pump cannot be run without this kind of phone. */
  needsPhone: "iphone" | null;
  /** What the maker's material for Israel says about pregnancy. */
  pregnancyLabel: "covered" | "not-evaluated" | "warned" | "sensor-warning";
  /** Condition shown to staff next to the pregnancy reason. */
  pregnancyNote?: string;
  minAge: number;
  /** Total daily insulin, in units, that the automatic mode accepts. */
  dose: { min: number; max: number | null };
  minWeightKg: number | null;
  mm: { w: number; h: number; d: number };
  facts: Record<FactId, Fact>;
};

export const FACTS = {
  sensor: "חיישנים מתאימים",
  size: "גודל ומשקל",
  reservoir: "מיכל האינסולין",
  tubing: "צינורית וחיבור לגוף",
  control: "איך מפעילים",
  automation: "מצב אוטומטי",
  modes: "מצבי פעולה",
  extended: "בולוס ממושך",
  data: "נתונים ושיתוף",
  water: "שחייה ומים",
  power: "סוללה וטעינה",
  age: "גיל",
  pregnancy: "היריון",
} as const;
export type FactId = keyof typeof FACTS;
