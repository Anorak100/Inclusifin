import goalSpecJson from "../data/goal_spec.json" with { type: "json" };
import type {
  ClimateWeight,
  CountryRecord,
  GoalConfig,
  GoalSpec,
  ScoreField,
  ScoredMarket,
  Tier,
} from "./types";

const goalSpec = goalSpecJson as GoalSpec;

const TIER_ORDER: Record<Tier, number> = {
  strong: 0,
  clear: 1,
  possible: 2,
  within_range: 3,
};

const CLIMATE_FIELDS: ScoreField[] = [
  "climate_safety_score",
  "climate_readiness_score",
  "renewable_score",
];

const SCORE_FIELDS: ScoreField[] = [
  "headroom_score",
  "level_score",
  ...CLIMATE_FIELDS,
];

const CLIMATE_WEIGHT_FACTOR: Record<ClimateWeight, number> = {
  low: 0.5,
  medium: 1,
  high: 1.5,
};

function getAdjustedWeights(config: GoalConfig): Record<ScoreField, number> {
  const weights = { ...goalSpec.goal_types[config.goalType].weights };
  const climateFactor = CLIMATE_WEIGHT_FACTOR[config.climateWeight];

  for (const field of CLIMATE_FIELDS) {
    weights[field] *= climateFactor;
  }

  const totalWeight = Object.values(weights).reduce(
    (total, weight) => total + weight,
    0
  );

  for (const field of SCORE_FIELDS) {
    weights[field] /= totalWeight;
  }

  return weights;
}

function scoreCountry(
  country: CountryRecord,
  weights: Record<ScoreField, number>
): number {
  return (
    (country.headroom_score * weights.headroom_score +
      country.level_score * weights.level_score +
      (country.climate_safety_score ?? 0) * weights.climate_safety_score +
      (country.climate_readiness_score ?? 0) * weights.climate_readiness_score +
      (country.renewable_score ?? 0) * weights.renewable_score) *
    100
  );
}

function buildReason(country: CountryRecord): string {
  if (country.tier === "within_range") {
    return "Within the typical range; read nothing into the headroom vs peers.";
  }

  const difference =
    country.direction === "below_peers"
      ? "Observed borrowing is below the peer benchmark."
      : "Observed borrowing is ahead of the peer benchmark.";

  if (country.tier === "possible") {
    return `Possible headroom vs peers; this is not proof. ${difference}`;
  }

  return `${country.tier === "strong" ? "Strong" : "Clear"} headroom vs peers. ${difference}`;
}

function toScoredMarket(
  country: CountryRecord,
  weights: Record<ScoreField, number>
): ScoredMarket {
  return {
    iso3: country.iso3,
    country: country.country,
    incomeBand: country.income_band,
    westAfrica: country.west_africa,
    tier: country.tier,
    direction: country.direction,
    score: scoreCountry(country, weights),
    headroom: country.headroom,
    actual: country.actual,
    rangeLow: country.range_low,
    rangeHigh: country.range_high,
    reason: buildReason(country),
  };
}

/** Score and group eligible markets by evidence tier, preserving order within each tier. */
export function rankMarkets(
  countries: readonly CountryRecord[],
  config: GoalConfig
): ScoredMarket[] {
  const weights = getAdjustedWeights(config);

  return countries
    .filter((country) => {
      if (config.region === "west_africa" && !country.west_africa) {
        return false;
      }

      if (
        config.incomeBand !== "all" &&
        country.income_band !== config.incomeBand
      ) {
        return false;
      }

      return true;
    })
    .map((country) => toScoredMarket(country, weights))
    .sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]);
}
