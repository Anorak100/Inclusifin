// ===========================================================================
// InclusiFin — GoalConfig Validation
// ===========================================================================

import type {
  ClimateWeight,
  GoalConfig,
  GoalType,
  IncomeBand,
  RegionFilter,
} from "./types";

export const VALID_GOAL_TYPES: GoalType[] = [
  "sme_lending",
  "digital_finance",
  "green_lending",
  "market_entry",
  "benchmarking",
];

export const VALID_REGIONS: RegionFilter[] = ["all", "west_africa"];

export const VALID_INCOME_BANDS: IncomeBand[] = [
  "all",
  "low",
  "lower_middle",
  "upper_middle",
  "high",
];

export const VALID_CLIMATE_WEIGHTS: ClimateWeight[] = [
  "low",
  "medium",
  "high",
];

export const DEFAULT_GOAL_CONFIG: GoalConfig = {
  goalType: "sme_lending",
  region: "all",
  incomeBand: "all",
  climateWeight: "medium",
};

function pick<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return typeof value === "string" && (allowed as string[]).includes(value)
    ? (value as T)
    : fallback;
}

/** Validate and sanitize a GoalConfig */
export function validateGoalConfig(
  input: Partial<GoalConfig> | undefined | null
): GoalConfig {
  const src = input ?? {};
  return {
    goalType: pick(src.goalType, VALID_GOAL_TYPES, DEFAULT_GOAL_CONFIG.goalType),
    region: pick(src.region, VALID_REGIONS, DEFAULT_GOAL_CONFIG.region),
    incomeBand: pick(
      src.incomeBand,
      VALID_INCOME_BANDS,
      DEFAULT_GOAL_CONFIG.incomeBand
    ),
    climateWeight: pick(
      src.climateWeight,
      VALID_CLIMATE_WEIGHTS,
      DEFAULT_GOAL_CONFIG.climateWeight
    ),
  };
}
