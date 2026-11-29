# InclusiFin — Team Issue Tracker

> Plan changed to **headroom vs peers** (`data/app_data`).
> Implementation branch: `feat/model-limits-explainer` · Target: `main` · Last updated: 2026-11-29

---

## Status legend

| Marker | Meaning |
|--------|---------|
| `[ ]` | Open |
| `[~]` | In progress |
| `[x]` | Done |
| 🔴 | High / blocking for MVP |
| 🟡 | Medium |
| 🟢 | Low / after MVP |

---

## Current state

| Item | Status |
|------|--------|
| Next.js scaffold, CI, earlier UI/Gemini/scoring work on `main` | ✅ |
| Canonical `data/app_data/` (countries, goal_spec, meta, slider_model) | ✅ |
| Docs: team briefing + modeling notebook | ✅ |
| Obsolete gap/model_results CSVs removed | ✅ |
| `src/data/` swapped to new schema | ✅ |
| `src/lib/types.ts` + `validation.ts` updated for app_data | ✅ |
| MVP-1 scoring and MVP-3/4 Path A form + shortlist | ✅ |
| Country detail redesign | 🟡 MVP-5 implemented; acceptance validation pending |
| Methodology and honesty panel | ✅ MVP-6 complete |
| MVP-2 slider simulator | 🟡 Implemented and integrated into country pages; acceptance validation pending |
| Legacy Gemini Goal Box/API and old-schema simulator surfaces | ✅ removed from this branch |
| README/CI review and MVP-8 acceptance | ⏳ outstanding |

**Wording rules (judges will read these):** say “headroom vs peers”, “benchmark”, “first screen”, “shortlist”. Never say “opportunity gap”, “predicts growth”, “forecast”, or “simulates your moves”. Never show one exact expected value — show `range_low`–`range_high` (rounded).

---

## Remaining issues → MVP

> Build order from `data/app_data/AGENT_BRIEF.md`: Goal form → Ranking → Country card → What-if → Honesty panel. Ship Path A with **no API key**.

### MVP-1 — Rebuild scoring & ranking engine · ✅ Complete

**Priority:** 🔴 High · **Role:** Full-stack / Data · **Status:** Complete
**Branch context:** `feat/scoring-engine` → `main`

**Files:** `src/lib/scoring.ts`, `src/lib/scoring.test.ts`, consume `goal_spec.json` + `countries.json`

- [x] Replace gap/green composite with:
  `score = sum(weight * score_field) * 100` using `goal_spec` weights
- [x] Filter by `region` (`all` | `west_africa`), `income_band`, and climate-weight handling per brief
- [x] Group the shortlist by tier (`strong` → `clear` → `possible` → `within_range`)
- [x] Add a short reason per country; do **not** claim #3 beats #4 within a tier
- [x] Add unit tests for the new schema (Nigeria smoke: actual ~31, range ~35–240, tier `clear`, `below_peers`)

**Depends on:** types/validation ✅ · app_data ✅

---

### MVP-2 — Rebuild what-if simulator (slider_model)

**Priority:** 🔴 High · **Role:** Full-stack · **Owner:** Adetayo Adeloye (`SpectraOS`)
**Status:** Implemented and integrated into country pages on `feat/country-deep-dive`; acceptance validation pending · **Issue:** `Anorak100/Inclusifin#9`

**Files:** `src/lib/simulator.ts`, `src/components/WhatIfSimulator.tsx`, `src/data/slider_model.json`

- [x] Implement live browser formula from README:
  `new_expected = expm1(log1p(expected) + sum(coef[f] * (new[f] - base[f])))`
- [x] Income via `log_gdp_pc` with `ln(1 + pct_change)`; clamp all inputs to bounds
- [x] Grey out / de-emphasize weak levers (urbanisation, renewable share)
- [x] Label as **patterns across countries**, not causes or forecasts
- [ ] Check: Nigeria +10 internet points ≈ **+15%** to expected value
- [x] Never display a single exact expected as the hero number — show range when presenting outcomes

**Depends on:** MVP-1 (or can proceed in parallel once types are stable ✅)

---

### MVP-3 — Goal form (Path A only) · ✅ Complete

**Priority:** 🔴 High · **Role:** Frontend · **Owner:** _unassigned_

**Files:** `src/components/GuidedGoalForm.tsx`, `src/app/page.tsx`, `goal_spec.json`

- [x] Goal type from `goal_spec.json` (`sme_lending`, `digital_finance`, `green_lending`, `market_entry`, `benchmarking`)
- [x] Region: `all` / `west_africa`
- [x] Income band: GDP-per-person **proxy** (say so in UI copy)
- [x] Climate weight: `low` / `medium` / `high`
- [x] Works with **no AI / no API key**
- [x] Remove or hide old preset/weight sliders that don’t match app_data

---

### MVP-4 — Ranking / shortlist UI · ✅ Complete

**Priority:** 🔴 High · **Role:** Frontend · **Owner:** _unassigned_

**Files:** `src/components/MarketRankingTable.tsx` (or replace), home scorecard

- [x] Show shortlist grouped by tier with distinct accessible colours
- [x] Copy: “first screen” / “shortlist” — not opportunity ranking that implies #3 > #4 within tier
- [x] Surface headroom, actual, typical range (rounded), direction
- [x] Mark `possible` clearly as **not proof** (~50% by chance alone)
- [x] Mobile-friendly layout

---

### MVP-5 — Country card (deep-dive) · 🟡 In progress

**Priority:** 🔴 High · **Role:** Frontend · **Owner:** _unassigned_

**Files:** `src/app/country/[iso3]/page.tsx`, charts components

- [x] Actual vs typical range as **marker + band** (never a lone exact expected)
- [x] Tier badge + direction (`below_peers` / `ahead_of_peers`)
- [x] Headroom and starting level (actual)
- [x] Add momentum and climate-score details
- [x] Show key country indicators and note that renewable share includes traditional fuels
- [x] Add a “What this cannot tell you” note on every country screen
- [x] Wire the what-if simulator (MVP-2) into the page
- [x] Static routes for ~103 countries with borrower data

---

### MVP-6 — Honesty / limits panel (must-have) · ✅ Complete

**Priority:** 🔴 High · **Role:** Frontend / Content · **Owner:** _unassigned_

**Files:** `src/components/LimitsBanner.tsx` (rewrite), visible on home + country

- [x] State headroom did **not** predict later growth in backtest (mostly catch-up from low levels) — it is a **benchmark**
- [x] Explain that about half of scenario estimates miss by more than ~57%; clarify that possible headroom is not proof
- [x] Coverage: 103 countries with borrower data; only **9** in West Africa
- [x] Country-level only — no individual customers, competitors, rules, or currency risk
- [x] Displayed benchmark values and coverage counts come from JSON data

---

### MVP-7 — Retire / rewire old surfaces · 🟡 In progress

**Priority:** 🟡 Medium · **Role:** Full-stack · **Owner:** _unassigned_

- [x] Remove `GoalBox` + `/api/goal`; AI remains optional after core MVP
- [x] Rewrite `methodology/page.tsx` for headroom, tiers, and error bands
- [ ] Fix CI pipeline job if it still expects deleted `opportunity_gap_*.csv` / old `build_web_data` contract
- [ ] Update `README.md` for app_data + wording rules
- [x] Delete dead imports and old-schema UI/API surfaces

---

### MVP-8 — Nigeria demo acceptance + phone pass · 🟡 In progress

**Priority:** 🔴 High · **Role:** Everyone · **Owner:** _unassigned_

- [x] Nigeria data: actual 31.2, typical range 35–241, tier `clear`, direction `below_peers`
- [ ] What-if: +10 internet → ≈ +15% expected (pending MVP-2 integration)
- [x] Path A form works without Gemini or an API key
- [x] Phone layout checked with no horizontal overflow
- [x] No exact expected value shown as the primary figure
- [ ] Final browser-console and end-to-end acceptance pass

---

## After MVP (do not start before 1–4 work)

| Item | Notes |
|------|--------|
| AI Goal Box (Gemini) | Optional; Path A is enough for core MVP |
| 3D globe (`react-globe.gl`) | Optional polish |
| Close-the-gap calculator | Optional |
| Vercel production deploy | After MVP-8 acceptance |
| Pitch deck / demo GIF / credits | Presentation prep |

---

## Earlier work (superseded or done on old schema)

Kept for history. Treat UI/engine pieces as **rebuild targets**, not finished MVP.

| Issue | Status | Note |
|-------|--------|------|
| Issue 1 — Panel enrichment | ✅ | Panel kept as research artifact; app uses `app_data` now |
| Issue 2 — UI polish | ✅ (old UI) | Re-apply polish on new screens |
| Issue 3 — Gemini Goal Box | ✅ (old API) | Optional after MVP screens 1–4 |
| Issue 6 — Scoring validation | ✅ (old engine) | Replaced by MVP-1 tests |
| Issue 4 / 5 / 7 / 8 (old tracker) | → reframed | See MVP-5, After MVP, MVP-7, pitch |

---

## Suggested work order

1. **MVP-2** finish the assigned slider_model simulator and integrate it
2. **MVP-5** complete momentum/climate details and wire the simulator into country pages
3. **MVP-7** review CI and update the README
4. **MVP-8** run Nigeria, phone, and browser-console acceptance
5. Deploy + pitch after MVP acceptance

---

## Quick start

```bash
git clone <repo-url>
cd Hackathon   # or Inclusifin
git checkout main
npm install
npm run dev    # → http://localhost:3000
```

Read first: `data/app_data/README_app_data.md` and `data/app_data/AGENT_BRIEF.md`.

---

## Project structure (MVP-relevant)

```
Hackathon/
├── data/
│   ├── app_data/                 ← canonical JSON + brief
│   │   ├── countries.json
│   │   ├── goal_spec.json
│   │   ├── meta.json
│   │   ├── slider_model.json
│   │   ├── README_app_data.md
│   │   └── AGENT_BRIEF.md
│   └── raw/
│       └── inclusifin_panel.csv  ← research only; do not rebuild model in app
├── docs/
│   ├── InclusiFin_Team_Briefing.pdf
│   └── inclusifin_model.ipynb
└── src/
    ├── data/                     ← app-consumed copies of app_data JSON
    ├── lib/                      ← types, validation, scoring ✅; MVP-2 simulator pending
    ├── components/               ← Path A, shortlist, and limits UI in place
    └── app/                      ← country detail, methodology, and shortlist in place
```
