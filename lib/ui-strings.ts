// The site's own UI strings: every word the site's code writes for a visitor
// (tool labels, states, errors, chrome words) comes from here by key, never as
// a literal inside a component. Pages pass uiStringsFor(language) down to
// client tools as props; a client component never imports lib/site-config.

export type FeedingStrings = {
  // mode ticks (the life-stage control of feed-dog)
  modes: { adult: string; puppy: string; cat: string; raw: string };
  modeGroupLabel: string;
  toolDog: string;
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
  days: string;
  cupWeight: string;
  cupWeightHint: string;
  weightHint: string;
  catWeightHint: string;
  puppyWeightHint: string;
  energyHint: string;
  energyHintKg: string;
  // dog mode
  dogActivity: string;
  weightLoss: string;
  neuteredAdult: string;
  moderatelyActive: string;
  intactAdult: string;
  active: string;
  working: string;
  // puppy mode
  puppyAge: string;
  puppyAgeHint: string;
  adultWeight: string;
  // cat mode
  catStage: string;
  catStageKitten: string;
  catStageAdult: string;
  catStageSenior: string;
  catLifestyle: string;
  catActNeuteredIndoor: string;
  catActIndoorActive: string;
  catActOutdoor: string;
  catActIntact: string;
  indoor: string;
  outdoor: string;
  // raw mode (kept for the strings contract; no longer a tool mode)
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
  notReadyWeight: string;
  notReadyCatWeight: string;
  notReadyPuppyWeight: string;
  notReadyAge: string;
  notReadyEnergy: string;
  // errors
  errorWeight: string;
  errorAdultWeight: string;
  errorEnergy: string;
  errorAge: string;
  errorMeals: string;
  // readout
  planLabel: string;
  puppyPlanLabel: string;
  catPlanLabel: string;
  supply: string;
  perDay: string;
  rerLabel: string;
  growthFactor: string;
  gramsDay: string;
  cupsDay: string;
  perMeal: string;
  daysSupply: string;
  forDays: string;
  mealNames: string[];
  portionBarLabel: string;
  treats: string;
  cupNote: string;
  disclaimer: string;
  catDisclaimer: string;
  puppyDisclaimer: string;
  rawDisclaimer: string;
  hintEnergyUnusual: string;
  hintWeightRange: string;
  hintCatWeightRange: string;
  hintWeightLoss: string;
  hintPuppyNearAdult: string;
  hintPuppyYoung: string;
  // kept for the strings contract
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
  modes: { adult: "Adult Dog", puppy: "Puppy", cat: "Cat", raw: "Raw ratio" },
  modeGroupLabel: "Who are you feeding",
  toolDog: "Dog food calculator",
  weight: "Ideal weight",
  unit: "Unit",
  menu: "Menu",
  skip: "Skip to main content",
  show: "Show",
  hide: "Hide",
  moreTools: "More feeding calculators",
  privacyLine: "Nothing you enter leaves your browser.",
  kg: "kg",
  lb: "lb",
  energy: "Label energy",
  energyUnit: "kcal per",
  perKg: "kcal/kg",
  perCup: "kcal/cup",
  meals: "Meals per day",
  days: "Days the food should last",
  cupWeight: "One cup weighs (g)",
  cupWeightHint: "Most dry foods: 90–120 g per cup",
  weightHint: "The weight your dog should be, not today's.",
  catWeightHint: "The weight your cat should be, not today's.",
  puppyWeightHint: "What your puppy should weigh full-grown — check the breed chart.",
  energyHint: "Printed near the feeding chart on the bag.",
  energyHintKg: "Printed on the bag, usually 3,000–4,500 kcal/kg.",
  dogActivity: "Activity level",
  weightLoss: "Weight loss",
  neuteredAdult: "Neutered adult",
  moderatelyActive: "Moderately active",
  intactAdult: "Intact adult",
  active: "Active",
  working: "Working dog",
  puppyAge: "Age in months",
  puppyAgeHint: "Under 4 months, needs change week to week.",
  adultWeight: "Expected adult weight",
  catStage: "Life stage",
  catStageKitten: "Kitten",
  catStageAdult: "Adult",
  catStageSenior: "Senior",
  catLifestyle: "Indoor / outdoor activity",
  catActNeuteredIndoor: "Neutered, indoor",
  catActIndoorActive: "Indoor, active",
  catActOutdoor: "Outdoor",
  catActIntact: "Intact",
  indoor: "Indoor",
  outdoor: "Outdoor access",
  rawModel: "Ratio model",
  pmr: "PMR (80/10/10)",
  barf: "BARF (70/10/10/5/5)",
  rawDensity: "Raw food energy (kcal per kg)",
  toolPuppy: "Puppy growth calculator",
  toolCat: "Cat food calculator",
  toolRaw: "Raw ratio calculator",
  calculate: "Calculate feeding amounts",
  recalculate: "Recalculate portions",
  moreOptions: "More options",
  notReadyWeight: "Enter your dog's ideal weight",
  notReadyCatWeight: "Enter your cat's ideal weight",
  notReadyPuppyWeight: "Enter your puppy's expected adult weight",
  notReadyAge: "Enter your puppy's age in months",
  notReadyEnergy: "Add the label energy",
  errorWeight: "Enter an ideal weight above zero",
  errorAdultWeight: "Enter the expected adult weight above zero",
  errorEnergy: "Enter the label energy above zero",
  errorAge: "Enter an age between 1 and 24 months",
  errorMeals: "Choose between 1 and 8 meals a day",
  planLabel: "Feeding plan",
  puppyPlanLabel: "Puppy feeding plan",
  catPlanLabel: "Cat feeding plan",
  supply: "Supply",
  perDay: "kcal / day",
  rerLabel: "RER",
  growthFactor: "growth factor",
  gramsDay: "grams / day",
  cupsDay: "cups / day",
  perMeal: "per meal",
  daysSupply: "for {days} days",
  forDays: "{days} days of food",
  mealNames: ["Breakfast", "Lunch", "Dinner", "Mid-morning", "Afternoon", "Evening"],
  portionBarLabel: "Portions split across the day's meals",
  treats: "Treats stay under a tenth of these calories.",
  cupNote: "Grams assume a 96 g cup — weigh one cup of your kibble to check.",
  disclaimer: "An estimate for healthy adult dogs, not veterinary advice. Nothing you enter leaves your browser.",
  catDisclaimer: "An estimate for healthy adult cats, not veterinary advice. Nothing you enter leaves your browser.",
  puppyDisclaimer: "Puppies grow fast — re-run this as they gain weight. Not veterinary advice; nothing you enter leaves your browser.",
  rawDisclaimer: "Raw diets need complete ratios and safe handling — discuss the plan with your vet. Nothing you enter leaves your browser.",
  hintEnergyUnusual: "Most dry foods sit between 3,000 and 4,500 kcal/kg (about 300–450 kcal per cup). Yours is outside that band — double-check the label.",
  hintWeightRange: "That weight is outside the 1–90 kg (2–200 lb) band this calculator is built for — double-check the entry.",
  hintCatWeightRange: "That weight is outside the 1–12 kg (2–26 lb) band this calculator is built for — double-check the entry.",
  hintWeightLoss: "A weight-loss factor should be vet-supervised — confirm this plan with your vet.",
  hintPuppyNearAdult: "At this age most puppies are moving onto adult food — re-run the numbers on the adult calculator and weigh monthly.",
  hintPuppyYoung: "Under 4 months a puppy's needs change week to week — treat this as a starting point and re-run it weekly.",
  showCups: "Cups",
  showGrams: "Grams",
  inOz: "oz",
  downloadPlan: "Download the plan (.csv)",
  lastUpdated: "Last updated",
  weightLossPreset: "Weight-loss preset: target = current × 0.8",
  presetApplied: "Weight-loss preset applied: the ration is computed from the target weight below — prefilled at 80% of the current weight; edit it if your vet set another number — with the 0.8 vet-supervised factor. Aim for a loss of about 1–2% of body weight per week and recheck with your vet.",
  currentWeight: "Current weight",
  currentWeightHint: "Your dog's weight today — the ration below is built from the target weight, not this one.",
  targetWeight: "Target weight (vet-set)",
  targetWeightHint: "Prefilled at 80% of the current weight — your vet may aim lower for a dog with more to lose.",
  weightLossSectionLink: "Calculating for a dog on a weight-loss plan? The preset walkthrough is below",
  guideLink: "Feeding an overweight dog? Read the full weight-loss feeding guide",
};

export function uiStringsFor(locale: string): FeedingStrings {
  // English-only site today; more locales land here as their content does.
  return en;
}
