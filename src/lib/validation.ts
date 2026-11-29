// ===========================================================================
// InclusiFin — GoalConfig Validation & Clamping
// ===========================================================================

import type { GoalConfig, GoalPreset } from "./types";

const VALID_PRESETS: GoalPreset[] = [
  "sme_lending",
  "digital_finance",
  "green_lending",
  "market_entry",
  "benchmarking",
];

const VALID_REGIONS = [
  "ALL",
  "Sub-Saharan Africa",
  "West Africa",
  "South Asia",
  "East Asia & Pacific",
  "Europe & Central Asia",
  "Latin America & Caribbean",
  "Middle East & North Africa",
  "North America",
];

const VALID_INCOME_GROUPS = [
  "Low income",
  "Lower middle income",
  "Upper middle income",
  "High income",
];

/** Default GoalConfig values */
export const DEFAULT_GOAL_CONFIG: GoalConfig = {
  preset: "market_entry",
  region: "ALL",
  incomeGroups: ["Low income", "Lower middle income", "Upper middle income"],
  accessGapWeight: 0.5,
  climateWeight: 0.5,
  minDataYears: 3,
};

/** Clamp a number to [min, max] */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Validate and sanitize a GoalConfig, clamping out-of-range values */
export function validateGoalConfig(
  input: Partial<GoalConfig> | undefined | null
): GoalConfig {
  const config = { ...DEFAULT_GOAL_CONFIG, ...(input ?? {}) };

  // Validate preset
  if (!VALID_PRESETS.includes(config.preset)) {
    config.preset = DEFAULT_GOAL_CONFIG.preset;
  }

  // Validate region
  if (!VALID_REGIONS.includes(config.region)) {
    config.region = "ALL";
  }

  // Validate income groups
  if (!Array.isArray(config.incomeGroups) || config.incomeGroups.length === 0) {
    config.incomeGroups = DEFAULT_GOAL_CONFIG.incomeGroups;
  } else {
    config.incomeGroups = config.incomeGroups.filter((g) =>
      VALID_INCOME_GROUPS.includes(g)
    );
    if (config.incomeGroups.length === 0) {
      config.incomeGroups = DEFAULT_GOAL_CONFIG.incomeGroups;
    }
  }

  // Clamp weights
  config.accessGapWeight = clamp(
    typeof config.accessGapWeight === "number" ? config.accessGapWeight : 0.5,
    0,
    1
  );
  config.climateWeight = clamp(
    typeof config.climateWeight === "number" ? config.climateWeight : 0.5,
    0,
    1
  );

  // Clamp optional maxClimateRisk
  if (
    typeof config.maxClimateRisk === "number" &&
    Number.isFinite(config.maxClimateRisk)
  ) {
    config.maxClimateRisk = clamp(config.maxClimateRisk, 0, 10);
  } else {
    delete config.maxClimateRisk;
  }

  // Clamp minDataYears
  config.minDataYears = Math.max(
    1,
    Math.round(
      typeof config.minDataYears === "number" ? config.minDataYears : 3
    )
  );

  return config;
}

export { VALID_PRESETS, VALID_REGIONS, VALID_INCOME_GROUPS };
