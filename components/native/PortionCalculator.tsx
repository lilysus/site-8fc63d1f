"use client";

import { useEffect, useRef, useState } from "react";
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
import type { Mode, Portion } from "@/lib/feedmath";

type Result =
  | { kind: "dog"; portion: Portion; perKg: boolean }
  | { kind: "raw"; shares: ReturnType<typeof rawShares>; kcal: number };

export default function PortionCalculator({ text }: { text: UIText }) {
  const [mode, setMode] = useState<Mode>("adult");
  const [ready, setReady] = useState(false);
  const [hintMonths, setHintMonths] = useState("3");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const weightRef = useRef<HTMLInputElement>(null);
  const kcalRef = useRef<HTMLInputElement>(null);
  const rawRef = useRef<HTMLInputElement>(null);

  function val(id: string): string {
    const el = rootRef.current?.querySelector(`#${id}`) as
      | HTMLInputElement
      | HTMLSelectElement
      | undefined;
    return el ? el.value : "";
  }

  function refreshReady() {
    const isDog = mode !== "raw";
    const w = Number(isDog ? (mode === "puppy" ? val("p-adult-weight") : val("weight")) : val("r-kcal"));
    const k = Number(isDog ? val("kcal") : 0);
    setReady(isDog ? w > 0 && k > 0 : w > 0);
  }

  // Mode switches remount the fields; re-read readiness once they are in the DOM.
  useEffect(() => {
    setHintMonths(val("p-months") || "3");
    refreshReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const isDog = mode !== "raw";
  const mealsNum = Math.max(1, Math.round(Number(val("meals")) || 2));
  const daysNum = Math.max(1, Math.round(Number(val("days")) || 30));

  const notReadyLabel = isDog ? text.calculateNotReady : text.calculateNotReadyRaw;

  function compute() {
    setError(null);
    if (mode === "raw") {
      const k = Number(val("r-kcal"));
      if (!(k > 0)) {
        setError(text.errRawKcal);
        rawRef.current?.focus();
        return;
      }
      setResult({
        kind: "raw",
        shares: rawShares({ kcal: k, pmr: val("r-model") === "0.8" }),
        kcal: k,
      });
      return;
    }
    const w = Number(mode === "puppy" ? val("p-adult-weight") : val("weight"));
    const k = Number(val("kcal"));
    if (!(w > 0)) {
      setError(text.errWeight);
      weightRef.current?.focus();
      return;
    }
    if (!(k > 0)) {
      setError(text.errKcal);
      kcalRef.current?.focus();
      return;
    }
    const lb = val("unit") !== "1";
    const perKgBool = val("kcal-mode") === "1000";
    if (mode === "adult") {
      setResult({
        kind: "dog",
        perKg: perKgBool,
        portion: adultPortions({
          weight: w,
          lb,
          activity: Number(val("activity")),
          kcal: k,
          perKg: perKgBool,
          meals: mealsNum,
          days: daysNum,
        }),
      });
    } else if (mode === "puppy") {
      setResult({
        kind: "dog",
        perKg: perKgBool,
        portion: puppyPortions({
          adultWeight: w,
          lb,
          months: Number(val("p-months")),
          kcal: k,
          perKg: perKgBool,
          meals: mealsNum,
        }),
      });
    } else {
      setResult({
        kind: "dog",
        perKg: perKgBool,
        portion: catPortions({
          weight: w,
          lb,
          stage: Number(val("c-stage")),
          activity: Number(val("c-activity")),
          kcal: k,
          perKg: perKgBool,
          meals: mealsNum,
        }),
      });
    }
  }

  const state = error ? "error" : result ? "success" : "idle";

  const kcalField = (
    <div className="field">
      <label htmlFor="kcal">{text.caloriesOnBag}</label>
      <div className="inline">
        <input
          id="kcal"
          name="kcal"
          data-tool-input="kcal"
          ref={kcalRef}
          type="number"
          min="0"
          defaultValue=""
          placeholder={text.kcalExample}
        />
        <select id="kcal-mode" name="kcal-mode" data-tool-input="kcal-mode" aria-label={text.labelUnit} defaultValue="1000">
          <option value="1000">{text.kcalPerKg}</option>
          <option value="1">{text.kcalPerCup}</option>
        </select>
      </div>
      <p className="hint">{text.bagHint}</p>
    </div>
  );


  return (
    <div
      ref={rootRef}
      className="tool-card"
      role="group"
      aria-label={text.toolLabel}
      data-state={state}
      data-capability="adult-dog-portions"
      data-operation="calculate"
      onChange={() => {
        setHintMonths(val("p-months") || "3");
        refreshReady();
      }}
    >
      <div className="modes" role="group" aria-label={text.modeLabel}>
        {(["adult", "puppy", "cat", "raw"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            className="chip"
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              setResult(null);
              setError(null);
            }}
          >
            {text.modes[m]}
          </button>
        ))}
      </div>

      {mode === "adult" && (
        <div className="field-grid">
          <div className="field">
            <label htmlFor="weight">{text.idealWeight}</label>
            <div className="inline">
              <input
                id="weight"
                name="weight"
                data-tool-input="weight"
                ref={weightRef}
                type="number"
                min="0"
                step="0.1"
                defaultValue=""
                placeholder={text.weightExample}
              />
              <select id="unit" name="unit" data-tool-input="unit" aria-label={text.weightUnit} defaultValue="2.2046">
                <option value="2.2046">{text.lb}</option>
                <option value="1">{text.kg}</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="activity">{text.activityLabel}</label>
            <select id="activity" name="activity" data-tool-input="activity" defaultValue="1.6">
              {ACTIVITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {kcalField}
        </div>
      )}

      {mode === "puppy" && (
        <div className="field-grid">
          <div className="field">
            <label htmlFor="p-adult-weight">{text.puppyAdultWeight}</label>
            <div className="inline">
              <input
                id="p-adult-weight"
                name="p-adult-weight"
                data-tool-input="p-adult-weight"
                ref={weightRef}
                type="number"
                min="0"
                step="0.1"
                defaultValue=""
                placeholder={text.weightExample}
              />
              <select id="unit" name="unit" data-tool-input="unit" aria-label={text.weightUnit} defaultValue="2.2046">
                <option value="2.2046">{text.lb}</option>
                <option value="1">{text.kg}</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="p-months">{text.puppyMonths}</label>
            <select id="p-months" data-tool-input="p-months" defaultValue="3">
              {MONTH_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {`${m}${text.monthsLabelSuffix}`}
                </option>
              ))}
            </select>
            <p className="hint">{text.growthHint.replace("{x}", GROWTH_FACTORS[hintMonths].toFixed(1))}</p>
          </div>
          {kcalField}
        </div>
      )}

      {mode === "cat" && (
        <div className="field-grid">
          <div className="field">
            <label htmlFor="weight">{text.idealWeight}</label>
            <div className="inline">
              <input
                id="weight"
                name="weight"
                data-tool-input="weight"
                ref={weightRef}
                type="number"
                min="0"
                step="0.1"
                defaultValue=""
                placeholder={text.weightExample}
              />
              <select id="unit" name="unit" data-tool-input="unit" aria-label={text.weightUnit} defaultValue="2.2046">
                <option value="2.2046">{text.lb}</option>
                <option value="1">{text.kg}</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="c-stage">{text.catStage}</label>
            <select id="c-stage" data-tool-input="c-stage" defaultValue="1.2">
              {CAT_STAGE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="c-activity">{text.catActivity}</label>
            <select id="c-activity" name="c-activity" data-tool-input="c-activity" defaultValue="1">
              {CAT_ACTIVITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {kcalField}
        </div>
      )}

      {mode === "raw" && (
        <div className="field-grid">
          <div className="field">
            <label htmlFor="r-kcal">{text.rawKcal}</label>
            <div className="inline">
              <input
                id="r-kcal"
                name="r-kcal"
                data-tool-input="r-kcal"
                ref={rawRef}
                type="number"
                min="0"
                defaultValue=""
                placeholder={text.rawKcalPlaceholder}
              />
            </div>
            <p className="hint">{text.rawKcalHint}</p>
          </div>
          <div className="field">
            <label htmlFor="r-model">{text.rawModel}</label>
            <select id="r-model" data-tool-input="r-model" defaultValue="0.8">
              <option value="0.8">{text.pmrLabel}</option>
              <option value="0.7">{text.barfLabel}</option>
            </select>
          </div>
        </div>
      )}

      {(mode === "adult" || mode === "puppy" || mode === "cat") && (
        <div className="field-row">
          <div className="field">
            <label htmlFor="meals">{text.mealsPerDay}</label>
            <input id="meals" name="meals" data-tool-input="meals" type="number" min="1" defaultValue="2" />
          </div>
          {mode === "adult" && (
            <div className="field">
              <label htmlFor="days">{text.daysOfFood}</label>
              <input id="days" name="days" data-tool-input="days" type="number" min="1" defaultValue="30" />
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <div className="capability-actions">
      <button
        type="button"
        className="calculate primary"
        data-jtbd-action="calculate"
        data-operation="calculate"
        aria-disabled={!ready}
        data-ready={ready}
        onClick={() => {
          compute();
        }}
      >
        {ready ? text.calculate : notReadyLabel}
      </button>
      <button
        type="button"
        className="calculate secondary"
        data-jtbd-action="reset"
        onClick={() => {
          setResult(null);
          setError(null);
          rootRef.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select").forEach((el) => {
            if (el instanceof HTMLSelectElement) {
              const def = Array.from(el.options).find((o) => o.defaultSelected);
              if (def) el.value = def.value;
            } else el.value = el.defaultValue;
          });
        }}
      >
        {text.reset}
      </button>
      </div>

      <p aria-live="polite" className="visually-hidden">
        {error
          ? error
          : result
          ? result.kind === "dog"
            ? `${fmt(result.portion.mer)} kcal per day`
            : `${fmt(result.shares[0].grams)} grams muscle meat`
          : ""}
      </p>

      {result && result.kind === "dog" && <DogResult result={result} text={text} cat={mode === "cat"} />}
      {result && result.kind === "raw" && <RawResult result={result} text={text} />}
    </div>
  );
}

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
}: {
  result: { kind: "dog"; portion: Portion; perKg: boolean };
  text: UIText;
  cat: boolean;
}) {
  const p = result.portion;
  const disclaimer = cat ? text.disclaimerCat : text.disclaimerDog;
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
            ? text.portionBarTemplate
                .replace("{n}", String(p.meals))
                .replace("{unit}", `${fmt(p.gramsMeal!)} g`)
            : text.portionBarTemplate
                .replace("{n}", String(p.meals))
                .replace("{unit}", `${fmtCups(p.cupsMeal!)} cups`)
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

function RawResult({
  result,
  text,
}: {
  result: { kind: "raw"; shares: ReturnType<typeof rawShares>; kcal: number };
  text: UIText;
}) {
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
