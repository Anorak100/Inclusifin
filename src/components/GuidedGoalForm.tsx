"use client";

import goalSpecJson from "@/data/goal_spec.json" with { type: "json" };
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
import { SlidersHorizontal } from "lucide-react";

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
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200";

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
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-center gap-2">
        <SlidersHorizontal
          aria-hidden="true"
          className="h-5 w-5 text-emerald-600"
        />
        <h2
          id="goal-form-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Choose your screening goal
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="goal-type"
            className="mb-1.5 block text-sm font-medium text-gray-800"
          >
            Goal type
          </label>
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
        </div>

        <div>
          <label
            htmlFor="region-filter"
            className="mb-1.5 block text-sm font-medium text-gray-800"
          >
            Region
          </label>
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
        </div>

        <div>
          <label
            htmlFor="income-band"
            className="mb-1.5 block text-sm font-medium text-gray-800"
          >
            Income band
          </label>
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
          <p id="income-band-note" className="mt-1.5 text-xs text-gray-500">
            A GDP-per-person proxy, not the official World Bank income group.
          </p>
        </div>

        <div>
          <label
            htmlFor="climate-weight"
            className="mb-1.5 block text-sm font-medium text-gray-800"
          >
            Climate emphasis
          </label>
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
        </div>
      </div>

      <p className="mt-4 text-sm text-gray-500">
        Changing these settings updates the market shortlist using the available
        country data. No AI service or API key is required.
      </p>
    </section>
  );
}
