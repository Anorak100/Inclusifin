"use client";

import goalSpecJson from "@/data/goal_spec.json" with { type: "json" };
import type { ReactNode } from "react";
import type {
  ClimateWeight,
  GoalConfig,
  GoalSpec,
  GoalType,
  IncomeBand,
  RegionFilter,
} from "@/lib/types";
import {
  validateGoalConfig,
  VALID_CLIMATE_WEIGHTS,
  VALID_GOAL_TYPES,
  VALID_INCOME_BANDS,
  VALID_REGIONS,
} from "@/lib/validation";
import { ArrowDown, SlidersHorizontal } from "lucide-react";

interface GuidedGoalFormProps {
  config: GoalConfig;
  onChange: (config: GoalConfig) => void;
}

const goalSpec = goalSpecJson as GoalSpec;

const INCOME_BAND_LABELS: Record<IncomeBand, string> = {
  all: "All income bands",
  low: "Low income",
  lower_middle: "Lower-middle income",
  upper_middle: "Upper-middle income",
  high: "High income",
};

const REGION_LABELS: Record<RegionFilter, string> = {
  all: "All regions",
  west_africa: "West Africa",
};

const CLIMATE_WEIGHT_LABELS: Record<ClimateWeight, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const selectClassName =
  "w-full appearance-none rounded-2xl border border-brand-violet/15 bg-brand-lavender/55 px-4 py-3.5 pr-10 text-sm font-medium text-brand-plum transition hover:border-brand-violet/35 focus:border-brand-violet focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-violet/15";

export default function GuidedGoalForm({
  config,
  onChange,
}: GuidedGoalFormProps) {
  const update = (partial: Partial<GoalConfig>) => {
    onChange(validateGoalConfig({ ...config, ...partial }));
  };

  return (
    <section
      aria-labelledby="goal-form-heading"
      className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 shadow-[0_18px_60px_-36px_rgba(30,17,71,0.28)] sm:rounded-[1.75rem] sm:p-7"
    >
      <div className="mb-5 flex items-start gap-3 sm:mb-6 sm:gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-plum text-brand-gold sm:h-11 sm:w-11">
          <SlidersHorizontal aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-violet">
            Build a shortlist
          </p>
          <h2
            id="goal-form-heading"
            className="mt-1 text-lg font-bold tracking-tight text-brand-plum sm:text-xl"
          >
            Set your screening brief
          </h2>
          <p className="mt-1 text-sm leading-6 text-brand-plum/65">
            Choose the focus that matters to your expansion research.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 sm:gap-y-5">
        <FormField label="Goal type" htmlFor="goal-type">
          <div className="relative">
            <select
              id="goal-type"
              name="goalType"
              className={selectClassName}
              value={config.goalType}
              onChange={(event) =>
                update({ goalType: event.currentTarget.value as GoalType })
              }
            >
              {VALID_GOAL_TYPES.map((goalType) => (
                <option key={goalType} value={goalType}>
                  {goalSpec.goal_types[goalType].label}
                </option>
              ))}
            </select>
            <ArrowDown
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-violet"
            />
          </div>
        </FormField>

        <FormField label="Region" htmlFor="region-filter">
          <div className="relative">
            <select
              id="region-filter"
              name="region"
              className={selectClassName}
              value={config.region}
              onChange={(event) =>
                update({ region: event.currentTarget.value as RegionFilter })
              }
            >
              {VALID_REGIONS.map((region) => (
                <option key={region} value={region}>
                  {REGION_LABELS[region]}
                </option>
              ))}
            </select>
            <ArrowDown
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-violet"
            />
          </div>
        </FormField>

        <FormField
          label="Income band"
          htmlFor="income-band"
          note="GDP-per-person proxy, not an official World Bank classification."
        >
          <div className="relative">
            <select
              id="income-band"
              name="incomeBand"
              aria-describedby="income-band-note"
              className={selectClassName}
              value={config.incomeBand}
              onChange={(event) =>
                update({ incomeBand: event.currentTarget.value as IncomeBand })
              }
            >
              {VALID_INCOME_BANDS.map((incomeBand) => (
                <option key={incomeBand} value={incomeBand}>
                  {INCOME_BAND_LABELS[incomeBand]}
                </option>
              ))}
            </select>
            <ArrowDown
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-violet"
            />
          </div>
        </FormField>

        <FormField label="Climate emphasis" htmlFor="climate-weight">
          <div className="relative">
            <select
              id="climate-weight"
              name="climateWeight"
              className={selectClassName}
              value={config.climateWeight}
              onChange={(event) =>
                update({
                  climateWeight: event.currentTarget.value as ClimateWeight,
                })
              }
            >
              {VALID_CLIMATE_WEIGHTS.map((climateWeight) => (
                <option key={climateWeight} value={climateWeight}>
                  {CLIMATE_WEIGHT_LABELS[climateWeight]}
                </option>
              ))}
            </select>
            <ArrowDown
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-violet"
            />
          </div>
        </FormField>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-brand-lavender p-4">
        <span
          aria-hidden="true"
          className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-coral"
        />
        <p className="text-sm leading-6 text-brand-plum/75">
          Region and income filters narrow the list. Goal and climate choices
          adjust the score; countries remain grouped, not ranked, within each
          evidence tier. No AI service or API key is required.
        </p>
      </div>
    </section>
  );
}

function FormField({
  label,
  htmlFor,
  note,
  children,
}: {
  label: string;
  htmlFor: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-[11px] font-bold uppercase tracking-[0.12em] text-brand-plum/65"
      >
        {label}
      </label>
      {children}
      {note && (
        <p
          id="income-band-note"
          className="mt-2 text-xs leading-5 text-brand-plum/55"
        >
          {note}
        </p>
      )}
    </div>
  );
}
