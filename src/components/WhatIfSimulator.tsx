"use client";

import { useMemo, useState } from "react";
import type { CountryRecord, SliderBase, SliderModel } from "@/lib/types";

type Props = { country: CountryRecord; model: SliderModel };
type Scenario = SliderBase & { incomePctChange: number };

const numberFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
const controls: Array<{
  key: keyof SliderBase;
  label: string;
  unit: string;
}> = [
  {
    key: "mobile_subs_per100",
    label: "Mobile subscriptions",
    unit: "per 100 people",
  },
  { key: "internet_users_pct", label: "Internet use", unit: "% of people" },
  { key: "loans_pct_gdp", label: "Loans", unit: "% of GDP" },
  { key: "urban_pop_pct", label: "Urban population", unit: "% of people" },
  {
    key: "renewable_energy_pct",
    label: "Renewable energy share",
    unit: "% of energy",
  },
];

export default function WhatIfSimulator({ country, model }: Props) {
  const [scenario, setScenario] = useState<Scenario>({
    ...country.slider_base,
    incomePctChange: 0,
  });
  const result = useMemo(() => {
    const deltas: SliderBase = {
      log_gdp_pc: Math.log1p(scenario.incomePctChange / 100),
      mobile_subs_per100:
        scenario.mobile_subs_per100 - country.slider_base.mobile_subs_per100,
      internet_users_pct:
        scenario.internet_users_pct - country.slider_base.internet_users_pct,
      urban_pop_pct: scenario.urban_pop_pct - country.slider_base.urban_pop_pct,
      loans_pct_gdp: scenario.loans_pct_gdp - country.slider_base.loans_pct_gdp,
      renewable_energy_pct:
        scenario.renewable_energy_pct - country.slider_base.renewable_energy_pct,
    };
    const shift = (Object.keys(deltas) as Array<keyof SliderBase>).reduce(
      (total, key) => total + model.coef_per_unit[key] * deltas[key],
      0
    );
    const nextExpected = Math.max(0, Math.expm1(Math.log1p(country.expected) + shift));
    const scale = country.expected > 0 ? nextExpected / country.expected : 1;
    return {
      low: Math.max(0, country.range_low * scale),
      high: Math.max(0, country.range_high * scale),
      change: (Math.exp(shift) - 1) * 100,
    };
  }, [country, model, scenario]);

  function setInput(key: keyof Scenario, raw: string) {
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    if (key === "incomePctChange") {
      setScenario((current) => ({
        ...current,
        [key]: Math.min(100, Math.max(-50, value)),
      }));
      return;
    }
    const bounds = model.bounds[key];
    const clamped = Math.min(bounds[1] ?? value, Math.max(bounds[0] ?? value, value));
    setScenario((current) => ({ ...current, [key]: clamped }));
  }

  if (!country.slider_ok) {
    return (
      <section className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 shadow-sm sm:mt-6 sm:rounded-[1.75rem] sm:p-8">
        <h2 className="text-xl font-bold text-brand-plum">What-if scenario</h2>
        <p className="mt-2 text-sm text-brand-plum/65">
          Scenario inputs are not available for this country.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="scenario-heading"
      className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 shadow-sm sm:mt-6 sm:rounded-[1.75rem] sm:p-8"
    >
      <div className="max-w-3xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">
          Explore a scenario
        </p>
        <h2
          id="scenario-heading"
          className="mt-1 text-xl font-bold text-brand-plum"
        >
          What-if patterns across countries
        </h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/65">
          Adjust country indicators to see how the cross-country model changes
          its typical range. These patterns do not show causes or predict how
          real-world changes affect lending.
        </p>
      </div>

      <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <label className="block min-w-0 text-sm font-semibold text-brand-plum">
          GDP per person change{" "}
          <span className="font-normal text-brand-plum/55">
            ({scenario.incomePctChange > 0 ? "+" : ""}
            {scenario.incomePctChange}%)
          </span>
          <input
            aria-label="GDP per person change"
            type="range"
            min={-50}
            max={100}
            step={1}
            value={scenario.incomePctChange}
            onChange={(event) =>
              setInput("incomePctChange", event.currentTarget.value)
            }
            className="mt-2 block h-8 w-full touch-pan-y accent-brand-violet"
          />
          <span className="text-xs font-normal text-brand-plum/50">
            Percentage change from current level
          </span>
        </label>
        {controls.map(({ key, label, unit }) => {
          const bounds = model.bounds[key];
          const isWeak = model.weak_inputs.includes(key);
          return (
            <label
              key={key}
              className={`block min-w-0 text-sm font-semibold ${isWeak ? "text-brand-plum/50" : "text-brand-plum"}`}
            >
              {label}{" "}
              <span className="font-normal">
                ({scenario[key].toFixed(0)} {unit})
              </span>
              {isWeak && (
                <span className="ml-2 inline-block rounded-full bg-brand-lavender px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                  Weak input
                </span>
              )}
              <input
                aria-label={label}
                type="range"
                min={bounds[0] ?? 0}
                max={bounds[1] ?? 100}
                step={1}
                value={scenario[key]}
                onChange={(event) => setInput(key, event.currentTarget.value)}
                className={`mt-2 block h-8 w-full touch-pan-y accent-brand-violet ${isWeak ? "opacity-50" : ""}`}
              />
            </label>
          );
        })}
      </div>

      <div
        aria-live="polite"
        className="mt-7 rounded-2xl bg-brand-lavender/65 p-4 sm:p-5"
      >
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-brand-plum/55">
          Scenario typical range
        </p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-2xl font-bold tabular-nums text-brand-plum">
          <span>
            {numberFormat.format(Math.round(result.low))}
            {"–"}
            {numberFormat.format(Math.round(result.high))}
          </span>
          <span className="text-sm font-medium">per 1,000 adults</span>
        </p>
        <p className="mt-2 text-sm font-semibold text-brand-violet">
          Model pattern: {result.change > 0 ? "+" : ""}
          {result.change.toFixed(0)}% relative to baseline
        </p>
        <p className="mt-1 text-xs leading-5 text-brand-plum/55">
          About half of scenario estimates miss by more than ~
          {model.typical_model_error_pct}%. This is a rough illustration of
          cross-country patterns, not a prediction of real-world outcomes.
        </p>
      </div>
    </section>
  );
}
