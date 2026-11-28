// ===========================================================================
// InclusiFin — Deterministic What-If Simulator
// ===========================================================================
// Reflects model-learned statistical associations, NOT causal treatment effects.

import type { CountryRecord, SimulationInput, SimulationResult } from "./types";

// ---------------------------------------------------------------------------
// Default sensitivity coefficients (from Gradient Boosting partial dependence)
// These approximate how predicted borrower penetration changes per unit
// change in each lever. Will be replaced by actual model exports.
// ---------------------------------------------------------------------------
// Fallback coeffs (panel-derived GB mean +1 unit effects). Prefer
// model_meta.json simulatorCoefficients when callers pass them in.
const DEFAULT_COEFFICIENTS = {
  mobile_subscriptions_per_100: 0.2198,
  internet_users_pct: -0.0739,
  domestic_credit_gdp_pct: 0.9214,
  renewable_energy_share: 2.3031,
};

/** Slider bounds for each lever */
export const SIMULATOR_BOUNDS = {
  mobileSubscriptionsDelta: { min: 0, max: 30, step: 1, unit: "per 100 people" },
  internetUsersDelta: { min: 0, max: 25, step: 1, unit: "%" },
  domesticCreditDelta: { min: 0, max: 15, step: 0.5, unit: "% of GDP" },
  renewableEnergyDelta: { min: 0, max: 20, step: 1, unit: "%" },
} as const;

/**
 * Run a what-if simulation for a country.
 *
 * Takes the country's baseline predicted borrower penetration and applies
 * marginal sensitivity coefficients for each lever delta.
 *
 * @param country - The country record with baseline data
 * @param input - The delta adjustments from the user's sliders
 * @param coefficients - Optional override coefficients
 * @returns SimulationResult with baseline, adjusted, delta breakdown
 */
export function simulate(
  country: CountryRecord,
  input: SimulationInput,
  coefficients?: Record<string, number>
): SimulationResult {
  const coeff = coefficients ?? DEFAULT_COEFFICIENTS;
  const baseline = country.borrower?.predicted ?? 0;

  const contributions = {
    mobile:
      input.mobileSubscriptionsDelta *
      (coeff.mobile_subscriptions_per_100 ?? DEFAULT_COEFFICIENTS.mobile_subscriptions_per_100),
    internet:
      input.internetUsersDelta *
      (coeff.internet_users_pct ?? DEFAULT_COEFFICIENTS.internet_users_pct),
    credit:
      input.domesticCreditDelta *
      (coeff.domestic_credit_gdp_pct ?? DEFAULT_COEFFICIENTS.domestic_credit_gdp_pct),
    renewable:
      input.renewableEnergyDelta *
      (coeff.renewable_energy_share ?? DEFAULT_COEFFICIENTS.renewable_energy_share),
  };

  const totalDelta =
    contributions.mobile +
    contributions.internet +
    contributions.credit +
    contributions.renewable;

  return {
    baselinePredicted: Math.round(baseline * 100) / 100,
    adjustedPredicted: Math.round((baseline + totalDelta) * 100) / 100,
    delta: Math.round(totalDelta * 100) / 100,
    contributions: {
      mobile: Math.round(contributions.mobile * 100) / 100,
      internet: Math.round(contributions.internet * 100) / 100,
      credit: Math.round(contributions.credit * 100) / 100,
      renewable: Math.round(contributions.renewable * 100) / 100,
    },
  };
}

/** Create a default (zero-delta) simulation input */
export function defaultSimulationInput(): SimulationInput {
  return {
    mobileSubscriptionsDelta: 0,
    internetUsersDelta: 0,
    domesticCreditDelta: 0,
    renewableEnergyDelta: 0,
  };
}
