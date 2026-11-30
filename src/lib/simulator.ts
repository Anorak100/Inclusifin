import type { CountryRecord, SimulationResult, SliderBase, SliderModel } from "@/lib/types";

export type ScenarioInput = SliderBase & { incomePctChange: number };

export function simulateScenario(
  country: CountryRecord,
  model: SliderModel,
  scenario: ScenarioInput
): SimulationResult {
  const deltas: SliderBase = {
    log_gdp_pc: Math.log1p(scenario.incomePctChange / 100),
    mobile_subs_per100:
      scenario.mobile_subs_per100 - country.slider_base.mobile_subs_per100,
    internet_users_pct:
      scenario.internet_users_pct - country.slider_base.internet_users_pct,
    urban_pop_pct: scenario.urban_pop_pct - country.slider_base.urban_pop_pct,
    loans_pct_gdp: scenario.loans_pct_gdp - country.slider_base.loans_pct_gdp,
    renewable_energy_pct:
      scenario.renewable_energy_pct - country.slider_base.renewable_energy_pct,
  };
  const shift = (Object.keys(deltas) as Array<keyof SliderBase>).reduce(
    (total, key) => total + model.coef_per_unit[key] * deltas[key],
    0
  );
  const newExpected = Math.max(
    0,
    Math.expm1(Math.log1p(country.expected) + shift)
  );
  const scale = country.expected > 0 ? newExpected / country.expected : 1;

  return {
    newExpected,
    baselineRangeLow: country.range_low,
    baselineRangeHigh: country.range_high,
    scenarioRangeLow: Math.max(0, country.range_low * scale),
    scenarioRangeHigh: Math.max(0, country.range_high * scale),
    expectedPctChange: (Math.exp(shift) - 1) * 100,
  };
}

export function clampScenarioValue(
  key: keyof SliderBase,
  value: number,
  model: SliderModel
): number {
  const bounds = model.bounds[key];
  return Math.min(bounds[1] ?? value, Math.max(bounds[0] ?? value, value));
}
