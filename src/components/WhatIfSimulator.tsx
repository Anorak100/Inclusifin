"use client";

import { useMemo, useState } from "react";
import RangeBar from "@/components/RangeBar";
import { formatRange, formatWhole } from "@/lib/presentation";
import { clampScenarioValue, simulateScenario, type ScenarioInput } from "@/lib/simulator";
import type { CountryRecord, SliderBase, SliderModel } from "@/lib/types";

const editableControls: Array<{
  key: keyof Pick<SliderBase, "internet_users_pct" | "mobile_subs_per100" | "loans_pct_gdp">;
  label: string;
  unit: string;
}> = [
  { key: "internet_users_pct", label: "Internet use", unit: "% of people" },
  { key: "mobile_subs_per100", label: "Mobile use", unit: "subscriptions per 100 people" },
  { key: "loans_pct_gdp", label: "Credit depth", unit: "% of GDP" },
];

export default function WhatIfSimulator({ country, model }: { country: CountryRecord; model: SliderModel }) {
  const initialScenario = useMemo<ScenarioInput>(
    () => ({ ...country.slider_base, incomePctChange: 0 }),
    [country]
  );
  const [scenario, setScenario] = useState(initialScenario);
  const result = useMemo(() => simulateScenario(country, model, scenario), [country, model, scenario]);

  function setSlider(key: keyof ScenarioInput, rawValue: string) {
    const value = Number(rawValue);
    if (!Number.isFinite(value)) return;
    if (key === "incomePctChange") {
      const [min, max] = model.ui_bounds.income_pct_change;
      setScenario((current) => ({ ...current, incomePctChange: Math.min(max, Math.max(min, value)) }));
    } else {
      setScenario((current) => ({ ...current, [key]: clampScenarioValue(key, value, model) }));
    }
  }

  if (!country.slider_ok) {
    return (
      <section className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold text-brand-plum">What-if is unavailable</h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/65">
          The input data needed for a What-if view is missing for {country.country}.
        </p>
      </section>
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.9fr)]">
      <section aria-labelledby="what-if-controls-heading" className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:p-6">
        <h2 id="what-if-controls-heading" className="text-xl font-bold text-brand-plum">Change an input</h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/65">
          The sliders show a pattern across countries, not proven causes. They cannot tell us what would happen if a real policy or business changed.
        </p>

        <div className="mt-5 space-y-5">
          {editableControls.map(({ key, label, unit }) => {
            const bounds = model.bounds[key];
            return (
              <label key={key} className="block text-sm font-semibold text-brand-plum">
                <span className="flex flex-wrap justify-between gap-2">
                  <span>{label}</span><span className="font-normal text-brand-plum/60">{formatWhole(scenario[key])} {unit}</span>
                </span>
                <input
                  aria-label={label}
                  type="range"
                  min={bounds[0] ?? 0}
                  max={bounds[1] ?? 100}
                  step={1}
                  value={scenario[key]}
                  onChange={(event) => setSlider(key, event.currentTarget.value)}
                  className="mt-2 block h-8 w-full touch-pan-y accent-brand-violet"
                />
              </label>
            );
          })}

          <label className="block text-sm font-semibold text-brand-plum">
            <span className="flex flex-wrap justify-between gap-2">
              <span>GDP per person change</span>
              <span className="font-normal text-brand-plum/60">{scenario.incomePctChange > 0 ? "+" : ""}{scenario.incomePctChange}%</span>
            </span>
          <input
              aria-label="GDP per person change"
              type="range"
            min={model.ui_bounds.income_pct_change[0]}
            max={model.ui_bounds.income_pct_change[1]}
              step={1}
              value={scenario.incomePctChange}
              onChange={(event) => setSlider("incomePctChange", event.currentTarget.value)}
              className="mt-2 block h-8 w-full touch-pan-y accent-brand-violet"
            />
            <span className="text-xs font-normal text-brand-plum/55">Percentage change from its current level</span>
          </label>

          <div className="rounded-xl border border-brand-plum/10 bg-brand-lavender/40 p-3 text-brand-plum/50">
            <p className="text-sm font-semibold">Urbanisation and renewable share</p>
            <p className="mt-1 text-xs leading-5">Almost no effect in this model.</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {([
                ["urban_pop_pct", "Urbanisation", "% of people"],
                ["renewable_energy_pct", "Renewable share", "% of energy"],
              ] as const).map(([key, label, unit]) => (
                <label key={key} className="block text-xs font-semibold">
                  {label} ({formatWhole(scenario[key])} {unit})
                  <input type="range" min={model.bounds[key][0] ?? 0} max={model.bounds[key][1] ?? 100} step={1} value={scenario[key]} disabled aria-label={`${label}, almost no effect`} className="mt-1 block h-7 w-full touch-pan-y accent-brand-violet opacity-40" />
                </label>
              ))}
            </div>
          </div>
        </div>

        <button type="button" onClick={() => setScenario({ ...country.slider_base, incomePctChange: 0 })} className="mt-5 inline-flex min-h-11 items-center rounded-full border border-brand-violet/20 px-4 text-sm font-semibold text-brand-violet hover:bg-brand-lavender focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
          Reset inputs
        </button>
      </section>

      <section aria-live="polite" aria-label="Live What-if result" className="sticky bottom-2 z-10 rounded-[1.5rem] border border-brand-violet/15 bg-white p-4 shadow-lg sm:static sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-violet">Pattern across countries</p>
        <h2 className="mt-2 text-xl font-bold text-brand-plum">What changes in the comparison?</h2>
        <p className="mt-3 text-sm leading-6 text-brand-plum/70">
          Similar countries have about <strong>{formatRange(result.baselineRangeLow, result.baselineRangeHigh)}</strong>; with these inputs, about <strong>{formatRange(result.scenarioRangeLow, result.scenarioRangeHigh)}</strong> ({result.expectedPctChange > 0 ? "+" : ""}{formatWhole(result.expectedPctChange)}%).
        </p>
        <RangeBar
          className="mt-4"
          actual={country.actual}
          low={result.scenarioRangeLow}
          high={result.scenarioRangeHigh}
          max={Math.max(country.actual, result.scenarioRangeHigh, result.baselineRangeHigh)}
        />
        <p className="mt-3 text-xs leading-5 text-brand-plum/60">
          About half of What-if estimates differ from the observed value by more than {model.typical_model_error_pct}%. This is a cross-country pattern, not a forecast or proven cause.
        </p>
      </section>
    </div>
  );
}
