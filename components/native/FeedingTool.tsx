"use client";

// One feeding instrument, shared by the home page (life-stage ticks, the
// feed-dog spec) and the puppy and cat pages (fixed to their own spec).
// The DOM contract QA drives on every spec:
//   root section: data-capability={spec id} data-operation="tool-spec" data-state
//   every control: data-tool-input={spec input id}; the ticks carry it on the
//     radiogroup of real radio inputs whose values equal the sample values
//   ONE data-tool-output element holds the whole result, or the error line
//   the primary button carries data-jtbd-action; until it is ready it keeps
//     its shape and hue at lowered contrast with aria-disabled and a label
//     naming the missing field
// Each field opens at the first acceptance sample's value, so the example
// runs on the first click. Opening the page computes nothing.

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  calcAdult,
  calcCat,
  calcPuppy,
  type CatStage,
  type EnergyUnit,
  type FeedingResult,
} from "../../lib/feeding";
import type { FeedingStrings } from "../../lib/ui-strings";

type Mode = "adult" | "puppy" | "cat";
type Variant = "home" | "puppy" | "cat";

type FieldState = {
  weight: string;
  unit: "kg" | "lb";
  ageMonths: string;
  stage: CatStage;
  activity: string;
  energy: string;
  energyUnit: EnergyUnit;
  meals: string;
  days: string;
};

// Opening values = the first acceptance sample of each tool.
const DEFAULTS: Record<Mode, FieldState> = {
  adult: { weight: "10", unit: "kg", ageMonths: "5", stage: "adult", activity: "1.6", energy: "350", energyUnit: "kcal_cup", meals: "2", days: "30" },
  puppy: { weight: "20", unit: "kg", ageMonths: "5", stage: "adult", activity: "1.6", energy: "3650", energyUnit: "kcal_kg", meals: "3", days: "30" },
  cat: { weight: "4", unit: "kg", ageMonths: "5", stage: "adult", activity: "1.2", energy: "4000", energyUnit: "kcal_kg", meals: "2", days: "30" },
};

type ActivityKey = "weightLoss" | "neuteredAdult" | "moderatelyActive" | "active" | "working";
const ACTIVITY: { value: string; key: ActivityKey }[] = [
  { value: "1.2", key: "weightLoss" },
  { value: "1.4", key: "neuteredAdult" },
  { value: "1.6", key: "moderatelyActive" },
  { value: "1.8", key: "active" },
  { value: "2.0", key: "working" },
];

type CatActivityKey = "catActNeuteredIndoor" | "catActIndoorActive" | "catActOutdoor" | "catActIntact";
const CAT_ACTIVITY: { value: string; key: CatActivityKey }[] = [
  { value: "1.2", key: "catActNeuteredIndoor" },
  { value: "1.4", key: "catActIndoorActive" },
  { value: "1.6", key: "catActOutdoor" },
  { value: "2.0", key: "catActIntact" },
];

const KG_PER_LB = 1 / 2.2046226218;

const num = (v: string): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const fig = (v: number): string => v.toLocaleString("en-US", { maximumFractionDigits: 2 });
const whole = (v: number): string => Math.round(v).toLocaleString("en-US");
const trimNum = (v: number): string => String(Number(v.toFixed(2)));

export default function FeedingTool({
  strings,
  variant = "home",
  id,
}: {
  strings: FeedingStrings;
  variant?: Variant;
  id: string;
}) {
  const [mode, setMode] = useState<Mode>(
    variant === "puppy" ? "puppy" : variant === "cat" ? "cat" : "adult"
  );
  const [fields, setFields] = useState<FieldState>(
    variant === "puppy" ? DEFAULTS.puppy : variant === "cat" ? DEFAULTS.cat : DEFAULTS.adult
  );
  const [result, setResult] = useState<FeedingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const weightRef = useRef<HTMLInputElement>(null);
  const ageRef = useRef<HTMLInputElement>(null);
  const energyRef = useRef<HTMLInputElement>(null);

  const isPuppy = mode === "puppy";
  const isCat = mode === "cat";
  const weight = num(fields.weight);
  const age = num(fields.ageMonths);
  const energy = num(fields.energy);
  const meals = num(fields.meals);
  const days = num(fields.days);
  const ready = isPuppy ? age > 0 && weight > 0 && energy > 0 : weight > 0 && energy > 0;

  const setField = <K extends keyof FieldState>(k: K, v: FieldState[K]) =>
    setFields((f) => ({ ...f, [k]: v }));

  const switchMode = (m: Mode) => {
    setMode(m);
    setFields(DEFAULTS[m]);
    setResult(null);
    setError(null);
  };

  const validate = (): string | null => {
    if (isPuppy) {
      if (age <= 0 || age > 24) return strings.errorAge;
      if (weight <= 0) return strings.errorAdultWeight;
    } else if (weight <= 0) {
      return strings.errorWeight;
    }
    if (energy <= 0) return strings.errorEnergy;
    if (meals < 1 || meals > 8) return strings.errorMeals;
    return null;
  };

  const notReadyLabel = (): string => {
    if (isPuppy) {
      if (age <= 0) return strings.notReadyAge;
      if (weight <= 0) return strings.notReadyPuppyWeight;
    } else if (weight <= 0) {
      return isCat ? strings.notReadyCatWeight : strings.notReadyWeight;
    }
    return strings.notReadyEnergy;
  };

  // The tool only warns when a value looks out of range; it never refuses a
  // number it can compute (the label band is a caution, not a gate).
  const warning = (): string | null => {
    const kgOf = (v: number) => (fields.unit === "lb" ? v * KG_PER_LB : v);
    if (isPuppy) {
      if (age > 0 && age < 4) return strings.hintPuppyYoung;
      if (age > 12) return strings.hintPuppyNearAdult;
      const kg = kgOf(weight);
      if (kg > 0 && (kg < 1 || kg > 90)) return strings.hintWeightRange;
      return null;
    }
    if (energy > 0) {
      const inBand =
        fields.energyUnit === "kcal_kg"
          ? energy >= 3000 && energy <= 4500
          : energy >= 300 && energy <= 450;
      if (!inBand) return strings.hintEnergyUnusual;
    }
    const kg = kgOf(weight);
    if (kg > 0) {
      if (isCat && (kg < 1 || kg > 12)) return strings.hintCatWeightRange;
      if (!isCat && (kg < 1 || kg > 90)) return strings.hintWeightRange;
    }
    if (mode === "adult" && fields.activity === "1.2") return strings.hintWeightLoss;
    return null;
  };

  const compute = (): FeedingResult => {
    const label = { energy, energyUnit: fields.energyUnit };
    if (isPuppy) {
      return calcPuppy({ ageMonths: age, adultWeight: weight, unit: fields.unit, label, meals: meals || 3 });
    }
    if (isCat) {
      return calcCat({ weight, unit: fields.unit, stage: fields.stage, activityFactor: num(fields.activity), label, meals: meals || 2 });
    }
    return calcAdult({ weight, unit: fields.unit, factor: num(fields.activity), label, meals: meals || 2, days: days || 30 });
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setResult(null);
      setError(err);
      if (isPuppy && age <= 0) ageRef.current?.focus();
      else if (weight <= 0) weightRef.current?.focus();
      else energyRef.current?.focus();
      return;
    }
    setError(null);
    setResult(compute());
  };

  const downloadCsv = () => {
    if (!result) return;
    const rows = [
      "figure,value",
      `RER kcal,${Math.round(result.rer)}`,
      `kcal per day,${Math.round(result.dailyKcal)}`,
      `grams per day,${Math.round(result.gramsPerDay)}`,
      `cups per day,${trimNum(result.cupsPerDay)}`,
      `grams per meal,${Math.round(result.gramsPerMeal)}`,
      `cups per meal,${trimNum(result.cupsPerMeal)}`,
    ];
    if (result.days > 0) rows.push(`grams for ${result.days} days,${Math.round(result.gramsTotal)}`);
    const blob = new Blob([rows.join("\n") + "\n"], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "feeding-plan.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const capability = variant === "puppy" ? "feed-puppy" : variant === "cat" ? "feed-cat" : "feed-dog";
  const dataState = result ? "result" : error ? "error" : "idle";
  const planLabel = isPuppy ? strings.puppyPlanLabel : isCat ? strings.catPlanLabel : strings.planLabel;
  const disclaimer = isPuppy ? strings.puppyDisclaimer : isCat ? strings.catDisclaimer : strings.disclaimer;
  const warn = warning();
  const supplyMain =
    result && result.gramsTotal >= 1000
      ? `${fig(Number((result.gramsTotal / 1000).toFixed(1)))} kg`
      : result
        ? `${whole(result.gramsTotal)} g`
        : "";

  return (
    <section
      className="ss-tool"
      id={id}
      data-capability={capability}
      data-operation="tool-spec"
      data-state={dataState}
      aria-label={isPuppy ? strings.toolPuppy : isCat ? strings.toolCat : strings.toolDog}
    >
      <form noValidate onSubmit={onSubmit}>
        {variant === "home" && (
          <div className="ss-modes" role="radiogroup" aria-label={strings.modeGroupLabel} data-tool-input="life-stage">
            {(["adult", "puppy", "cat"] as Mode[]).map((m) => (
              <label className="ss-mode" key={m}>
                <input
                  type="radio"
                  className="ss-mode-input"
                  name="life-stage"
                  value={m}
                  checked={mode === m}
                  onChange={() => switchMode(m)}
                />
                <span>{strings.modes[m]}</span>
              </label>
            ))}
          </div>
        )}
        <div className="ss-fields" data-columns="2">
          {isPuppy ? (
            <>
              <div className="ss-field ss-half">
                <label className="ss-field-label" htmlFor={`${id}-age`}>
                  {strings.puppyAge}
                </label>
                <input
                  ref={ageRef}
                  id={`${id}-age`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={24}
                  step={1}
                  value={fields.ageMonths}
                  onChange={(e) => setField("ageMonths", e.target.value)}
                  name="age-months"
                  data-tool-input="age-months"
                />
                <p className="ss-field-hint">{strings.puppyAgeHint}</p>
              </div>
              <div className="ss-field ss-half">
                <label className="ss-field-label" htmlFor={`${id}-weight`}>
                  {strings.adultWeight}
                </label>
                <div className="ss-field-control">
                  <input
                    ref={weightRef}
                    id={`${id}-weight`}
                    type="number"
                    inputMode="decimal"
                    min={0.5}
                    step={0.1}
                    value={fields.weight}
                    onChange={(e) => setField("weight", e.target.value)}
                    name="expected-adult-weight"
                    data-tool-input="expected-adult-weight"
                  />
                  <select
                    aria-label={strings.unit}
                    value={fields.unit}
                    onChange={(e) => setField("unit", e.target.value === "lb" ? "lb" : "kg")}
                    name="unit"
                    data-tool-input="unit"
                  >
                    <option value="lb">{strings.lb}</option>
                    <option value="kg">{strings.kg}</option>
                  </select>
                </div>
                <p className="ss-field-hint">{strings.puppyWeightHint}</p>
              </div>
            </>
          ) : (
            <div className="ss-field ss-half">
              <label className="ss-field-label" htmlFor={`${id}-weight`}>
                {strings.weight}
              </label>
              <div className="ss-field-control">
                <input
                  ref={weightRef}
                  id={`${id}-weight`}
                  type="number"
                  inputMode="decimal"
                  min={0.5}
                  step={0.1}
                  value={fields.weight}
                  onChange={(e) => setField("weight", e.target.value)}
                  name="ideal-weight"
                  data-tool-input="ideal-weight"
                />
                <select
                  aria-label={strings.unit}
                  value={fields.unit}
                  onChange={(e) => setField("unit", e.target.value === "lb" ? "lb" : "kg")}
                  name="unit"
                  data-tool-input="unit"
                >
                  <option value="lb">{strings.lb}</option>
                  <option value="kg">{strings.kg}</option>
                </select>
              </div>
              <p className="ss-field-hint">{isCat ? strings.catWeightHint : strings.weightHint}</p>
            </div>
          )}
          {variant === "cat" && (
            <div className="ss-field ss-half">
              <label className="ss-field-label" htmlFor={`${id}-stage`}>
                {strings.catStage}
              </label>
              <select
                id={`${id}-stage`}
                value={fields.stage}
                onChange={(e) => setField("stage", e.target.value as CatStage)}
                name="life-stage"
                data-tool-input="life-stage"
              >
                <option value="kitten">{strings.catStageKitten}</option>
                <option value="adult">{strings.catStageAdult}</option>
                <option value="senior">{strings.catStageSenior}</option>
              </select>
            </div>
          )}
          {!isPuppy && (
            <div className="ss-field ss-half">
              <label className="ss-field-label" htmlFor={`${id}-activity`}>
                {isCat ? strings.catLifestyle : strings.dogActivity}
              </label>
              <select
                id={`${id}-activity`}
                value={fields.activity}
                onChange={(e) => setField("activity", e.target.value)}
                name="activity"
                data-tool-input="activity"
              >
                {(isCat ? CAT_ACTIVITY : ACTIVITY).map((o) => (
                  <option key={o.value} value={o.value}>
                    {strings[o.key]}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="ss-field ss-half">
            <label className="ss-field-label" htmlFor={`${id}-energy`}>
              {strings.energy}
            </label>
            <div className="ss-field-control">
              <input
                ref={energyRef}
                id={`${id}-energy`}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={fields.energy}
                onChange={(e) => setField("energy", e.target.value)}
                name="label-energy"
                data-tool-input="label-energy"
              />
              <select
                aria-label={strings.energyUnit}
                value={fields.energyUnit}
                onChange={(e) => setField("energyUnit", e.target.value === "kcal_kg" ? "kcal_kg" : "kcal_cup")}
                name="energy-unit"
                data-tool-input="energy-unit"
              >
                <option value="kcal_cup">{strings.perCup}</option>
                <option value="kcal_kg">{strings.perKg}</option>
              </select>
            </div>
            <p className="ss-field-hint">{fields.energyUnit === "kcal_kg" ? strings.energyHintKg : strings.energyHint}</p>
          </div>
        </div>
        {warn && (
          <p className="ss-warn" role="status">
            {warn}
          </p>
        )}
        <div className="ss-actions">
          <button type="submit" className="ss-primary" aria-disabled={!ready || undefined} data-jtbd-action>
            {ready ? strings.calculate : notReadyLabel()}
          </button>
          <span className="ss-ready-hint" aria-hidden={ready ? "true" : undefined}>
            {ready ? "" : strings.privacyLine}
          </span>
        </div>
        <details className="ss-tool-more">
          <summary>{strings.moreOptions}</summary>
          <div className="ss-fields ss-fields-more" data-columns="2">
            <div className="ss-field ss-half">
              <label className="ss-field-label" htmlFor={`${id}-meals`}>
                {strings.meals}
              </label>
              <input
                id={`${id}-meals`}
                type="number"
                inputMode="numeric"
                min={1}
                max={8}
                step={1}
                value={fields.meals}
                onChange={(e) => setField("meals", e.target.value)}
                name="meals-per-day"
                data-tool-input="meals-per-day"
              />
            </div>
            {mode === "adult" && (
              <div className="ss-field ss-half">
                <label className="ss-field-label" htmlFor={`${id}-days`}>
                  {strings.days}
                </label>
                <input
                  id={`${id}-days`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={365}
                  step={1}
                  value={fields.days}
                  onChange={(e) => setField("days", e.target.value)}
                  name="food-for-days"
                  data-tool-input="food-for-days"
                />
              </div>
            )}
          </div>
        </details>
      </form>
      <div className="ss-readout" data-tool-output aria-live="polite">
        {error && <p className="error-line">{error}</p>}
        {result && (
          <div className="ss-result">
            <p className="ss-plan-label">{planLabel}</p>
            <p className="ss-plan-kcal">
              <strong>{whole(result.dailyKcal)}</strong> {strings.perDay}
            </p>
            <p className="ss-plan-rer">
              {strings.rerLabel} {whole(result.rer)} kcal × {trimNum(result.factor)}
              {isPuppy ? ` ${strings.growthFactor}` : ""} → {whole(result.dailyKcal)}
            </p>
            <dl className="ss-figures">
              <div className="ss-figure">
                <dt>{strings.gramsDay}</dt>
                <dd>{whole(result.gramsPerDay)} g</dd>
              </div>
              <div className="ss-figure">
                <dt>{strings.cupsDay}</dt>
                <dd>{fig(result.cupsPerDay)}</dd>
              </div>
              <div className="ss-figure">
                <dt>{strings.perMeal}</dt>
                <dd>
                  {whole(result.gramsPerMeal)} g · {fig(result.cupsPerMeal)}
                </dd>
              </div>
              {result.days > 0 && (
                <div className="ss-figure">
                  <dt>{strings.supply}</dt>
                  <dd>
                    {supplyMain} {strings.daysSupply.replace("{days}", String(result.days))}
                  </dd>
                </div>
              )}
            </dl>
            <div className="ss-portions" aria-hidden="true">
              {Array.from({ length: Math.min(result.meals, 8) }, (_, i) => (
                <div className="ss-portion" key={i}>
                  <span className="ss-portion-name">{strings.mealNames[i] ?? `Meal ${i + 1}`}</span>
                  <span className="ss-portion-g">{whole(result.gramsPerMeal)} g</span>
                </div>
              ))}
            </div>
            <p className="ss-plan-note">{strings.treats}</p>
            {fields.energyUnit === "kcal_cup" && <p className="ss-plan-note">{strings.cupNote}</p>}
            <p className="ss-plan-note ss-plan-privacy">{disclaimer}</p>
            <button type="button" className="ss-csv" onClick={downloadCsv}>
              {strings.downloadPlan}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
