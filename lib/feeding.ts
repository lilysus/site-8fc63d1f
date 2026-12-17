// The calculators' math, pure and framework-free so scripts can import it.
// All four modes run in the visitor's browser; nothing here fetches anything.

export type Unit = "kg" | "lb";
export type EnergyUnit = "kcal/kg" | "kcal/cup";
export type Mode = "adult" | "puppy" | "cat" | "raw";

export const LB_PER_KG = 0.45359237;

export const toKg = (value: number, unit: Unit) =>
  unit === "lb" ? value * LB_PER_KG : value;

export const round = (value: number, digits = 0) => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

/** RER (resting energy requirement) in kcal: 70 × kg^0.75 — the dog form. */
export const rer = (kg: number) => 70 * kg ** 0.75;

/** Feline RER: cats burn less per kilogram than dogs — 70 × kg^0.67 (owner decision 2026-12-15). */
export const catRer = (kg: number) => 70 * kg ** 0.67;

/** Puppy growth factors by age in months (fixed constants compiled in). */
export function puppyGrowthFactor(ageMonths: number): number {
  if (ageMonths < 4) return 3.0;
  if (ageMonths <= 12) return 2.0;
  return 1.6;
}

export type LabelInput = {
  energy: number;
  energyUnit: EnergyUnit;
  cupGrams: number;
};

/** Daily grams and cups from a daily kcal amount and the bag label. */
export function portionFor(kcal: number, label: LabelInput) {
  const grams =
    label.energyUnit === "kcal/kg"
      ? (kcal / label.energy) * 1000
      : (kcal / label.energy) * (label.cupGrams || 0);
  const cups =
    label.energyUnit === "kcal/cup"
      ? kcal / label.energy
      : grams / (label.cupGrams || 1);
  return { grams, cups: label.energyUnit === "kcal/cup" ? cups : grams / (label.cupGrams || 1) };
}

export type AdultInput = {
  weight: number;
  unit: Unit;
  factor: number;
  label: LabelInput;
  meals: number;
  days: number;
};

export type FeedingResult = {
  rerKcal: number;
  dailyKcal: number;
  gramsPerDay: number;
  cupsPerDay: number;
  gramsPerMeal: number;
  cupsPerMeal: number;
  gramsTotal: number;
  cupsTotal: number;
  ozPerDay: number;
};

export function calcAdult(input: AdultInput): FeedingResult | { error: string } {
  if (!(input.weight > 0)) return { error: "Enter an ideal weight above zero" };
  const kg = toKg(input.weight, input.unit);
  const rerKcal = rer(kg);
  const dailyKcal = rerKcal * input.factor;
  const { grams, cups } = portionFor(dailyKcal, input.label);
  const meals = Math.max(1, input.meals || 1);
  const perMeal = portionFor(dailyKcal / meals, input.label);
  const days = Math.max(1, input.days || 1);
  return {
    rerKcal,
    dailyKcal,
    gramsPerDay: grams,
    cupsPerDay: cups,
    gramsPerMeal: perMeal.grams,
    cupsPerMeal: perMeal.cups,
    gramsTotal: grams * days,
    cupsTotal: cups * days,
    ozPerDay: grams / 28.3495,
  };
}

export type PuppyInput = {
  ageMonths: number;
  adultWeight: number;
  unit: Unit;
  label: LabelInput;
  meals: number;
};

export function calcPuppy(input: PuppyInput): FeedingResult & { factor: number } | { error: string } {
  if (!(input.adultWeight > 0)) return { error: "Enter an expected adult weight above zero" };
  if (!(input.ageMonths > 0)) return { error: "Enter an age in months above zero" };
  const kg = toKg(input.adultWeight, input.unit);
  const factor = puppyGrowthFactor(input.ageMonths);
  const rerKcal = rer(kg);
  const dailyKcal = rerKcal * factor;
  const { grams, cups } = portionFor(dailyKcal, input.label);
  const meals = Math.max(1, input.meals || 1);
  const perMeal = portionFor(dailyKcal / meals, input.label);
  return {
    factor,
    rerKcal,
    dailyKcal,
    gramsPerDay: grams,
    cupsPerDay: cups,
    gramsPerMeal: perMeal.grams,
    cupsPerMeal: perMeal.cups,
    gramsTotal: 0,
    cupsTotal: 0,
    ozPerDay: grams / 28.3495,
  };
}

export type CatInput = {
  weight: number;
  unit: Unit;
  stageFactor: number;
  spaceFactor: number;
  label: LabelInput;
  meals: number;
};

export function calcCat(input: CatInput): FeedingResult | { error: string } {
  if (!(input.weight > 0)) return { error: "Enter an ideal weight above zero" };
  const kg = toKg(input.weight, input.unit);
  const rerKcal = catRer(kg);
  const dailyKcal = rerKcal * input.stageFactor * input.spaceFactor;
  const { grams, cups } = portionFor(dailyKcal, input.label);
  const meals = Math.max(1, input.meals || 1);
  const perMeal = portionFor(dailyKcal / meals, input.label);
  return {
    rerKcal,
    dailyKcal,
    gramsPerDay: grams,
    cupsPerDay: cups,
    gramsPerMeal: perMeal.grams,
    cupsPerMeal: perMeal.cups,
    gramsTotal: 0,
    cupsTotal: 0,
    ozPerDay: grams / 28.3495,
  };
}

/** Raw food models: PMR (80/10/10) and BARF (70/10/10/5/5), as % of daily grams. */
export type RawModel = "pmr" | "barf";
export type RawInput = {
  weight: number;
  unit: Unit;
  factor: number;
  model: RawModel;
  density: number;
};

export type RawResult = {
  rerKcal: number;
  dailyKcal: number;
  gramsPerDay: number;
  lbsPerDay: number;
  parts: { label: string; pct: number; grams: number }[];
};

export function calcRaw(input: RawInput): RawResult | { error: string } {
  if (!(input.weight > 0)) return { error: "Enter an ideal weight above zero" };
  if (!(input.density > 0)) return { error: "Enter the raw food energy in kcal per kg" };
  const kg = toKg(input.weight, input.unit);
  const rerKcal = rer(kg);
  const dailyKcal = rerKcal * input.factor;
  // Total grams per day come from the kcal need and the food's own density.
  const gramsPerDay = (dailyKcal / input.density) * 1000;
  const byModel =
    input.model === "pmr"
      ? [
          { label: "Muscle meat", pct: 80 },
          { label: "Raw meaty bone", pct: 10 },
          { label: "Liver", pct: 5 },
          { label: "Other organs", pct: 5 },
        ]
      : [
          { label: "Muscle meat", pct: 70 },
          { label: "Raw meaty bone", pct: 10 },
          { label: "Vegetables & fruit", pct: 10 },
          { label: "Liver", pct: 5 },
          { label: "Other organs", pct: 5 },
        ];
  return {
    rerKcal,
    dailyKcal,
    gramsPerDay,
    lbsPerDay: gramsPerDay / 453.59237,
    parts: byModel.map((p) => ({ ...p, grams: (gramsPerDay * p.pct) / 100 })),
  };
}
