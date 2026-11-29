// ===========================================================================
// InclusiFin — GoalConfig Validation
// ===========================================================================

import goalSpecJson from "../data/goal_spec.json" with { type: "json" };
import type {
  ClimateWeight,
  GoalConfig,
  GoalSpec,
  GoalType,
  IncomeBand,
  RegionFilter,
} from "./types";

const goalSpec = goalSpecJson as GoalSpec;

export const VALID_GOAL_TYPES = Object.keys(goalSpec.goal_types) as GoalType[];

export const VALID_REGIONS: RegionFilter[] = goalSpec.filters.region;
export const VALID_INCOME_BANDS: IncomeBand[] = goalSpec.filters.income_band;
export const VALID_CLIMATE_WEIGHTS: ClimateWeight[] =
  goalSpec.filters.climate_weight;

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
