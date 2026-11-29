# InclusiFin app data

countries.json - one record per country (103 with borrower data, 2019-2024)
- actual: average borrowers per 1,000 adults, 2019-24
- expected: what similar economies show (model prediction with the country held out)
- headroom = expected - actual (positive = fewer borrowers than peers). headroom_pct = headroom / expected
- tier: strong / clear / possible / within_range. Based on how far actual is from expected compared with the model's held-out errors:
    strong = beyond the 90% error band, clear = beyond the 80% band, possible = beyond the 50% band (chance alone gives about 50%, so this is NOT proof),
    within_range = read nothing into the gap
- direction: below_peers (headroom > 0) or ahead_of_peers
- range_low, range_high: the 80% typical range around expected. Show it as rounded numbers, never as one exact figure
- momentum: change in log borrowers, avg 2022-24 minus avg 2017-19 (null if missing)
- *_score fields: 0 to 1 percentile ranks (1 = more attractive for that goal)
- slider_base: current values of the what-if inputs; slider_ok false means an input is missing
- income_band: PROXY from GDP per person, not the official World Bank group

Ranking uses the selected goal's `goal_spec.json` weights: the weighted sum of
the five score fields is multiplied by 100. The climate setting adjusts the
three climate-related weights (`climate_safety_score`, `climate_readiness_score`,
and `renewable_score`) by 0.5x for low, 1x for medium, and 1.5x for high; all
weights are then normalized to sum to 1. Markets are grouped strong → clear →
possible → within_range, with source order preserved within each tier.

slider_model.json - run the what-if live in the app
  new_expected = expm1( log1p(expected) + sum(coef[f] * (new[f] - base[f])) )
  For income, change log_gdp_pc by ln(1 + pct_change). Clamp inputs to bounds.
  Effects are patterns across countries, NOT proven causes, and NOT a forecast.

Weak inputs (urbanisation, renewable share) have almost no effect; show them greyed or skip them.

Limits: headroom did not predict later growth in our backtest (it mostly mirrors low starting level).
Say "headroom vs peers", not "opportunity" or "forecast". Show tiers and ranges on every country screen; never a single exact expected value. West Africa has only 9 countries with borrower data.
