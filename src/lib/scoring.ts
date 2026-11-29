// ===========================================================================
// InclusiFin — Deterministic Scoring & Ranking Engine
// ===========================================================================

import type { CountryRecord, GoalConfig, ScoredMarket } from "./types";

// ---------------------------------------------------------------------------
// Normalization bounds (from model_meta.json — hardcoded fallback)
// ---------------------------------------------------------------------------
// Winsorization bounds from opportunity-gap distribution (model_meta.json)
const GAP_P5 = -264.58;
const GAP_P95 = 170.83;

/** Min-max scale a value to [0, 100] with winsorization */
function minMaxScale(value: number, min: number, max: number): number {
  const clamped = Math.min(max, Math.max(min, value));
  if (max === min) return 50;
  return ((clamped - min) / (max - min)) * 100;
}

/**
 * Compute the Normalized Opportunity Gap Score (S_gap ∈ [0, 100]).
 * Higher = larger positive gap (more under-penetrated vs model expectation).
 */
export function computeGapScore(country: CountryRecord): number {
  const gap = country.borrower?.gap ?? 0;
  return minMaxScale(gap, GAP_P5, GAP_P95);
}

/**
 * Compute the Sustainable & Climate Readiness Score (S_green ∈ [0, 100]).
 * Weighted combination of ND-GAIN readiness, renewable share,
 * inverted INFORM risk, and inverted CO2 per capita.
 */
export function computeGreenScore(country: CountryRecord): {
  score: number;
  completeness: number;
} {
  const weights = {
    ndGainReadiness: 0.35,
    renewableEnergyShare: 0.30,
    informClimateRisk: 0.20,
    co2PerCapita: 0.15,
  };

  let totalWeight = 0;
  let weightedSum = 0;
  let availableCount = 0;

  // ND-GAIN Readiness (0–1 → 0–100)
  if (country.ndGainReadiness != null) {
    const score = country.ndGainReadiness * 100;
    weightedSum += weights.ndGainReadiness * score;
    totalWeight += weights.ndGainReadiness;
    availableCount++;
  }

  // Renewable Energy Share (0–100, already in correct scale)
  if (country.renewableEnergyShare != null) {
    const score = minMaxScale(country.renewableEnergyShare, 0, 100);
    weightedSum += weights.renewableEnergyShare * score;
    totalWeight += weights.renewableEnergyShare;
    availableCount++;
  }

  // INFORM Climate Risk (0–10, inverted: lower risk = higher score)
  if (country.informClimateRisk != null) {
    const score = (1 - country.informClimateRisk / 10) * 100;
    weightedSum += weights.informClimateRisk * score;
    totalWeight += weights.informClimateRisk;
    availableCount++;
  }

  // CO2 per Capita (inverted: lower = better)
  if (country.co2PerCapita != null) {
    const score = (1 - minMaxScale(country.co2PerCapita, 0, 40) / 100) * 100;
    weightedSum += weights.co2PerCapita * score;
    totalWeight += weights.co2PerCapita;
    availableCount++;
  }

  const completeness = (availableCount / 4) * 100;

  if (totalWeight === 0) {
    return { score: 50, completeness: 0 }; // neutral default
  }

  return {
    score: weightedSum / totalWeight,
    completeness,
  };
}

/**
 * Compute the Composite Market Entry Score (S_total ∈ [0, 100]).
 *   S_total = (w_gap · S_gap + w_climate · S_green) / (w_gap + w_climate)
 */
export function computeTotalScore(
  gapScore: number,
  greenScore: number,
  accessGapWeight: number,
  climateWeight: number
): number {
  const wGap = accessGapWeight;
  const wClimate = climateWeight;
  const denom = wGap + wClimate;
  if (denom === 0) {
    // Fallback to equal weights
    return (gapScore + greenScore) / 2;
  }
  return (wGap * gapScore + wClimate * greenScore) / denom;
}

/**
 * Filter and rank countries based on a GoalConfig.
 * Returns sorted ScoredMarket[] with ranks.
 */
export function rankMarkets(
  countries: CountryRecord[],
  config: GoalConfig
): ScoredMarket[] {
  // 1. Filter
  const filtered = countries.filter((c) => {
    // Must have borrower data
    if (!c.borrower) return false;

    // Minimum data years
    if (c.borrower.nYears < config.minDataYears) return false;

    // Region filter
    if (config.region !== "ALL") {
      if (config.region === "West Africa") {
        if (c.subRegion !== "West Africa") return false;
      } else if (c.region !== config.region) {
        return false;
      }
    }

    // Income group filter
    if (
      config.incomeGroups.length > 0 &&
      !config.incomeGroups.includes(c.incomeGroup)
    ) {
      return false;
    }

    // Max climate risk filter
    if (
      config.maxClimateRisk != null &&
      c.informClimateRisk != null &&
      c.informClimateRisk > config.maxClimateRisk
    ) {
      return false;
    }

    return true;
  });

  // 2. Score
  const scored: ScoredMarket[] = filtered.map((c) => {
    const gapScore = computeGapScore(c);
    const { score: greenScore, completeness } = computeGreenScore(c);
    const totalScore = computeTotalScore(
      gapScore,
      greenScore,
      config.accessGapWeight,
      config.climateWeight
    );

    return {
      iso3: c.iso3,
      country: c.country,
      region: c.region,
      subRegion: c.subRegion,
      incomeGroup: c.incomeGroup,
      gapScore: Math.round(gapScore * 100) / 100,
      greenScore: Math.round(greenScore * 100) / 100,
      greenDataCompleteness: Math.round(completeness),
      totalScore: Math.round(totalScore * 100) / 100,
      borrowerGap: c.borrower!.gap,
      borrowerActual: c.borrower!.actual,
      borrowerPredicted: c.borrower!.predicted,
      rank: 0,
    };
  });

  // 3. Sort by totalScore descending
  scored.sort((a, b) => b.totalScore - a.totalScore);

  // 4. Assign ranks
  scored.forEach((m, i) => {
    m.rank = i + 1;
  });

  return scored;
}

/** Preset-specific default config overrides */
export function getPresetDefaults(
  preset: GoalConfig["preset"]
): Partial<GoalConfig> {
  switch (preset) {
    case "sme_lending":
      return {
        accessGapWeight: 0.7,
        climateWeight: 0.3,
        incomeGroups: ["Low income", "Lower middle income", "Upper middle income"],
      };
    case "digital_finance":
      return {
        accessGapWeight: 0.6,
        climateWeight: 0.4,
        incomeGroups: ["Low income", "Lower middle income"],
      };
    case "green_lending":
      return {
        accessGapWeight: 0.3,
        climateWeight: 0.7,
        incomeGroups: ["Low income", "Lower middle income", "Upper middle income"],
      };
    case "market_entry":
      return {
        accessGapWeight: 0.5,
        climateWeight: 0.5,
      };
    case "benchmarking":
      return {
        accessGapWeight: 0.5,
        climateWeight: 0.5,
        incomeGroups: ["Low income", "Lower middle income", "Upper middle income", "High income"],
      };
    default:
      return {};
  }
}
