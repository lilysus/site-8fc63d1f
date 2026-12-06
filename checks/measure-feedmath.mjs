// Independent re-computation of the feeding math vs lib/feedmath.ts.
// Formulas: RER = 70 * kg^0.75 (Merck/WSAVA); kg = lb / 2.2.
// Adult MER = RER x activity; puppy MER = RER x growth factor (by months);
// cat MER = RER x stage x activity; grams/day = round(MER) / kcalPerKg * 1000.
import {
  adultPortions, puppyPortions, catPortions, rawShares,
} from "../lib/feedmath.ts";

let fails = 0;
function check(name, got, want, tol) {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fails++;
  console.log(`MEASURE ${JSON.stringify({ name, ok, value: got, expected: want, tol, unit: "see detail" })}`);
}
const rer = (kg) => 70 * Math.pow(kg, 0.75);

// Adult, metric: 10 kg, neutered (1.6), 3800 kcal/kg, 2 meals, 30 days
const a1 = adultPortions({ weight: 10, lb: false, activity: 1.6, kcal: 3800, perKg: true, meals: 2, days: 30 });
const rerA = rer(10); // 393.6389
const merA = rerA * 1.6; // 629.8222
check("adult 10kg rer", a1.rer, rerA, 0.01);
check("adult 10kg mer", a1.mer, merA, 0.01);
check("adult 10kg grams/day", a1.gramsDay, merA / 3800 * 1000, 0.05);
check("adult 10kg grams/meal", a1.gramsMeal, merA / 3800 * 1000 / 2, 0.01);
check("adult 10kg 30-day total", a1.gramsTotal, Math.round(Math.round(merA) / 3800 * 1000 * 30), 0.01); // bag total derives from the whole-kcal MER shown on the card

// Adult, imperial + cups: 55 lb (25 kg), intact (1.8), 280 kcal/cup, 2 meals
const a2 = adultPortions({ weight: 55, lb: true, activity: 1.8, kcal: 280, perKg: false, meals: 2, days: 30 });
const merB = rer(55 / 2.2) * 1.8; // 1408.72
check("adult 55lb rer", a2.rer, rer(55 / 2.2), 0.01);
check("adult 55lb mer", a2.mer, merB, 0.01);
check("adult 55lb cups/day", a2.cupsDay, merB / 280, 0.001);
check("adult 55lb grams null", a2.gramsDay === null ? 1 : 0, 1, 0);

// Puppy: expected adult 44 lb (20 kg), 4 months -> factor 2.5, 3800 kcal/kg, 3 meals
const p1 = puppyPortions({ adultWeight: 44, lb: true, months: 4, kcal: 3800, perKg: true, meals: 3 });
const merP = rer(20) * 2.5; // 1657.48
check("puppy 44lb/4mo mer", p1.mer, merP, 0.01);
check("puppy grams/day", p1.gramsDay, merP / 3800 * 1000, 0.05);
check("puppy grams/meal", p1.gramsMeal, merP / 3800 * 1000 / 3, 0.01);

// Cat, intact adult (1.2), 4.5 kg, 4000 kcal/kg, 2 meals
const c1 = catPortions({ weight: 4.5, lb: false, stage: 1.2, activity: 1, kcal: 4000, perKg: true, meals: 2 });
const merC = rer(4.5) * 1.2; // 259.53
check("cat 4.5kg mer", c1.mer, merC, 0.01);
check("cat grams/day", c1.gramsDay, merC / 4000 * 1000, 0.05);

// Cat weight loss (0.8), 6 kg
const c2 = catPortions({ weight: 6, lb: false, stage: 0.8, activity: 1, kcal: 3500, perKg: true, meals: 2 });
check("cat weight-loss mer", c2.mer, rer(6) * 0.8, 0.01);

// Raw: PMR 80/10/10 on 1000 kcal of raw; BARF adds veg
const raw = rawShares({ kcal: 1000, pmr: true });
check("raw pmr muscle", raw.find((s) => s.key === "muscle").grams, 800, 0);
check("raw pmr bone", raw.find((s) => s.key === "bone").grams, 100, 0);
check("raw pmr liver", raw.find((s) => s.key === "liver").grams, 50, 0);
check("raw pmr no veg", raw.find((s) => s.key === "veg") ? 1 : 0, 0, 0);

const barf = rawShares({ kcal: 2000, pmr: false });
check("raw barf muscle", barf.find((s) => s.key === "muscle").grams, 1400, 0);
check("raw barf veg", barf.find((s) => s.key === "veg").grams, 200, 0);
check("raw barf liver", barf.find((s) => s.key === "liver").grams, 100, 0);

// weekly = grams/day x 7 on every share
const weeklyOk = raw.every((s) => s.weekly === s.grams * 7);
check("raw weekly = grams x 7", weeklyOk ? 1 : 0, 1, 0);

console.log(fails === 0 ? "ALL_MEASURES_OK" : `MEASURES_FAILED ${fails}`);
process.exit(fails === 0 ? 0 : 1);
