// ===========================================================================
// InclusiFin — Core TypeScript Types (app_data schema)
// ===========================================================================

export type GoalType =
  | "sme_lending"
  | "digital_finance"
  | "green_lending"
  | "market_entry"
  | "benchmarking";

export type RegionFilter = "all" | "west_africa";
export type IncomeBand = "all" | "low" | "lower_middle" | "upper_middle" | "high";
export type ClimateWeight = "low" | "medium" | "high";

export type Tier = "strong" | "clear" | "possible" | "within_range";
export type Direction = "below_peers" | "ahead_of_peers";

/** Goal form config — Path A only for core MVP (no API key required) */
export interface GoalConfig {
  goalType: GoalType;
  region: RegionFilter;
  incomeBand: IncomeBand;
  climateWeight: ClimateWeight;
}

export interface GoalApiResponse {
  config: GoalConfig;
  fallback: boolean;
  outOfScope: boolean;
  message?: string;
  clarifyingQuestion?: string;
  summary?: string;
}

export interface SliderBase {
  log_gdp_pc: number;
  mobile_subs_per100: number;
  internet_users_pct: number;
  urban_pop_pct: number;
  loans_pct_gdp: number;
  renewable_energy_pct: number;
}

/** Country record from countries.json */
export interface CountryRecord {
  iso3: string;
  country: string;
  actual: number;
  expected: number;
  headroom: number;
  headroom_pct: number;
  log_gap: number;
  tier: Tier;
  direction: Direction;
  range_low: number;
  range_high: number;
  momentum: number | null;
  n_years: number;
  income_band: Exclude<IncomeBand, "all">;
  west_africa: boolean;
  headroom_score: number;
  level_score: number;
  climate_readiness_score: number;
  climate_safety_score: number;
  renewable_score: number;
  slider_ok: boolean;
  gdp_per_capita_usd: number;
  population: number;
  log_gdp_pc: number;
  gdp_growth_pct: number;
  log_pop: number;
  mobile_subs_per100: number;
  internet_users_pct: number;
  urban_pop_pct: number;
  loans_pct_gdp: number;
  renewable_energy_pct: number;
  co2_per_capita: number;
  ndgain_imf_adapted_nd_gain_index: number;
  inform_climate_driven_inform_risk_indicator: number;
  slider_base: SliderBase;
}

export type ScoreField =
  | "headroom_score"
  | "level_score"
  | "climate_safety_score"
  | "climate_readiness_score"
  | "renewable_score";

export interface GoalTypeSpec {
  label: string;
  weights: Record<ScoreField, number>;
}

export interface GoalSpec {
  goal_types: Record<GoalType, GoalTypeSpec>;
  filters: {
    region: RegionFilter[];
    income_band: IncomeBand[];
    climate_weight: ClimateWeight[];
  };
  note: string;
}

export interface ScoredMarket {
  iso3: string;
  country: string;
  incomeBand: Exclude<IncomeBand, "all">;
  westAfrica: boolean;
  tier: Tier;
  direction: Direction;
  score: number;
  headroom: number;
  actual: number;
  rangeLow: number;
  rangeHigh: number;
  reason: string;
}

export interface SimulationInput {
  /** Percent change in income (e.g. +10 = +10%) */
  incomePctChange: number;
  mobileDelta: number;
  internetDelta: number;
  loansDelta: number;
  /** Weak — UI should grey out */
  urbanDelta: number;
  /** Weak — UI should grey out */
  renewableDelta: number;
}

export interface SimulationResult {
  /** Internal point estimate — do not display as a single headline number */
  newExpected: number;
  baselineRangeLow: number;
  baselineRangeHigh: number;
  scenarioRangeLow: number;
  scenarioRangeHigh: number;
  /** Approximate % change in expected level (for copy like "+15%") */
  expectedPctChange: number;
}

export interface SliderModel {
  what_it_is: string;
  target_scale: string;
  r2_unseen_countries: number;
  coef_per_unit: Record<keyof SliderBase, number>;
  formula: string;
  bounds: Record<string, [number | null, number | null]>;
  typical_effects: Record<string, number>;
  weak_inputs: string[];
  typical_model_error_pct: number;
  ui_bounds: {
    income_pct_change: [number, number];
  };
}

export interface AppMeta {
  benchmark_model: string;
  r2_unseen_countries: number;
  error_bands_as_factors: Record<string, number>;
  tier_rules: Record<Tier, string>;
  tier_counts: Record<string, number>;
  countries_with_borrower_data: number;
  backtest_note: string;
}
