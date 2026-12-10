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
  kg: string;
  lb: string;
  energy: string;
  energyUnit: string;
  perKg: string;
  perCup: string;
  meals: string;
  cupWeight: string;
  cupWeightHint: string;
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
  puppyDisclaimer: string;
  rawDisclaimer: string;
  // unit toggle
  showCups: string;
  showGrams: string;
  inOz: string;
  downloadPlan: string;
  lastUpdated: string;
};

const en: FeedingStrings = {
  modes: { adult: "Adult dog", puppy: "Puppy", cat: "Cat", raw: "Raw ratio" },
  modeGroupLabel: "Mode",
  weight: "Ideal body weight",
  unit: "Unit",
  kg: "kg",
  lb: "lb",
  energy: "Food energy (from the bag label)",
  energyUnit: "Energy unit",
  perKg: "kcal per kg",
  perCup: "kcal per cup",
  meals: "Meals per day",
  cupWeight: "One cup weighs (g)",
  cupWeightHint: "Most dry foods: 90–120 g per cup",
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
  puppyDisclaimer: "Puppies grow fast — re-run this as they gain weight. Not veterinary advice; nothing you enter leaves your browser.",
  rawDisclaimer: "Raw diets need complete ratios and safe handling — discuss the plan with your vet. Nothing you enter leaves your browser.",
  showCups: "Cups",
  showGrams: "Grams",
  inOz: "oz",
  downloadPlan: "Download the plan (.csv)",
  lastUpdated: "Last updated",
};

export function uiStringsFor(locale: string): FeedingStrings {
  // English-only site today; more locales land here as their content does.
  return en;
}
