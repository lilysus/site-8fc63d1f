// The site's own UI strings: every word the site's code writes for a visitor
// (tool labels, states, errors, chrome words) comes from here by key, never as
// a literal inside a component. Pages pass uiStringsFor(language) down to
// client tools as props; a client component never imports lib/site-config.

export type FeedingStrings = {
  // mode chips
  modes: { adult: string; puppy: string; cat: string; raw: string };
  modeGroupLabel: string;
  // shared fields
  weight: string;
  unit: string;
  menu: string;
  skip: string;
  show: string;
  hide: string;
  moreTools: string;
  privacyLine: string;
  kg: string;
  lb: string;
  energy: string;
  energyUnit: string;
  perKg: string;
  perCup: string;
  meals: string;
  cupWeight: string;
  cupWeightHint: string;
  weightHint: string;
  catWeightHint: string;
  puppyWeightHint: string;
  energyHint: string;
  // dog mode
  dogActivity: string;
  weightLoss: string;
  neuteredAdult: string;
  intactAdult: string;
  active: string;
  working: string;
  // puppy mode
  puppyAge: string;
  adultWeight: string;
  // cat mode
  catStage: string;
  catLifestyle: string;
  indoor: string;
  outdoor: string;
  // raw mode
  rawModel: string;
  pmr: string;
  barf: string;
  rawDensity: string;
  toolPuppy: string;
  toolCat: string;
  toolRaw: string;
  // action
  calculate: string;
  recalculate: string;
  moreOptions: string;
  // errors
  errorWeight: string;
  errorEnergy: string;
  errorAge: string;
  errorMeals: string;
  // readout
  perDay: string;
  rerLabel: string;
  gramsDay: string;
  cupsDay: string;
  perMeal: string;
  daysSupply: string;
  forDays: string;
  mealNames: string[];
  portionBarLabel: string;
  treats: string;
  disclaimer: string;
  catDisclaimer: string;
  puppyDisclaimer: string;
  rawDisclaimer: string;
  hintEnergyUnusual: string;
  hintWeightRange: string;
  hintWeightLoss: string;
  hintPuppyNearAdult: string;
  hintPuppyYoung: string;
  // unit toggle
  showCups: string;
  showGrams: string;
  inOz: string;
  downloadPlan: string;
  lastUpdated: string;
  weightLossPreset: string;
  presetApplied: string;
  currentWeight: string;
  currentWeightHint: string;
  targetWeight: string;
  targetWeightHint: string;
  weightLossSectionLink: string;
  guideLink: string;
};

const en: FeedingStrings = {
  modes: { adult: "Adult dog", puppy: "Puppy", cat: "Cat", raw: "Raw ratio" },
  modeGroupLabel: "Mode",
  weight: "Ideal body weight",
  unit: "Unit",
  menu: "Menu",
  skip: "Skip to main content",
  show: "Show",
  hide: "Hide",
  moreTools: "More feeding calculators",
  privacyLine: "Nothing you enter leaves your browser.",
  kg: "kg",
  lb: "lb",
  energy: "Food energy (from the bag label)",
  energyUnit: "Energy unit",
  perKg: "kcal per kg",
  perCup: "kcal per cup",
  meals: "Meals per day",
  cupWeight: "One cup weighs (g)",
  cupWeightHint: "Most dry foods: 90–120 g per cup",
  weightHint: "Assumed a typical adult dog — change it to yours.",
  catWeightHint: "Assumed a typical adult cat — change it to yours.",
  puppyWeightHint: "Assumed a medium-size dog — change it to your puppy's expected adult weight.",
  energyHint: "Assumed a typical dry food, 400 kcal/cup — copy yours from the bag.",
  dogActivity: "Activity level",
  weightLoss: "Weight loss (vet-supervised)",
  neuteredAdult: "Neutered adult",
  intactAdult: "Intact adult",
  active: "Active",
  working: "Working",
  puppyAge: "Age (months)",
  adultWeight: "Expected adult weight",
  catStage: "Life stage",
  catLifestyle: "Lifestyle",
  indoor: "Indoor",
  outdoor: "Outdoor access",
  rawModel: "Ratio model",
  pmr: "PMR (80/10/10)",
  barf: "BARF (70/10/10/5/5)",
  rawDensity: "Raw food energy (kcal per kg)",
  toolPuppy: "Puppy growth calculator",
  toolCat: "Cat food calculator",
  toolRaw: "Raw ratio calculator",
  calculate: "Calculate daily portions",
  recalculate: "Recalculate portions",
  moreOptions: "More options",
  errorWeight: "Enter an ideal weight above zero",
  errorEnergy: "Enter the food energy from the bag label",
  errorAge: "Enter your puppy's age in months",
  errorMeals: "Enter at least one meal per day",
  perDay: "kcal / day",
  rerLabel: "RER",
  gramsDay: "g / day",
  cupsDay: "cups / day",
  perMeal: "per meal",
  daysSupply: "days of food",
  forDays: "{days} days of food",
  mealNames: ["Breakfast", "Lunch", "Dinner", "Meal 4", "Meal 5", "Meal 6"],
  portionBarLabel: "Per-meal portions",
  treats: "Treats stay under a tenth of these calories.",
  disclaimer: "An estimate for healthy adult dogs, not veterinary advice. Nothing you enter leaves your browser.",
  catDisclaimer: "An estimate for healthy adult cats, not veterinary advice. Nothing you enter leaves your browser.",
  puppyDisclaimer: "Puppies grow fast — re-run this as they gain weight. Not veterinary advice; nothing you enter leaves your browser.",
  rawDisclaimer: "Raw diets need complete ratios and safe handling — discuss the plan with your vet. Nothing you enter leaves your browser.",
  hintEnergyUnusual: "Most dry foods sit between 3,000 and 4,500 kcal/kg (about 300–500 kcal per cup). Your number is outside that band — double-check the label.",
  hintWeightRange: "That weight is outside the 1–90 kg (2–200 lb) band this calculator is built for — double-check the entry.",
  hintWeightLoss: "A weight-loss plan should be vet-supervised — confirm this target with your vet.",
  hintPuppyNearAdult: "At this age most puppies are moving onto adult food — re-run the numbers on the adult calculator and weigh monthly.",
  hintPuppyYoung: "Under 4 months a puppy's needs change week to week — treat this as a starting point and re-run it weekly.",
  showCups: "Cups",
  showGrams: "Grams",
  inOz: "oz",
  downloadPlan: "Download the plan (.csv)",
  weightLossPreset: "Weight-loss preset: target = current × 0.8",
  presetApplied: "Weight-loss preset applied: the ration is computed from the target weight below — prefilled at 80% of the current weight; edit it if your vet set another number — with the 0.8 vet-supervised factor. Aim for a loss of about 1–2% of body weight per week and recheck with your vet.",
  currentWeight: "Current weight",
  currentWeightHint: "Your dog's weight today — the ration below is built from the target weight, not this one.",
  targetWeight: "Target weight (vet-set)",
  targetWeightHint: "Prefilled at 80% of the current weight — your vet may aim lower for a dog with more to lose.",
  weightLossSectionLink: "Calculating for a dog on a weight-loss plan? The preset walkthrough is below",
  guideLink: "Feeding an overweight dog? Read the full weight-loss feeding guide",
  lastUpdated: "Last updated",
};

export function uiStringsFor(locale: string): FeedingStrings {
  // English-only site today; more locales land here as their content does.
  return en;
}
