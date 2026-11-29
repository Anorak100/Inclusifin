# InclusiFin: brief for the coding agent

Build the InclusiFin web app (Next.js + TypeScript + Tailwind, deploy on Vercel).
InclusiFin helps a business choose where to expand lending by comparing countries with similar economies ("headroom vs peers"), with climate in the choice.

## Use ONLY these files (put them in /data)
- app_data/countries.json   one record per country (103 countries with borrower data)
- app_data/slider_model.json  coefficients for the what-if scenarios (run live in the browser)
- app_data/goal_spec.json   goal types and score weights
- app_data/meta.json        error bands, tier rules and counts
- app_data/README_app_data.md  field definitions and the slider formula (read this first)
- inclusifin_panel.csv and inclusifin_model.ipynb are the data and the code that made the files. Do not rebuild the model.

## Do NOT use
- opportunity_gap_*.csv and model_results_*.csv. They are OLD outputs (older model, wrong wording, no tiers).
- Any old sliders.json.

## Wording rules (important, judges will read these)
- Say "headroom vs peers", "benchmark", "first screen", "shortlist".
- Never say "opportunity gap", "predicts growth", "forecast", or "simulates your moves".
- Scenarios are "patterns across countries", not proven causes and not forecasts.
- Never show one exact expected value. Show the typical range (range_low to range_high), rounded.

## Tiers (field: tier, direction)
strong, clear, possible, within_range. Colour them distinctly and accessibly. "possible" is NOT proof (chance alone gives about 50%).
Countries with no borrower data are not in countries.json: show them as grey "no borrower data" (a separate all-countries file may be added).

## Screens to build, in this order
1. Goal form: choose goal type (goal_spec.json), region (all / west_africa), income band (a rough GDP proxy, say so), climate weight.
2. Ranking: score = sum(weight * score_field) * 100 using the goal's weights. Show results grouped by tier, with a short reason each. Do not claim #3 beats #4 within a tier.
3. Country card: actual vs typical range (a dot and a band), tier badge, headroom, starting level, momentum, key indicators, climate scores, and a "what this cannot tell you" note. Note: the renewable share includes traditional fuels.
4. What-if scenarios using slider_model.json. Formula in the README. Clamp to bounds. Label as patterns across countries. Urbanisation and renewable share have almost no effect: grey them out.
5. Optional later: 3D globe (react-globe.gl), a close-the-gap calculator, an AI goal box. Do not start these until 1-4 work.

## Must-have honesty panel (visible in the app)
- Headroom did not predict later growth in our backtest (it mostly mirrors catch-up from low levels). It is a benchmark.
- The model's typical miss is large (half of estimates miss by more than about 57%). Only strong and clear gaps are worth attention.
- Borrower data covers 103 countries; only 9 in West Africa.
- Country-level only. No individual customers, competitors, rules or currency risk.

## Checks before finishing
- Every number on screen comes from the JSON files.
- Nigeria: actual about 31, typical range about 35 to 240, tier clear, direction below_peers.
- The what-if for Nigeria +10 points internet gives about +15% to the expected value.
- The form works with no AI or API key.
- Works on a phone. No console errors. No exact expected values shown.
