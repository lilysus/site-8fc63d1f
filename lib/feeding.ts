// Feeding math for the three calculators — pure functions, no React.
//
// Dogs: RER = 70 × kg^0.75 (the classic veterinary resting-energy form),
// MER = RER × an activity factor from the bag-chart table.
// Puppies: MER from the expected adult weight × a growth factor chosen from
// a built-in month table by age.
// Cats: the feline surface-area form the owner set (2026-12-15):
// RER = 70 × kg^0.67, MER = RER × life-stage × activity factor.

export type EnergyUnit = "kcal_cup" | "kcal_kg";

// Grams per measuring cup, assumed when the label states kcal per cup and
// stated beside the result. The acceptance samples freeze the same constant.
export const CUP_GRAMS = 96;

const LB_PER_KG = 2.2046226218;

export type LabelInput = { energy: number; energyUnit: EnergyUnit };

export function rerDog(kg: number): number {
  return 70 * Math.pow(kg, 0.75);
}

export function catRer(kg: number): number {
  return 70 * Math.pow(kg, 0.67);
}

export function puppyGrowthFactor(months: number): number {
  if (months <= 0) return 0;
  if (months < 4) return 3.0;
  if (months <= 12) return 2.0;
  return 1.6;
}

export type CatStage = "kitten" | "adult" | "senior";

export const CAT_STAGE_FACTORS: Record<CatStage, number> = {
  kitten: 2.5,
  adult: 1.0,
  senior: 0.9,
};

export function portionFor(kcal: number, label: LabelInput) {
  const gramsPerDay =
    label.energyUnit === "kcal_kg"
      ? (kcal / label.energy) * 1000
      : (kcal / label.energy) * CUP_GRAMS;
  const cupsPerDay =
    label.energyUnit === "kcal_cup"
      ? kcal / label.energy
      : gramsPerDay / CUP_GRAMS;
  return { gramsPerDay, cupsPerDay };
}

export type FeedingResult = {
  kind: "adult" | "puppy" | "cat";
  kg: number;
  rer: number;
  dailyKcal: number;
  factor: number;
  meals: number;
  days: number;
  gramsPerDay: number;
  cupsPerDay: number;
  gramsPerMeal: number;
  cupsPerMeal: number;
  gramsTotal: number;
  cupsTotal: number;
};

function finish(
  kind: FeedingResult["kind"],
  kg: number,
  rer: number,
  factor: number,
  kcal: number,
  label: LabelInput,
  meals: number,
  days: number
): FeedingResult {
  const m = Math.max(1, meals);
  const d = Math.max(0, days);
  const { gramsPerDay, cupsPerDay } = portionFor(kcal, label);
  return {
    kind,
    kg,
    rer,
    dailyKcal: kcal,
    factor,
    meals: m,
    days: d,
    gramsPerDay,
    cupsPerDay,
    gramsPerMeal: gramsPerDay / m,
    cupsPerMeal: cupsPerDay / m,
    gramsTotal: gramsPerDay * d,
    cupsTotal: cupsPerDay * d,
  };
}

export type AdultInput = {
  weight: number;
  unit: "kg" | "lb";
  factor: number;
  label: LabelInput;
  meals: number;
  days: number;
};

export function calcAdult(input: AdultInput): FeedingResult {
  const kg = input.unit === "lb" ? input.weight / LB_PER_KG : input.weight;
  const rer = rerDog(kg);
  return finish("adult", kg, rer, input.factor, rer * input.factor, input.label, input.meals, input.days);
}

export type PuppyInput = {
  ageMonths: number;
  adultWeight: number;
  unit: "kg" | "lb";
  label: LabelInput;
  meals: number;
};

export function calcPuppy(input: PuppyInput): FeedingResult {
  const kg = input.unit === "lb" ? input.adultWeight / LB_PER_KG : input.adultWeight;
  const factor = puppyGrowthFactor(input.ageMonths);
  const rer = rerDog(kg);
  return finish("puppy", kg, rer, factor, rer * factor, input.label, input.meals, 0);
}

export type CatInput = {
  weight: number;
  unit: "kg" | "lb";
  stage: CatStage;
  activityFactor: number;
  label: LabelInput;
  meals: number;
};

export function calcCat(input: CatInput): FeedingResult {
  const kg = input.unit === "lb" ? input.weight / LB_PER_KG : input.weight;
  const rer = catRer(kg);
  const factor = CAT_STAGE_FACTORS[input.stage] * input.activityFactor;
  return finish("cat", kg, rer, factor, rer * factor, input.label, input.meals, 0);
}
