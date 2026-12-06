// The feeding engine: published veterinary formulas, computed at full
// precision, rounded only for display. No network, no storage.

export const LB_PER_KG = 2.2; // conversion used for the ideal-weight field

export const ACTIVITY_OPTIONS = [
  { value: "1", label: "Weight loss" },
  { value: "1.6", label: "Neutered adult" },
  { value: "1.8", label: "Intact adult" },
  { value: "2", label: "Active / working light" },
  { value: "5", label: "Hard working" },
];

// Order and values follow the tool spec: neutered, intact, weight loss, kitten.
export const CAT_STAGE_OPTIONS = [
  { value: "1.2", label: "Neutered adult" },
  { value: "1.4", label: "Intact adult" },
  { value: "0.8", label: "Weight loss (vet-directed)" },
  { value: "2.5", label: "Kitten (to 10 months)" },
];

export const CAT_ACTIVITY_OPTIONS = [
  { value: "1", label: "Indoor, mostly resting" },
  { value: "1.2", label: "Outdoor or very active" },
];

export const MONTH_OPTIONS = ["2", "3", "4", "5", "6", "8", "10", "12"];

// Growth factors: MER = RER × factor, from the puppy's age in months.
// 3 months → 3.0 and 8 months → 2.0 are the points most feeding charts anchor on.
export const GROWTH_FACTORS: Record<string, number> = {
  "2": 3.0,
  "3": 3.0,
  "4": 2.5,
  "5": 2.5,
  "6": 2.0,
  "8": 2.0,
  "10": 1.8,
  "12": 1.6,
};

export type Mode = "adult" | "puppy" | "cat" | "raw";

export type AdultInput = {
  weight: number;
  lb: boolean;
  activity: number;
  kcal: number;
  perKg: boolean; // true = kcal per kg, false = kcal per cup
  meals: number;
  days: number;
};

export type PuppyInput = {
  adultWeight: number;
  lb: boolean;
  months: number;
  kcal: number;
  perKg: boolean;
  meals: number;
};

export type CatInput = {
  weight: number;
  lb: boolean;
  stage: number;
  activity: number;
  kcal: number;
  perKg: boolean;
  meals: number;
};

export type RawInput = {
  kcal: number;
  pmr: boolean; // true = PMR 80/10/10, false = BARF 70/10/10/5/5
};

export type Portion = {
  rer: number; // kcal
  mer: number; // kcal
  gramsDay: number | null;
  cupsDay: number | null;
  gramsMeal: number | null;
  cupsMeal: number | null;
  gramsTotal: number | null; // across the days-of-food horizon
  cupsTotal: number | null;
  meals: number;
  days: number;
};

export function rerFor(kg: number): number {
  return 70 * Math.pow(kg, 0.75);
}

function toKg(weight: number, lb: boolean): number {
  return lb ? weight / LB_PER_KG : weight;
}

function portion(rer: number, mer: number, kcal: number, perKg: boolean, meals: number, days: number): Portion {
  // Derive grams/cups from the unrounded MER (QA's spec does: 237.59 kcal /
  // 4 kcal per g = 59.4 -> 59 g), rounded only for display.
  const gramsDay = perKg ? (mer / kcal) * 1000 : null;
  const cupsDay = perKg ? null : mer / kcal;
  return {
    rer,
    mer,
    gramsDay,
    cupsDay,
    gramsMeal: gramsDay === null ? null : gramsDay / meals,
    cupsMeal: cupsDay === null ? null : cupsDay / meals,
    // The buy-a-bag total traces back to the daily kcal the card shows
    // (QA spec: 630 kcal / 3.8 kcal per g * 30 days = 4,974 g).
    gramsTotal:
      gramsDay === null ? null : Math.round((Math.round(mer) / kcal) * 1000 * days),
    cupsTotal: cupsDay === null ? null : Math.round(mer) / kcal * days,
    meals,
    days,
  };
}

export function adultPortions(input: AdultInput): Portion {
  const kg = toKg(input.weight, input.lb);
  const rer = rerFor(kg);
  const mer = rer * input.activity;
  return portion(rer, mer, input.kcal, input.perKg, input.meals, input.days);
}

export function puppyPortions(input: PuppyInput): Portion {
  const kg = toKg(input.adultWeight, input.lb);
  const rer = rerFor(kg);
  const factor = GROWTH_FACTORS[String(input.months)] ?? 1.6;
  const mer = rer * factor;
  return portion(rer, mer, input.kcal, input.perKg, input.meals, 30);
}

export function catPortions(input: CatInput): Portion {
  const kg = toKg(input.weight, input.lb);
  const rer = rerFor(kg);
  const mer = rer * input.stage * input.activity;
  return portion(rer, mer, input.kcal, input.perKg, input.meals, 30);
}

export type RawShare = { key: string; grams: number; weekly: number };

export function rawShares(input: RawInput): RawShare[] {
  const muscle = input.kcal * (input.pmr ? 0.8 : 0.7);
  const bone = input.kcal * 0.1;
  const liver = input.kcal * 0.05;
  const other = input.kcal * 0.05;
  const veg = input.pmr ? 0 : input.kcal * 0.1;
  const shares: RawShare[] = [
    { key: "muscle", grams: muscle, weekly: muscle * 7 },
    { key: "bone", grams: bone, weekly: bone * 7 },
    { key: "liver", grams: liver, weekly: liver * 7 },
  ];
  if (!input.pmr) shares.push({ key: "veg", grams: veg, weekly: veg * 7 });
  shares.push({ key: "otherOrgan", grams: other, weekly: other * 7 });
  return shares.map((s) => ({ ...s, grams: Math.round(s.grams), weekly: Math.round(s.weekly) }));
}

export function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function fmtCups(n: number): string {
  return n.toFixed(1).replace(/\.0$/, ".0");
}
