// ===========================================================================
// InclusiFin — Core TypeScript Types
// ===========================================================================

/** Goal presets for the guided form */
export type GoalPreset =
  | "sme_lending"
  | "digital_finance"
  | "green_lending"
  | "market_entry"
  | "benchmarking";

/** Validated goal configuration — both Path A and Path B produce this */
export interface GoalConfig {
  preset: GoalPreset;
  region: string;               // "ALL" | "West Africa" | "Sub-Saharan Africa" | ...
  incomeGroups: string[];       // e.g., ["Low income", "Lower middle income"]
  accessGapWeight: number;      // 0.0 to 1.0 (default 0.5)
  climateWeight: number;        // 0.0 to 1.0 (default 0.5)
  maxClimateRisk?: number;      // Optional INFORM risk ceiling (0-10)
  minDataYears: number;         // Default 3
}

/** Borrower or depositor gap data */
export interface GapData {
  actual: number;
  predicted: number;
  gap: number;
  nYears: number;
}

/** Compact yearly series for country charts */
export interface CountryYearPoint {
  year: number;
  borrowersPer1000?: number;
  depositorsPer1000?: number;
}

/** Enriched country record from countries.json */
export interface CountryRecord {
  iso3: string;
  country: string;
  region: string;
  subRegion: string | null;
  incomeGroup: string;
  borrower?: GapData;
  depositor?: GapData;
  latestYear?: number;
  timeSeries?: CountryYearPoint[];
  // Climate & sustainability indicators (from panel when available)
  ndGainReadiness?: number;
  renewableEnergyShare?: number;
  informClimateRisk?: number;
  co2PerCapita?: number;
  // Digital & economic indicators
  mobileSubscriptionsPer100?: number;
  internetUsersPct?: number;
  domesticCreditGdpPct?: number;
  gdpPerCapitaUsd?: number;
  urbanPopulationPct?: number;
  adultLiteracyPct?: number;
}

/** Scored market result from the ranking engine */
export interface ScoredMarket {
  iso3: string;
  country: string;
  region: string;
  subRegion: string | null;
  incomeGroup: string;
  gapScore: number;           // S_gap ∈ [0, 100]
  greenScore: number;         // S_green ∈ [0, 100]
  greenDataCompleteness: number; // 0–100%
  totalScore: number;         // S_total ∈ [0, 100]
  borrowerGap: number;
  borrowerActual: number;
  borrowerPredicted: number;
  rank: number;
}

/** What-if simulation inputs (deltas from baseline) */
export interface SimulationInput {
  mobileSubscriptionsDelta: number;    // +0 to +30
  internetUsersDelta: number;          // +0% to +25%
  domesticCreditDelta: number;         // +0% to +15%
  renewableEnergyDelta: number;        // +0% to +20%
}

/** What-if simulation result */
export interface SimulationResult {
  baselinePredicted: number;
  adjustedPredicted: number;
  delta: number;
  contributions: {
    mobile: number;
    internet: number;
    credit: number;
    renewable: number;
  };
}

/** Model metadata from model_meta.json */
export interface ModelMeta {
  targets: Record<string, {
    primary: boolean;
    unit: string;
    models: Record<string, {
      r2_country_holdout: number;
      mae_country_holdout: number;
      r2_later_years: number;
      mae_later_years: number;
    }>;
  }>;
  featureImportances: Record<string, number>;
  normalizationBounds: Record<string, { min?: number; max?: number; p5?: number; p95?: number }>;
  simulatorCoefficients: Record<string, number>;
  panelDerived?: boolean;
  panelRows?: number;
}

/** Gemini API route response */
export interface GoalApiResponse {
  config: GoalConfig;
  markets: ScoredMarket[];
  summary?: string;
  clarifyingQuestion?: string;
  outOfScope?: boolean;
  fallback?: boolean;
  rateLimited?: boolean;
  message?: string;
}
