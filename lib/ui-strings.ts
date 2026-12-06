// Every word the site's own code writes for a visitor (tool labels, states,
// errors, aria-labels, chrome) comes from here by key — never a literal in a
// component, and a client component never imports lib/site-config.

export const UI = {
  heroNote: "Free, no sign-up. The calculation runs on your device.",
  skipToContent: "Skip to content",
  brandName: "Dog Food Calculator",
  calculatorNav: "Calculator",
  contactNav: "Contact",
  mainLabel: "Feeding calculator",
  toolLabel: "Dog food portion calculator",
  modeLabel: "Calculator mode",
  modes: {
    adult: "Adult Dog",
    puppy: "Puppy",
    cat: "Cat",
    raw: "Raw Ratio",
  },
  idealWeight: "Ideal weight",
  weightExample: "e.g. 22",
  weightUnit: "Weight unit",
  lb: "lb",
  kg: "kg",
  activityLabel: "Activity level",
  caloriesOnBag: "Calories on the bag",
  kcalExample: "e.g. 3800",
  labelUnit: "Label unit",
  kcalPerKg: "kcal per kg",
  kcalPerCup: "kcal per cup",
  bagHint: "Copy the kcal/kg or kcal/cup line from the bag's analysis.",
  moreOptions: "More options",
  mealsPerDay: "Meals per day",
  daysOfFood: "Days of food to buy",
  puppyAdultWeight: "Expected adult weight",
  puppyMonths: "Age at calculation",
  growthHint: "Growth factor {x}× resting energy at this age, from your puppy's expected adult weight.",
  monthsLabelSuffix: " months",
  catStage: "Life stage",
  catActivity: "Activity",
  rawKcal: "Daily kcal",
  rawKcalPlaceholder: "e.g. 1000",
  rawKcalHint: "The day's kcal from the adult calculator above, or your own plan.",
  rawModel: "Raw ratio model",
  pmrLabel: "PMR 80/10/10",
  barfLabel: "BARF 70/10/10/5/5",
  calculate: "Calculate portions",
  calculateNotReady: "Enter a weight and the bag calories",
  calculateNotReadyRaw: "Enter the day's kcal",
  calculating: "Calculating…",
  reset: "Reset",
  errWeight: "Enter your dog's ideal weight above 0 to calculate.",
  errKcal: "Enter the calories from your bag (a number above 0).",
  errRawKcal: "Enter the day's kcal (a number above 0).",
  errMeals: "Meals per day must be at least 1.",
  resultHeadingTemplate: "Your dog needs {kcal} kcal a day — about {unit} of this food.",
  resultHeadingRawTemplate: "{kcal} kcal a day splits into {muscle} g of muscle meat and the balance across bone and organs.",
  rerLabel: "Resting energy (RER)",
  merLabel: "Daily calories",
  gramsDayLabel: "Grams per day",
  cupsDayLabel: "Cups per day",
  perMealLabel: "Per meal",
  bagTotalTemplate: "{days}-day total",
  weeklyLabel: "Weekly total",
  mealLabelPrefix: "Meal",
  disclaimerDog:
    "Estimates for healthy dogs only — not veterinary advice. For pregnancy, illness or a prescription diet, ask your vet.",
  disclaimerCat:
    "Estimates for healthy cats only — not veterinary advice. For illness or a prescription diet, ask your vet.",
  disclaimerPuppy:
    "Growth estimates for healthy puppies — weigh weekly and recalculate; your vet guides the curve.",
  disclaimerRaw:
    "Ratio arithmetic assumes 1 kcal per gram of raw food. Calcium balance matters in raw feeding — confirm the plan with your vet.",
  portionBarTemplate: "Daily portion split into {n} meals: {unit} each",
  muscleLabel: "Muscle meat",
  boneLabel: "Raw meaty bone",
  liverLabel: "Liver",
  vegLabel: "Vegetables & fruit",
  otherOrganLabel: "Other organs",
  asideTitle: "How it works",
  asideBody:
    "Resting energy is 70 × weight^0.75. Your dog's activity level multiplies it into daily calories, and the calories on your bag turn those into grams and cups — the same chain vets use, checked against your food, not the bag's one-size chart.",
  asideFormula:
    "RER = 70 × kg^0.75 · MER = RER × activity factor (neutered 1.6, intact 1.8, active 2.0, hard working 5.0, weight loss 1.0)",
  asidePhotoAlt: "A dog eating kibble from a ceramic bowl on a kitchen floor",
  asidePhotoCaption: "Feeding time: the portion you weigh today is the one in the bowl.",
  closingTitle: "Measure today's portion",
  closingLabel: "Calculate your dog's portions",
  contactFormTitle: "Write to us",
  contactFormLead: "A question about a result, a formula or this site — send it here and we will reply by email.",
  emailLabel: "Your email (for the reply)",
  messageLabel: "Your message",
  sendLabel: "Send message",
  sending: "Sending…",
  statusSent: "Thank you — your message is stored and we will reply by email.",
  statusError: "Something went wrong storing your message. Please try again.",
  statusInvalid: "Add your email and a message before sending.",
  footerNote: "Dog Food Calculator is an independent, free tool run by its owner. Results are estimates for healthy adult dogs, puppies and cats — not veterinary advice.",
} as const;

export type UIText = typeof UI;

export function uiStringsFor(language: string): UIText {
  // This site is published in English; the key lookup keeps every literal in
  // one file so a translation is a data change, not a code change.
  void language;
  return UI;
}
