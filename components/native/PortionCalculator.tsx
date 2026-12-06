"use client";

// Four independently mounted calculators (adult dog, puppy, cat, raw ratio).
// Each surface owns its state, its element ids (a per-surface prefix keeps
// ids unique in the document) and its data-capability; the plan's spec input
// ids stay on data-tool-input so tests and keyboards reach them.

import { useRef, useState } from "react";
import {
  ACTIVITY_OPTIONS,
  CAT_ACTIVITY_OPTIONS,
  CAT_STAGE_OPTIONS,
  GROWTH_FACTORS,
  MONTH_OPTIONS,
  adultPortions,
  catPortions,
  fmt,
  fmtCups,
  puppyPortions,
  rawShares,
} from "@/lib/feedmath";
import type { UIText } from "@/lib/ui-strings";
import type { Portion } from "@/lib/feedmath";

type DogResultData = { portion: Portion; perKg: boolean };
type RawResultData = { shares: ReturnType<typeof rawShares>; kcal: number };

function val(root: HTMLElement | null, id: string): string {
  const el = root?.querySelector(`#${id}`) as HTMLInputElement | HTMLSelectElement | undefined;
  return el ? el.value : "";
}

function resetFields(root: HTMLElement | null) {
  root?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select").forEach((el) => {
    if (el instanceof HTMLSelectElement) {
      const def = Array.from(el.options).find((o) => o.defaultSelected);
      if (def) el.value = def.value;
    } else el.value = el.defaultValue;
  });
}

function CalcActions({
  ready,
  notReadyLabel,
  text,
  onCalc,
  onReset,
}: {
  ready: boolean;
  notReadyLabel: string;
  text: UIText;
  onCalc: () => void;
  onReset: () => void;
}) {
  return (
    <div className="capability-actions">
      <button
        type="button"
        className="calculate primary"
        data-jtbd-action="calculate"
        data-operation="calculate"
        aria-disabled={!ready}
        data-ready={ready}
        onClick={onCalc}
      >
        {ready ? text.calculate : notReadyLabel}
      </button>
      <button type="button" className="calculate secondary" data-jtbd-action="reset" onClick={onReset}>
        {text.reset}
      </button>
    </div>
  );
}

function LiveLine({ text, error, result }: { text: UIText; error: string | null; result: DogResultData | RawResultData | null }) {
  return (
    <p aria-live="polite" className="visually-hidden">
      {error
        ? error
        : result
          ? "portion" in result
            ? `${fmt(result.portion.mer)} kcal per day`
            : `${fmt(result.shares[0].grams)} grams muscle meat`
          : ""}
    </p>
  );
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

/* ---------------- Adult dog ---------------- */

export function AdultCalculator({ text }: { text: UIText }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<DogResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The surface mounts with a worked example (22 lb dog, 3800 kcal/kg bag),
  // so the opening Calculate press runs; refresh() keeps this in step with
  // the fields after any edit or reset.
  const [ready, setReady] = useState(true);

  function refresh() {
    setReady(Number(val(rootRef.current, "ad-weight")) > 0 && Number(val(rootRef.current, "ad-kcal")) > 0);
  }

  function compute() {
    setError(null);
    const w = Number(val(rootRef.current, "ad-weight"));
    const k = Number(val(rootRef.current, "ad-kcal"));
    if (!(w > 0)) {
      setError(text.errWeight);
      return;
    }
    if (!(k > 0)) {
      setError(text.errKcal);
      return;
    }
    const perKgBool = val(rootRef.current, "ad-kcal-mode") === "1000";
    setResult({
      perKg: perKgBool,
      portion: adultPortions({
        weight: w,
        lb: val(rootRef.current, "ad-unit") !== "1",
        activity: Number(val(rootRef.current, "ad-activity")),
        kcal: k,
        perKg: perKgBool,
        meals: Math.max(1, Math.round(Number(val(rootRef.current, "ad-meals")) || 2)),
        days: Math.max(1, Math.round(Number(val(rootRef.current, "ad-days")) || 30)),
      }),
    });
  }

  const state = error ? "error" : result ? "success" : "idle";
  return (
    <div
      ref={rootRef}
      className="tool-card"
      role="group"
      aria-label={text.toolLabel}
      data-state={state}
      data-capability="adult-dog-portions"
      data-operation="calculate"
      onChange={refresh}
    >
      <div className="field-grid">
        <Field id="ad-weight" label={text.idealWeight}>
          <div className="inline">
            <input
              id="ad-weight"
              name="ad-weight"
              data-tool-input="weight"
              type="number"
              min="0"
              step="0.1"
              defaultValue="22"
              placeholder={text.weightExample}
            />
            <select id="ad-unit" name="ad-unit" data-tool-input="unit" aria-label={text.weightUnit} defaultValue="2.2046">
              <option value="2.2046">{text.lb}</option>
              <option value="1">{text.kg}</option>
            </select>
          </div>
        </Field>
        <Field id="ad-activity" label={text.activityLabel}>
          <select id="ad-activity" name="ad-activity" data-tool-input="activity" defaultValue="1.6">
            {ACTIVITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="ad-kcal" label={text.caloriesOnBag} hint={text.bagHint}>
          <div className="inline">
            <input
              id="ad-kcal"
              name="ad-kcal"
              data-tool-input="kcal"
              type="number"
              min="0"
              defaultValue="3800"
              placeholder={text.kcalExample}
            />
            <select id="ad-kcal-mode" name="ad-kcal-mode" data-tool-input="kcal-mode" aria-label={text.labelUnit} defaultValue="1000">
              <option value="1000">{text.kcalPerKg}</option>
              <option value="1">{text.kcalPerCup}</option>
            </select>
          </div>
        </Field>
      </div>
      <div className="field-row">
        <Field id="ad-meals" label={text.mealsPerDay}>
          <input id="ad-meals" name="ad-meals" data-tool-input="meals" type="number" min="1" defaultValue="2" />
        </Field>
        <Field id="ad-days" label={text.daysOfFood}>
          <input id="ad-days" name="ad-days" data-tool-input="days" type="number" min="1" defaultValue="30" />
        </Field>
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <CalcActions
        ready={ready}
        notReadyLabel={text.calculateNotReady}
        text={text}
        onCalc={compute}
        onReset={() => {
          setResult(null);
          setError(null);
          resetFields(rootRef.current);
          refresh();
        }}
      />
      <LiveLine text={text} error={error} result={result} />
      {result && <DogResult result={result} text={text} cat={false} />}
    </div>
  );
}

/* ---------------- Puppy ---------------- */

export function PuppyCalculator({ text }: { text: UIText }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [months, setMonths] = useState("3");
  const [result, setResult] = useState<DogResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Mounted with a worked example (22 lb expected adult, 3800 kcal/kg bag).
  const [ready, setReady] = useState(true);

  function refresh() {
    setMonths(val(rootRef.current, "pu-months") || "3");
    setReady(Number(val(rootRef.current, "pu-adult-weight")) > 0 && Number(val(rootRef.current, "pu-kcal")) > 0);
  }

  function compute() {
    setError(null);
    const w = Number(val(rootRef.current, "pu-adult-weight"));
    const k = Number(val(rootRef.current, "pu-kcal"));
    if (!(w > 0)) {
      setError(text.errWeight);
      return;
    }
    if (!(k > 0)) {
      setError(text.errKcal);
      return;
    }
    const perKgBool = val(rootRef.current, "pu-kcal-mode") === "1000";
    setResult({
      perKg: perKgBool,
      portion: puppyPortions({
        adultWeight: w,
        lb: val(rootRef.current, "pu-unit") !== "1",
        months: Number(val(rootRef.current, "pu-months")),
        kcal: k,
        perKg: perKgBool,
        meals: Math.max(1, Math.round(Number(val(rootRef.current, "pu-meals")) || 2)),
      }),
    });
  }

  const state = error ? "error" : result ? "success" : "idle";
  return (
    <div
      ref={rootRef}
      className="tool-card"
      role="group"
      aria-label={text.puppyTitle}
      data-state={state}
      data-capability="puppy-portions"
      data-operation="calculate"
      onChange={refresh}
    >
      <div className="field-grid">
        <Field id="pu-adult-weight" label={text.puppyAdultWeight}>
          <div className="inline">
            <input
              id="pu-adult-weight"
              name="pu-adult-weight"
              data-tool-input="p-adult-weight"
              type="number"
              min="0"
              step="0.1"
              defaultValue="22"
              placeholder={text.weightExample}
            />
            <select id="pu-unit" name="pu-unit" data-tool-input="unit" aria-label={text.weightUnit} defaultValue="2.2046">
              <option value="2.2046">{text.lb}</option>
              <option value="1">{text.kg}</option>
            </select>
          </div>
        </Field>
        <Field id="pu-months" label={text.puppyMonths} hint={text.growthHint.replace("{x}", GROWTH_FACTORS[months].toFixed(1))}>
          <select id="pu-months" data-tool-input="p-months" defaultValue="3">
            {MONTH_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {`${m}${text.monthsLabelSuffix}`}
              </option>
            ))}
          </select>
        </Field>
        <Field id="pu-kcal" label={text.caloriesOnBag} hint={text.bagHint}>
          <div className="inline">
            <input
              id="pu-kcal"
              name="pu-kcal"
              data-tool-input="kcal"
              type="number"
              min="0"
              defaultValue="3800"
              placeholder={text.kcalExample}
            />
            <select id="pu-kcal-mode" name="pu-kcal-mode" data-tool-input="kcal-mode" aria-label={text.labelUnit} defaultValue="1000">
              <option value="1000">{text.kcalPerKg}</option>
              <option value="1">{text.kcalPerCup}</option>
            </select>
          </div>
        </Field>
      </div>
      <div className="field-row">
        <Field id="pu-meals" label={text.mealsPerDay}>
          <input id="pu-meals" name="pu-meals" data-tool-input="meals" type="number" min="1" defaultValue="2" />
        </Field>
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <CalcActions
        ready={ready}
        notReadyLabel={text.calculateNotReady}
        text={text}
        onCalc={compute}
        onReset={() => {
          setResult(null);
          setError(null);
          resetFields(rootRef.current);
          refresh();
        }}
      />
      <LiveLine text={text} error={error} result={result} />
      {result && <DogResult result={result} text={text} cat={false} puppy />}
    </div>
  );
}

/* ---------------- Cat ---------------- */

export function CatCalculator({ text }: { text: UIText }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<DogResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Mounted with a worked example (10 lb cat, 3800 kcal/kg bag).
  const [ready, setReady] = useState(true);

  function refresh() {
    setReady(Number(val(rootRef.current, "ca-weight")) > 0 && Number(val(rootRef.current, "ca-kcal")) > 0);
  }

  function compute() {
    setError(null);
    const w = Number(val(rootRef.current, "ca-weight"));
    const k = Number(val(rootRef.current, "ca-kcal"));
    if (!(w > 0)) {
      setError(text.errWeightCat);
      return;
    }
    if (!(k > 0)) {
      setError(text.errKcal);
      return;
    }
    const perKgBool = val(rootRef.current, "ca-kcal-mode") === "1000";
    setResult({
      perKg: perKgBool,
      portion: catPortions({
        weight: w,
        lb: val(rootRef.current, "ca-unit") !== "1",
        stage: Number(val(rootRef.current, "ca-stage")),
        activity: Number(val(rootRef.current, "ca-activity")),
        kcal: k,
        perKg: perKgBool,
        meals: Math.max(1, Math.round(Number(val(rootRef.current, "ca-meals")) || 2)),
      }),
    });
  }

  const state = error ? "error" : result ? "success" : "idle";
  return (
    <div
      ref={rootRef}
      className="tool-card"
      role="group"
      aria-label={text.catTitle}
      data-state={state}
      data-capability="cat-portions"
      data-operation="calculate"
      onChange={refresh}
    >
      <div className="field-grid">
        <Field id="ca-weight" label={text.idealWeight}>
          <div className="inline">
            <input
              id="ca-weight"
              name="ca-weight"
              data-tool-input="weight"
              type="number"
              min="0"
              step="0.1"
              defaultValue="10"
              placeholder={text.weightExample}
            />
            <select id="ca-unit" name="ca-unit" data-tool-input="unit" aria-label={text.weightUnit} defaultValue="2.2046">
              <option value="2.2046">{text.lb}</option>
              <option value="1">{text.kg}</option>
            </select>
          </div>
        </Field>
        <Field id="ca-stage" label={text.catStage}>
          <select id="ca-stage" data-tool-input="c-stage" defaultValue="1.2">
            {CAT_STAGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="ca-activity" label={text.catActivity}>
          <select id="ca-activity" name="ca-activity" data-tool-input="c-activity" defaultValue="1">
            {CAT_ACTIVITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="ca-kcal" label={text.caloriesOnBag} hint={text.bagHint}>
          <div className="inline">
            <input
              id="ca-kcal"
              name="ca-kcal"
              data-tool-input="kcal"
              type="number"
              min="0"
              defaultValue="3800"
              placeholder={text.kcalExample}
            />
            <select id="ca-kcal-mode" name="ca-kcal-mode" data-tool-input="kcal-mode" aria-label={text.labelUnit} defaultValue="1000">
              <option value="1000">{text.kcalPerKg}</option>
              <option value="1">{text.kcalPerCup}</option>
            </select>
          </div>
        </Field>
      </div>
      <div className="field-row">
        <Field id="ca-meals" label={text.mealsPerDay}>
          <input id="ca-meals" name="ca-meals" data-tool-input="meals" type="number" min="1" defaultValue="2" />
        </Field>
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <CalcActions
        ready={ready}
        notReadyLabel={text.calculateNotReady}
        text={text}
        onCalc={compute}
        onReset={() => {
          setResult(null);
          setError(null);
          resetFields(rootRef.current);
          refresh();
        }}
      />
      <LiveLine text={text} error={error} result={result} />
      {result && <DogResult result={result} text={text} cat />}
    </div>
  );
}

/* ---------------- Raw ratio ---------------- */

export function RawCalculator({ text }: { text: UIText }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<RawResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Mounted with a worked example (1000 kcal day).
  const [ready, setReady] = useState(true);

  function refresh() {
    setReady(Number(val(rootRef.current, "ra-kcal")) > 0);
  }

  function compute() {
    setError(null);
    const k = Number(val(rootRef.current, "ra-kcal"));
    if (!(k > 0)) {
      setError(text.errRawKcal);
      return;
    }
    setResult({
      shares: rawShares({ kcal: k, pmr: val(rootRef.current, "ra-model") === "0.8" }),
      kcal: k,
    });
  }

  const state = error ? "error" : result ? "success" : "idle";
  return (
    <div
      ref={rootRef}
      className="tool-card"
      role="group"
      aria-label={text.rawTitle}
      data-state={state}
      data-capability="raw-portions"
      data-operation="calculate"
      onChange={refresh}
    >
      <div className="field-grid">
        <Field id="ra-kcal" label={text.rawKcal} hint={text.rawKcalHint}>
          <div className="inline">
            <input
              id="ra-kcal"
              name="ra-kcal"
              data-tool-input="r-kcal"
              type="number"
              min="0"
              defaultValue="1000"
              placeholder={text.rawKcalPlaceholder}
            />
          </div>
        </Field>
        <Field id="ra-model" label={text.rawModel}>
          <select id="ra-model" data-tool-input="r-model" defaultValue="0.8">
            <option value="0.8">{text.pmrLabel}</option>
            <option value="0.7">{text.barfLabel}</option>
          </select>
        </Field>
      </div>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <CalcActions
        ready={ready}
        notReadyLabel={text.calculateNotReadyRaw}
        text={text}
        onCalc={compute}
        onReset={() => {
          setResult(null);
          setError(null);
          resetFields(rootRef.current);
          refresh();
        }}
      />
      <LiveLine text={text} error={error} result={result} />
      {result && <RawResult result={result} text={text} />}
    </div>
  );
}

/* ---------------- Shared result cards ---------------- */

function shareLabel(key: string, text: UIText): string {
  switch (key) {
    case "muscle":
      return text.muscleLabel;
    case "bone":
      return text.boneLabel;
    case "liver":
      return text.liverLabel;
    case "veg":
      return text.vegLabel;
    default:
      return text.otherOrganLabel;
  }
}

function DogResult({
  result,
  text,
  cat,
  puppy,
}: {
  result: DogResultData;
  text: UIText;
  cat: boolean;
  puppy?: boolean;
}) {
  const p = result.portion;
  const disclaimer = cat ? text.disclaimerCat : puppy ? text.disclaimerPuppy : text.disclaimerDog;
  return (
    <div className="result" data-tool-output>
      <h3>
        {text.resultHeadingTemplate.replace("{kcal}", fmt(p.mer)).replace(
          "{unit}",
          result.perKg ? `${fmt(p.gramsDay!)} g` : `${fmtCups(p.cupsDay!)} cups`,
        )}
      </h3>
      <div
        className="bar"
        role="img"
        aria-label={
          result.perKg
            ? text.portionBarTemplate.replace("{n}", String(p.meals)).replace("{unit}", `${fmt(p.gramsMeal!)} g`)
            : text.portionBarTemplate.replace("{n}", String(p.meals)).replace("{unit}", `${fmtCups(p.cupsMeal!)} cups`)
        }
      >
        {Array.from({ length: p.meals }, (_, i) => (
          <span key={i} style={{ width: `${100 / p.meals}%` }} />
        ))}
      </div>
      <div className="bar-labels">
        {Array.from({ length: p.meals }, (_, i) => (
          <span key={i}>
            {text.mealLabelPrefix} {i + 1} · {result.perKg ? `${fmt(p.gramsMeal!)} g` : `${fmtCups(p.cupsMeal!)}`}
          </span>
        ))}
      </div>
      <dl>
        <dt>{text.rerLabel}</dt>
        <dd>{fmt(p.rer)} kcal</dd>
        <dt>{text.merLabel}</dt>
        <dd>{fmt(p.mer)} kcal</dd>
        {p.gramsDay !== null && (
          <>
            <dt>{text.gramsDayLabel}</dt>
            <dd>{fmt(p.gramsDay)} g</dd>
          </>
        )}
        {p.cupsDay !== null && (
          <>
            <dt>{text.cupsDayLabel}</dt>
            <dd>{fmtCups(p.cupsDay)} cups</dd>
          </>
        )}
        <dt>{text.perMealLabel}</dt>
        <dd>
          {result.perKg ? `${fmt(p.gramsMeal!)} g` : `${fmtCups(p.cupsMeal!)}`} × {p.meals}
        </dd>
        <dt>{text.bagTotalTemplate.replace("{days}", String(p.days))}</dt>
        <dd>
          {p.gramsTotal !== null
            ? `${fmt(p.gramsTotal)} g${p.gramsTotal >= 1000 ? ` ≈ ${Math.round(p.gramsTotal / 100) / 10} kg` : ""}`
            : `${fmtCups(p.cupsTotal!)} cups`}
        </dd>
      </dl>
      <p className="disclaimer">{disclaimer}</p>
    </div>
  );
}

function RawResult({ result, text }: { result: RawResultData; text: UIText }) {
  const muscle = result.shares[0];
  const total = result.shares.reduce((sum, s) => sum + s.grams, 0);
  return (
    <div className="result" data-tool-output>
      <h3>{text.resultHeadingRawTemplate.replace("{kcal}", fmt(result.kcal)).replace("{muscle}", fmt(muscle.grams))}</h3>
      <div
        className="bar"
        role="img"
        aria-label={result.shares.map((s) => `${shareLabel(s.key, text)} ${fmt(s.grams)} g`).join(", ")}
      >
        {result.shares.map((s) => (
          <span key={s.key} style={{ width: `${(s.grams / total) * 100}%` }} />
        ))}
      </div>
      <div className="bar-labels bar-labels-wrap">
        {result.shares.map((s) => (
          <span key={s.key}>
            {shareLabel(s.key, text)} · {fmt(s.grams)} g
          </span>
        ))}
      </div>
      <dl>
        {result.shares.map((s) => (
          <span key={s.key} className="dl-pair">
            <dt>{shareLabel(s.key, text)}</dt>
            <dd>{fmt(s.grams)} g</dd>
            <dt>{text.weeklyLabel}</dt>
            <dd>{fmt(s.weekly)} g</dd>
          </span>
        ))}
      </dl>
      <p className="disclaimer">{text.disclaimerRaw}</p>
    </div>
  );
}
