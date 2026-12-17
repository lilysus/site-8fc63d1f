"use client";
// The feeding calculators: one card per tool, all math in the visitor's
// browser. Every word comes from FeedingStrings (lib/ui-strings.ts) via props.
import { useMemo, useState, useEffect, useId, cloneElement, Children, useRef, type ReactElement, type ReactNode } from "react";
import {
  calcAdult,
  calcPuppy,
  calcCat,
  calcRaw,
  round,
  type Mode,
  type Unit,
  type EnergyUnit,
  type RawModel,
  type FeedingResult,
  type RawResult,
} from "../../lib/feeding";
import type { FeedingStrings } from "../../lib/ui-strings";
import { track, trackTaskComplete, trackTaskError, trackTaskStart } from "../../lib/events";

type Result = (FeedingResult & { factor?: number }) | (RawResult & { parts?: { label: string; pct: number; grams: number }[] });

const CAPABILITY: Record<Mode, string> = {
  adult: "dog-food-calculator",
  puppy: "puppy-growth-calculator",
  cat: "cat-food-calculator",
  raw: "raw-ratio-calculator",
};

// Prefills the owner asked for: a common dry food (400 kcal per cup) and a
// typical body weight — both labelled assumptions the visitor can change
// (strings.weightHint / strings.energyHint / strings.puppyWeightHint).
const DEFAULTS: Record<Mode, { weight: string; energy: string }> = {
  adult: { weight: "10", energy: "400" },
  puppy: { weight: "15", energy: "400" },
  cat: { weight: "4", energy: "400" },
  raw: { weight: "20", energy: "3800" },
};

const ACTIVITY_OPTIONS = [
  { value: 0.8, key: "weightLoss" },
  { value: 1.6, key: "neuteredAdult" },
  { value: 1.8, key: "intactAdult" },
  { value: 2.0, key: "active" },
  { value: 3.0, key: "working" },
] as const;
const RAW_ACTIVITY_OPTIONS = [
  { value: 0.8, key: "weightLoss" },
  { value: 1.6, key: "neuteredAdult" },
  { value: 1.8, key: "intactAdult" },
  { value: 2.0, key: "active" },
] as const;
const STAGE_OPTIONS = [
  { value: 1.2, label: "Adult" },
  { value: 1.4, label: "Intact adult" },
  { value: 0.9, label: "Senior" },
  { value: 2.5, label: "Kitten (growing)" },
];

const number = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};

export default function FeedingTool({ strings, mode, id }: { strings: FeedingStrings; mode: Mode; id?: string }) {
  const prefix = mode === "adult" ? "dog" : mode;
  const [weight, setWeight] = useState(DEFAULTS[mode].weight);
  const [unit, setUnit] = useState<Unit>("kg");
  const [factor, setFactor] = useState("1.6");
  const [ageMonths, setAgeMonths] = useState("6");
  const [stage, setStage] = useState("1.2");
  const [space, setSpace] = useState("1.0");
  const [energy, setEnergy] = useState(DEFAULTS[mode].energy);
  const [energyUnit, setEnergyUnit] = useState<EnergyUnit>("kcal/cup");
  const [cupGrams, setCupGrams] = useState("100");
  const [meals, setMeals] = useState("2");
  const [days, setDays] = useState("7");
  // P5/P23: on the adult (home) tool the advanced settings fold behind one
  // "More options" toggle so the first screen keeps six decisions. The folded
  // fields stay in the DOM (hidden attribute), so acceptance samples still
  // apply and no default changes.
  const [moreOpen, setMoreOpen] = useState(false);
  const [model, setModel] = useState<RawModel>("pmr");
  const [density, setDensity] = useState("1500");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCups, setShowCups] = useState(false);
  const pressesRef = useRef(0);
  // Whether the visitor typed anything before pressing: a mount-time
  // snapshot of the inputs, compared at press time for task_start's source.
  const initialRef = useRef<Record<string, string> | null>(null);
  if (!initialRef.current) {
    initialRef.current = { weight, unit, factor, ageMonths, stage, space, energy, energyUnit, cupGrams, meals, days, model, density };
  }
  const inputSource = () =>
    JSON.stringify({ weight, unit, factor, ageMonths, stage, space, energy, energyUnit, cupGrams, meals, days, model, density }) ===
    JSON.stringify(initialRef.current)
      ? "default_example"
      : "manual_input";

  const ready = useMemo(() => {
    const w = number(weight);
    const e = number(energy);
    if (!(w > 0)) return strings.errorWeight;
    if (mode === "raw") {
      if (!(number(density) > 0)) return strings.errorEnergy;
    } else if (!(e > 0)) {
      return strings.errorEnergy;
    }
    if (mode === "puppy" && !(number(ageMonths) > 0)) return strings.errorAge;
    return null;
  }, [weight, energy, ageMonths, density, mode, strings]);

  const compute = (ov?: { weight?: number; factor?: number }): Result | { error: string } => {
    const w = ov?.weight ?? number(weight);
    const e = number(energy);
    const label = { energy: e, energyUnit, cupGrams: number(cupGrams) || 100 };
    if (mode === "adult") {
      // Weight-loss preset: once applied, the ration is built from the
      // editable target weight, not the current-weight entry — while the
      // visitor keeps the plain adult path when no preset is applied.
      const target = number(targetWeight);
      const factorN = ov?.factor ?? number(factor);
      const useTarget = presetApplied && factorN === 0.8 && target > 0;
      return calcAdult({ weight: useTarget ? target : w, unit, factor: factorN || 1.6, label, meals: number(meals) || 2, days: number(days) || 7 });
    }
    if (mode === "puppy") {
      return calcPuppy({ ageMonths: number(ageMonths), adultWeight: w, unit, label, meals: number(meals) || 2 });
    }
    if (mode === "cat") {
      return calcCat({ weight: w, unit, stageFactor: number(stage) || 1.2, spaceFactor: number(space) || 1, label, meals: number(meals) || 2 });
    }
    return calcRaw({ weight: w, unit, factor: number(factor) || 1.6, model, density: number(density) });
  };

  const run = (ov?: { weight?: number; factor?: number }) => {
    // Funnel: every press is a use; the second and later presses of this page
    // load are counted as retries. A result shown is the result step.
    pressesRef.current += 1;
    trackTaskStart(pressesRef.current > 1, { tool: mode === "adult" ? "dog" : mode, source: inputSource() });
    if (ready) {
      setError(ready);
      setResult(null);
      trackTaskError("validation_error");
      return;
    }
    const out = compute(ov);
    if ("error" in out) {
      setError(out.error);
      setResult(null);
      trackTaskError("validation_error");
    } else {
      setError(null);
      setResult(out);
      trackTaskComplete();
    }
  };

  // Weight-loss preset (adult mode): the visitor enters the dog's CURRENT
  // weight; the preset derives the vet-supervised target (× 0.8), selects the
  // 0.8 weight-loss factor and shows daily kcal, grams/cups and the meal
  // split straight away.
  const [presetApplied, setPresetApplied] = useState(false);
  const [targetWeight, setTargetWeight] = useState("");
  const applyWeightLossPreset = () => {
    if (mode !== "adult") {
      run();
      return;
    }
    const w = number(weight);
    if (!(w > 0)) {
      run();
      return;
    }
    // The weight field keeps the CURRENT weight; the preset fills the
    // separate, editable target-weight field (× 0.8) so the visitor can
    // correct it to the target their vet set.
    const target = Math.round(w * 0.8 * 10) / 10;
    setTargetWeight(String(target));
    setFactor("0.8");
    setPresetApplied(true);
    run({ weight: target, factor: 0.8 });
  };

  // Once a result exists, every setting change follows through to it.
  useEffect(() => {
    if (!result) return;
    const out = compute();
    if (!("error" in out)) setResult(out);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weight, targetWeight, presetApplied, unit, factor, ageMonths, stage, space, energy, energyUnit, cupGrams, meals, days, model, density]);

  // P17: when the estimate is uncertain or outside the recommended range, show
  // a hint with a suggestion — advisory only, the Calculate button never blocks.
  const isCupMode = energyUnit === "kcal/cup";
  const weightKg = (() => {
    const w = number(weight);
    return w > 0 && unit === "lb" ? w / 2.2046 : w;
  })();
  const energyPerKg = (() => {
    const e = number(energy);
    if (!e || mode === "raw") return 0;
    return isCupMode ? (e / (number(cupGrams) || 100)) * 1000 : e;
  })();
  let uncertainty: string | null = null;
  if (mode !== "raw" && energyPerKg > 0 && (energyPerKg < 2800 || energyPerKg > 4800)) {
    uncertainty = strings.hintEnergyUnusual;
  } else if (weightKg > 0 && (weightKg < 1 || weightKg > 90)) {
    uncertainty = strings.hintWeightRange;
  } else if (mode === "adult" && number(factor) === 0.8) {
    uncertainty = strings.hintWeightLoss;
  } else if (mode === "puppy") {
    const m = number(ageMonths);
    if (m >= 12) uncertainty = strings.hintPuppyNearAdult;
    else if (m > 0 && m < 4) uncertainty = strings.hintPuppyYoung;
  }

  const r = result;
  const feed = r && !("parts" in r) && "gramsPerDay" in r ? (r as FeedingResult & { factor?: number }) : null;
  const raw = r && "parts" in r ? (r as RawResult) : null;
  const cupMode = energyUnit === "kcal/cup";
  const dayCups = feed ? feed.cupsPerDay : null;
  const bigValue = raw
    ? raw.lbsPerDay >= 1
      ? `${round(raw.lbsPerDay, 1)} lb`
      : `${round(raw.gramsPerDay)} g`
    : feed
      ? showCups || cupMode
        ? `${round(dayCups!, 1)} ${strings.cupsDay}`
        : `${round(feed.gramsPerDay)} ${strings.gramsDay}`
      : null;
  const altValue = feed
    ? showCups || cupMode
      ? `${round(feed.gramsPerDay)} ${strings.gramsDay}`
      : `${round(dayCups!, 1)} ${strings.cupsDay}`
    : null;

  const mealsToShow = feed ? Math.max(1, number(meals) || 2) : 0;
  const mealGrams = feed
    ? Array.from({ length: mealsToShow }, (_, i) => round(feed.gramsPerMeal))
    : [];
  const mealCups = feed ? round(feed.cupsPerMeal, 2) : 0;

  // Export: the plan as a small CSV the visitor keeps. Every download is
  // reported to the site's own event log (POST /api/_site/events → D1).
  const downloadPlan = () => {
    if (!result) return;
    const unitLabel = unit === "kg" ? strings.kg : strings.lb;
    const rows: (string | number)[][] = [
      ["field", "value"],
      ["tool", CAPABILITY[mode]],
      ["weight", `${weight} ${unitLabel}`],
    ];
    if (mode === "adult" || mode === "raw") rows.push(["activity_multiplier", factor]);
    if (mode === "puppy") rows.push(["age_months", ageMonths]);
    if (mode === "cat") rows.push(["stage_factor", stage], ["lifestyle_factor", space]);
    if (mode !== "raw") {
      rows.push(["food_energy", `${energy} ${energyUnit}`]);
      if (energyUnit === "kcal/kg") rows.push(["cup_weight_g", cupGrams]);
      rows.push(["meals_per_day", meals]);
    }
    if (mode === "adult") rows.push(["days_of_food", days]);
    // Weight-loss preset: the plan's two weights both land in the CSV.
    if (mode === "adult" && presetApplied && number(targetWeight) > 0) {
      rows.push(["target_weight", `${targetWeight} ${unitLabel}`]);
    }
    if (feed) {
      rows.push(
        ["rer_kcal_day", round(feed.rerKcal)],
        ["daily_kcal", round(feed.dailyKcal)],
        ["grams_per_day", round(feed.gramsPerDay)],
        ["cups_per_day", round(feed.cupsPerDay, 2)],
        ["oz_per_day", round(feed.ozPerDay, 1)],
        ["grams_per_meal", round(feed.gramsPerMeal)],
        ["cups_per_meal", mealCups],
      );
      if (mode === "adult") rows.push(["grams_total", round(feed.gramsTotal)]);
    }
    if (raw) {
      rows.push(
        ["grams_per_day", round(raw.gramsPerDay)],
        ["lbs_per_day", round(raw.lbsPerDay, 2)],
        ...raw.parts.map((p) => [p.label.toLowerCase().replace(/\s+/g, "_"), `${p.pct}% / ${p.grams} g`] as (string | number)[]),
      );
    }
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${CAPABILITY[mode]}-plan.csv`;
    // Report before the click: the beacon is queued first, so the download
    // is always in the event log even if the click is interrupted.
    track("export", { tool: CAPABILITY[mode], format: "csv" });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="tool-card" id={id} data-tool="feeding" data-state={result ? "result" : error ? "validation_error" : "idle"} data-capability={CAPABILITY[mode]} data-operation="tool-spec">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <div className="grid">
          {mode === "puppy" ? (
            <>
              <Field label={strings.adultWeight} hint={strings.puppyWeightHint} aside={
                <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)} aria-label={strings.unit} name="puppy-unit" data-tool-input="puppy-unit">
                  <option value="kg">{strings.kg}</option>
                  <option value="lb">{strings.lb}</option>
                </select>
              }>
                <input
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  name="puppy-adult-weight" data-tool-input="puppy-adult-weight"
                  aria-label={strings.adultWeight}
                />
              </Field>
              <Field label={strings.puppyAge}>
                <input
                  inputMode="numeric"
                  value={ageMonths}
                  onChange={(e) => setAgeMonths(e.target.value)}
                  name="puppy-age" data-tool-input="puppy-age"
                  aria-label={strings.puppyAge}
                />
              </Field>
            </>
          ) : (
            <>
              <Field
                label={mode === "adult" && presetApplied ? strings.currentWeight : strings.weight}
                hint={mode === "adult" && presetApplied ? strings.currentWeightHint : mode === "cat" ? strings.catWeightHint : strings.weightHint}
                aside={
                  <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)} aria-label={strings.unit} name={`${prefix}-unit`} data-tool-input={`${prefix}-unit`}>
                    <option value="kg">{strings.kg}</option>
                    <option value="lb">{strings.lb}</option>
                  </select>
                }
              >
                <input
                  inputMode="decimal"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  name={`${prefix}-weight`}
                  data-tool-input={`${prefix}-weight`}
                  aria-label={mode === "adult" && presetApplied ? strings.currentWeight : strings.weight}
                />
              </Field>
              {mode === "adult" && presetApplied && (
                <Field label={strings.targetWeight} hint={strings.targetWeightHint}>
                  <input
                    inputMode="decimal"
                    value={targetWeight}
                    onChange={(e) => setTargetWeight(e.target.value)}
                    name="dog-target-weight" data-tool-input="dog-target-weight"
                    aria-label={strings.targetWeight}
                  />
                </Field>
              )}
            </>
          )}

          {(mode === "adult" || mode === "raw") && (
            <Field label={strings.dogActivity}>
              <select value={factor} onChange={(e) => setFactor(e.target.value)} aria-label={strings.dogActivity} name={`${prefix}-activity`} data-tool-input={`${prefix}-activity`}>
                {(mode === "adult" ? ACTIVITY_OPTIONS : RAW_ACTIVITY_OPTIONS).map((o) => (
                  <option key={o.key} value={String(o.value)}>
                    {strings[o.key]}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {mode === "cat" && (
            <>
              <Field label={strings.catStage}>
                <select value={stage} onChange={(e) => setStage(e.target.value)} aria-label={strings.catStage} name="cat-stage" data-tool-input="cat-stage">
                  {STAGE_OPTIONS.map((o) => (
                    <option key={o.label} value={String(o.value)}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={strings.catLifestyle} hidden={!moreOpen}>
                <select value={space} onChange={(e) => setSpace(e.target.value)} aria-label={strings.catLifestyle} name="cat-space" data-tool-input="cat-space">
                  <option value="1.0">{strings.indoor}</option>
                  <option value="1.2">{strings.outdoor}</option>
                </select>
              </Field>
            </>
          )}

          {mode === "raw" ? (
            <Field label={strings.rawModel}>
              <select value={model} onChange={(e) => setModel(e.target.value as RawModel)} aria-label={strings.rawModel} name="raw-model" data-tool-input="raw-model">
                <option value="pmr">{strings.pmr}</option>
                <option value="barf">{strings.barf}</option>
              </select>
            </Field>
          ) : (
            <Field label={strings.energy} hint={strings.energyHint} aside={
              <select
                value={energyUnit}
                onChange={(e) => setEnergyUnit(e.target.value as EnergyUnit)}
                aria-label={strings.energyUnit}
                name={`${prefix}-energy-unit`} data-tool-input={`${prefix}-energy-unit`}
              >
                <option value="kcal/kg">{strings.perKg}</option>
                <option value="kcal/cup">{strings.perCup}</option>
              </select>
            }>
              <input inputMode="numeric" value={energy} onChange={(e) => setEnergy(e.target.value)} name={`${prefix}-energy`} data-tool-input={`${prefix}-energy`} aria-label={strings.energy} />
            </Field>
          )}

          {mode === "raw" && (
            <Field label={strings.rawDensity}>
              <input inputMode="numeric" value={density} onChange={(e) => setDensity(e.target.value)} name="raw-density" data-tool-input="raw-density" aria-label={strings.rawDensity} />
            </Field>
          )}
          {mode !== "raw" && energyUnit === "kcal/kg" && (
            <Field label={strings.cupWeight} hint={strings.cupWeightHint} hidden={!moreOpen}>
              <input inputMode="numeric" value={cupGrams} onChange={(e) => setCupGrams(e.target.value)} name={`${prefix}-cup-size`} data-tool-input={`${prefix}-cup-size`} aria-label={strings.cupWeight} />
            </Field>
          )}
          {mode !== "raw" && (
            <Field label={strings.meals} hidden={!moreOpen}>
              <select value={meals} onChange={(e) => setMeals(e.target.value)} aria-label={strings.meals} name={`${prefix}-meals`} data-tool-input={`${prefix}-meals`}>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={String(n)}>
                    {n}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {mode === "adult" && (
            <Field label={strings.daysSupply} hidden={!moreOpen}>
              <input inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} name="dog-days" data-tool-input="dog-days" aria-label={strings.daysSupply} />
            </Field>
          )}
        </div>

        <div className="capability-actions">
          {/* P17: never refuse or grey out an input the tool can read —
              weight 0 or empty stays a normal pressable button and run()
              shows the warning itself. */}
          <button type="submit" className="btn-primary">
            {result ? strings.recalculate : strings.calculate}
          </button>
          <span className="ready-hint">{strings.privacyLine}</span>
          {mode === "adult" && (
            <button
              type="button"
              className="chip"
              hidden={!moreOpen && number(factor) !== 0.8}
              aria-pressed={number(factor) === 0.8}
              onClick={applyWeightLossPreset}
              data-tool-input="dog-weight-loss-preset"
            >
              {strings.weightLossPreset}
            </button>
          )}
          {mode !== "raw" && (
            <button type="button" className="more-options" aria-expanded={moreOpen} onClick={() => setMoreOpen(!moreOpen)}>
              {strings.moreOptions}
            </button>
          )}
        </div>
      </form>

      {mode === "adult" && (
        <p className="tool-guide-link">
          <a href="/how-much-to-feed-my-dog/">{strings.guideLink}</a>
        </p>
      )}

      {error && !result && (
        <p className="error-line" role="status" aria-live="polite" data-tool-output="feeding-error">
          {error}
        </p>
      )}

      {r && (
        <div className="readout" data-tool-output="feeding-result" aria-live="polite">
          {feed && (
            <div className="chain">
              <span>
                {strings.rerLabel} {Math.round(feed.rerKcal)} kcal
              </span>
              <span>→ {Math.round(feed.dailyKcal)} {strings.perDay}</span>
              {feed.factor ? <span>× {feed.factor}</span> : null}
            </div>
          )}
          {raw && (
            <div className="chain">
              <span>
                {strings.rerLabel} {Math.round(raw.rerKcal)} kcal
              </span>
              <span>→ {Math.round(raw.dailyKcal)} {strings.perDay}</span>
            </div>
          )}
          <div className="big">{bigValue}</div>
          {altValue && (
            <div className="alt-unit">
              <button type="button" className="unit-toggle" aria-pressed={showCups} onClick={() => setShowCups(!showCups)}>
                {showCups ? strings.showGrams : strings.showCups}
              </button>{" "}
              {altValue}
            </div>
          )}

          {raw ? (
            <>
              <div className="portion-bar" aria-hidden="true">
                {raw.parts.map((p) => (
                  <span key={p.label} style={{ width: `${p.pct}%` }} />
                ))}
              </div>
              <dl className="raw-parts">
                {raw.parts.map((p) => (
                  <div key={p.label}>
                    <dt>{p.label}</dt>
                    <dd>
                      {round(p.grams)} g ({round(p.grams / 28.3495, 1)} {strings.inOz})
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="disclaimer">{strings.rawDisclaimer}</p>
            </>
          ) : (
            <>
              <p className="bar-label">{strings.portionBarLabel}</p>
              <div className="portion-bar" aria-hidden="true">
                {mealGrams.map((g, i) => (
                  <span key={i}>{g} g</span>
                ))}
              </div>
              <ul className="meal-list">
                {mealGrams.map((g, i) => (
                  <li key={i}>
                    {strings.mealNames[i] ?? strings.mealNames.at(-1)}: {cupMode ? `${mealCups} cups` : `${g} g`} ({cupMode ? `${round(feed!.gramsPerMeal)} g` : `${mealCups} cups`})
                  </li>
                ))}
              </ul>
              {mode === "adult" && (
                <p className="supply">
                  {round(feed!.gramsTotal)} g {strings.forDays.replace("{days}", String(number(days) || 7))}
                </p>
              )}
              <p className="disclaimer">{mode === "puppy" ? strings.puppyDisclaimer : mode === "cat" ? strings.catDisclaimer : strings.disclaimer}</p>
            </>
          )}
          {presetApplied && mode === "adult" && number(factor) === 0.8 && (
            <p className="hint-line" data-tool-hint="preset">
              {strings.presetApplied}
            </p>
          )}
          {uncertainty && (
            <p className="hint-line" role="status" aria-live="polite" data-tool-hint="uncertainty">
              {uncertainty}
            </p>
          )}
          <p className="treats-line">{strings.treats}</p>
          <button type="button" className="download-plan" onClick={downloadPlan}>
            {strings.downloadPlan}
          </button>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  hint,
  hidden,
  aside,
  children,
}: {
  label: string;
  hint?: string;
  hidden?: boolean;
  aside?: ReactElement<{ "aria-label"?: string }>;
  children: ReactNode;
}) {
  const id = useId();
  const hintId = useId();
  const child = Children.only(children) as ReactElement<{ id?: string; "aria-describedby"?: string }>;
  const control = cloneElement(child, hint ? { id, "aria-describedby": hintId } : { id });
  return (
    <div className="field" hidden={hidden}>
      <label htmlFor={id}>{label}</label>
      {aside ? (
        <div className="ss-field-control">
          {control}
          {aside}
        </div>
      ) : (
        control
      )}
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
