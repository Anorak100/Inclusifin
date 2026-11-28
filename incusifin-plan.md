# InclusiFin — Project Architecture & Build Blueprint

> **Purpose of this document:** Self-contained specification for an AI coding agent or developer to understand the **InclusiFin** project, scaffold the repository, implement the deterministic scoring/simulation engine, wire the Gemini goal-box API route, and deploy a working MVP for the **10Alytics Global Hackathon 2026 — Track 2: Finance Track**.

---

## 1. Hackathon Context & Core Problem

* **Competition:** 10Alytics Global Hackathon 2026 — Track 2 (Finance Track)
* **Problem Statement:** How can financial technology providers expand access to formal financial services and support small-business growth while encouraging responsible consumption, resource-efficient production, and environmentally sustainable investment?
* **Core Deliverables Required by Track 2:**
  1. A machine learning model predicting formal financial access/penetration from economic, digital, credit, and environmental/climate indicators.
  2. Identification of markets with resource-efficiency and sustainable-investment potential.
  3. Cross-country visibility into financial inclusion and sustainable finance states (rankings, peer comparisons, trends).
  4. Actionable insights into key drivers behind access and sustainable finance, plus an interactive scenario ("what-if") explorer.

---

## 2. Product Concept ("One Engine, Two Ways In")

**InclusiFin** is a market-screening and expansion decision-support web application for banks, fintech lenders, and impact investors.

* **Core Design Rule:** All numerical outputs, rankings, opportunity gaps, Sustainable Inclusion Scores, and what-if simulations come from **one deterministic scoring/prediction engine**. Generative AI (**Gemini**) never invents metrics or gives loan-approval/customer advice; it only parses natural-language goals into validated filter settings and writes short plain-language summaries grounded strictly in engine outputs.
* **Two User Entry Paths:**
  * **Path A — Guided Goal Form (Deterministic, No API Key Required):** Users select a goal preset (`sme_lending`, `digital_finance`, `green_lending`, `market_entry`, `benchmarking`) and adjust filters (`region`, `income_group`, `access_gap_weight`, `climate_weight`). Always works and acts as the zero-failure fallback.
  * **Path B — Natural-Language Goal Box (Gemini API):** Users type a plain-English goal (e.g., *"We are a Lagos fintech looking to expand SME lending in West Africa with low climate risk"*). A Next.js server route calls Gemini to extract structured JSON settings matching Path A's exact schema, populates/validates the form, runs the deterministic engine, and generates a concise, grounded explanation.

---

## 3. Verified Data Assets & Schemas

The data pipeline has already merged IMF and World Bank sources into `inclusifin_panel.csv` and generated baseline/tree model evaluations and country opportunity-gap tables.

### 3.1 Existing Data Files

1. **`inclusifin_panel.csv`** (3,808 rows × 46 columns; 190 countries; 2004–2024; ISO-3 keyed; regional aggregates removed)
   * **Sources Merged:**
     * IMF Financial Access Survey (FAS): depositors & borrowers per 1,000 adults, bank branches & ATMs per 100,000 adults, loans & deposits as % of GDP, mobile money accounts & agents.
     * IMF World Economic Outlook (WEO): GDP per capita (USD), GDP growth, population, unemployment.
     * IMF Climate-Driven INFORM Risk Indicator: climate hazard/exposure, vulnerability, lack of coping capacity.
     * IMF-Adapted ND-GAIN Index: climate vulnerability and readiness scores.
     * World Bank World Development Indicators (WDI): mobile subscriptions per 100 (`IT.CEL.SETS.P2`), internet users % (`IT.NET.USER.ZS`), urban population % (`SP.URB.TOTL.IN.ZS`), adult literacy % (`SE.ADT.LITR.ZS`), $\text{CO}_2$ per capita (`EN.GHG.CO2.PC.CE.AR5`), renewable energy share (`EG.FEC.RNEW.ZS`).
2. **`model_results_borrowers.csv`** (Primary target evaluation: **borrowers per 1,000 adults**)
   * Columns: `split`, `model`, `r2`, `mae`
   * Verified metrics:
     * `country_holdout`: Mean baseline ($R^2 = -0.034$, MAE $= 205.524$), Ridge ($R^2 = 0.562$, MAE $= 125.951$), Random Forest ($R^2 = 0.659$, MAE $= 94.777$), **Gradient Boosting ($R^2 = 0.672$, MAE $= 91.282$)**.
     * `later_years`: Mean baseline ($R^2 = -0.412$, MAE $= 219.914$), Ridge ($R^2 = 0.556$, MAE $= 128.081$), Random Forest ($R^2 = 0.728$, MAE $= 76.271$), **Gradient Boosting ($R^2 = 0.766$, MAE $= 71.778$)**.
3. **`model_results_depositors.csv`** (Secondary reference target: **depositors per 1,000 adults**)
   * Columns: `split`, `model`, `r2`, `mae`
   * Verified metrics: Random Forest achieves $R^2 = 0.603$ (`country_holdout`) and $R^2 = 0.699$ (`later_years`); Gradient Boosting achieves $R^2 = 0.561$ and $R^2 = 0.619$.
   * **Modeling Decision:** Use **borrowers per 1,000 adults** as the primary target because provider-reported depositor counts are heavily inflated by multi-account ownership (e.g., Nigeria averages ~1,548–1,914 depositor accounts vs. ~31 borrowers per 1,000 adults).
4. **`opportunity_gap_borrowers.csv`** (103 rows; 102 unique names — see duplicate-name note below)
   * Columns: `iso3`, `country`, `n_years`, `actual`, `predicted`, `gap` (where `gap = predicted - actual`)
   * Key anchor examples:
     * **Nigeria (`NGA`):** `actual = 31.19`, `predicted = 93.59`, `gap = +62.40` (primary West Africa expansion case study).
     * **Kenya (`KEN`):** `actual = 359.78`, `predicted = 56.83`, `gap = -302.95` (benchmark for a market where digital credit/mobile finance has already surged past macro-predicted baseline).
     * **High-income outliers in raw table:** Kuwait (`KWT`, `+268.20`), China (`CHN`, `+184.93`), Chile (`CHL`, `+174.36`), Saudi Arabia (`SAU`, `+173.29`) — **must be filterable by income group/region** so emerging-market shortlists are actionable.
5. **`opportunity_gap_depositors.csv`** (95 rows; 94 unique names)
   * Columns: `iso3`, `country`, `n_years`, `actual`, `predicted`, `gap`

### 3.2 Mandatory Data Hygiene & Enrichment Tasks

1. **Disambiguate `Congo` (`COG` vs. `COD`):** Both `opportunity_gap_borrowers.csv` and `opportunity_gap_depositors.csv` contain two rows with `country == "Congo"` (`COG` = Republic of the Congo; `COD` = Democratic Republic of the Congo). Always key records by `iso3` and normalize display names to `"Congo, Rep."` (`COG`) and `"Congo, Dem. Rep."` (`COD`).
2. **Attach Region & Income Group Metadata:** Enrich country JSON records with World Bank `region` (e.g., `Sub-Saharan Africa`, `West Africa` sub-region tag, `South Asia`, `Latin America & Caribbean`, `Middle East & North Africa`, `East Asia & Pacific`, `Europe & Central Asia`) and `income_group` (`Low income`, `Lower middle income`, `Upper middle income`, `High income`). If the World Bank metadata file is unavailable, derive a documented fallback tier from `inclusifin_panel.csv` GDP per capita thresholds and label it clearly.
3. **Export Clean Static JSON Artifacts for the Frontend:** Precompute and commit versioned JSON files under `src/data/` so the Next.js app requires zero heavy runtime database setup and starts cleanly on Vercel.

---

## 4. Recommended Tech Stack & Repository Structure

* **Framework:** Next.js 14+ (App Router) with TypeScript
* **Styling:** Tailwind CSS + `lucide-react` icons
* **Charts:** Recharts (for actual vs. predicted bar comparisons, historical country trends, and driver feature-importance bars)
* **AI SDK:** `@google/genai` (server-side only inside `src/app/api/goal/route.ts` using `GEMINI_API_KEY`)
* **Data Pipeline (Python):** `pandas`, `scikit-learn`, `numpy` in `pipeline/` to export JSON artifacts and precomputed/deterministic simulator coefficients

### Target Directory Scaffold

```text
inclusifin/
├── plan.md                          # This architecture & build guide
├── README.md                        # Quickstart, data sources, methodology & limits
├── package.json
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── .env.example                     # GEMINI_API_KEY=your_key_here
├── pipeline/                        # Python data prep & JSON export scripts
│   ├── build_web_data.py            # Merges panel + gap CSVs + metadata -> src/data/*.json
│   └── requirements.txt
├── data/raw/                        # Place input CSVs here for reproducible builds
│   ├── inclusifin_panel.csv
│   ├── model_results_borrowers.csv
│   ├── model_results_depositors.csv
│   ├── opportunity_gap_borrowers.csv
│   └── opportunity_gap_depositors.csv
└── src/
    ├── app/
    │   ├── layout.tsx               # App shell, header, epistemic disclaimer footer
    │   ├── page.tsx                 # Main Market Entry Scorecard (Goal Box + Guided Form + Ranked Shortlist)
    │   ├── country/[iso3]/
    │   │   └── page.tsx             # Country Deep-Dive (Actual vs Predicted, Drivers, Climate Fit, What-If Slider, Peers)
    │   ├── methodology/
    │   │   └── page.tsx             # Model validation metrics (R2/MAE), Sustainable Inclusion Score formula, Data Limits
    │   └── api/
    │       └── goal/
    │           └── route.ts         # POST: Gemini parses free-text goal -> validated GoalConfig + grounded summary
    ├── components/
    │   ├── GoalBox.tsx              # Natural-language goal input + AI summary banner + fallback alert
    │   ├── GuidedGoalForm.tsx       # Deterministic form controls (goal preset, region, income group, weights)
    │   ├── MarketRankingTable.tsx   # Sortable/filterable country shortlist with gap, green fit & composite score
    │   ├── NigeriaCaseStudyCard.tsx # Quick-load preset banner highlighting Nigeria & West Africa expansion scenario
    │   ├── CountryCharts.tsx        # Actual vs. predicted & historical trend visualizations
    │   ├── DriverBreakdown.tsx      # Feature drivers & structural context for selected country
    │   ├── WhatIfSimulator.tsx      # Interactive slider (mobile, internet, credit depth, renewable share)
    │   └── LimitsBanner.tsx         # Explicit methodological & data-scope guardrails
    ├── lib/
    │   ├── types.ts                 # TypeScript interfaces for CountryRecord, GoalConfig, ScoredMarket, SimulationResult
    │   ├── scoring.ts               # Deterministic Sustainable Inclusion Score & ranking engine
    │   ├── simulator.ts             # Deterministic what-if prediction & sensitivity calculator
    │   └── validation.ts            # Strict schema validation & clamping for GoalConfig (Form + Gemini output)
    └── data/                        # Generated JSON consumed by Next.js (committed for zero-config deploy)
        ├── countries.json           # Enriched country records (latest metrics, gaps, time series, climate indicators)
        └── model_meta.json          # Model R2/MAE benchmarks, feature importances, normalization bounds
```

---

## 5. Deterministic Engine Specifications (`src/lib/`)

### 5.1 `GoalConfig` Schema (`src/lib/types.ts` & `src/lib/validation.ts`)

Both Path A (Guided Form) and Path B (Gemini API) must produce and validate against this exact contract:

```ts
export type GoalPreset =
  | "sme_lending"
  | "digital_finance"
  | "green_lending"
  | "market_entry"
  | "benchmarking";

export interface GoalConfig {
  preset: GoalPreset;
  region: string;               // "ALL" | "West Africa" | "Sub-Saharan Africa" | ...
  incomeGroups: string[];       // e.g., ["Low income", "Lower middle income"]
  accessGapWeight: number;      // 0.0 to 1.0 (default 0.5)
  climateWeight: number;        // 0.0 to 1.0 (default 0.5)
  maxClimateRisk?: number;      // Optional INFORM risk ceiling (0-10)
  minDataYears: number;         // Default 3 (filters out sparse-coverage countries)
}
```

### 5.2 Sustainable Inclusion Score (`src/lib/scoring.ts`)

Keep the composite formula transparent, bounded to $[0, 100]$, and inspectable in the UI:

1. **Normalized Opportunity Gap Score ($S_{\text{gap}} \in [0, 100]$):**
   * Derived from borrower opportunity gap (`predicted - actual`), winsorized at the 5th and 95th percentiles across eligible countries and min-max scaled to $[0, 100]$.
   * Higher score = larger positive gap between model-expected borrower penetration and observed penetration.
2. **Sustainable & Climate Readiness Score ($S_{\text{green}} \in [0, 100]$):**
   * Weighted combination of normalized latest indicators from `inclusifin_panel.csv`:
     * Higher **ND-GAIN Climate Readiness** (positive weight, e.g., 35%)
     * Higher **Renewable Energy Share** (`EG.FEC.RNEW.ZS`, positive weight, e.g., 30%)
     * Lower **INFORM Climate Risk** (inverted score, positive weight, e.g., 20%)
     * Lower **$\text{CO}_2$ per Capita** (`EN.GHG.CO2.PC.CE.AR5`, inverted within peer group, e.g., 15%)
   * If a secondary indicator is missing for a country's latest year, re-normalize weights across available sustainability fields and record `greenDataCompleteness` (`0–100%`) so judges see missing-data transparency.
3. **Composite Market Entry Score ($S_{\text{total}} \in [0, 100]$):**
   $$S_{\text{total}} = \frac{w_{\text{gap}} \cdot S_{\text{gap}} + w_{\text{climate}} \cdot S_{\text{green}}}{w_{\text{gap}} + w_{\text{climate}}}$$
   *(Fallback to equal $0.5 / 0.5$ weights if both weights are set to $0$.)*

### 5.3 What-If Simulator (`src/lib/simulator.ts`)

* Allow users on `/country/[iso3]` to adjust 4 interpretable policy/market levers around the country's baseline:
  1. **Mobile Subscriptions per 100** (`+0` to `+30`)
  2. **Internet Users %** (`+0%` to `+25%`)
  3. **Domestic Credit / Loans % of GDP** (`+0%` to `+15%`)
  4. **Renewable Energy Share %** (`+0%` to `+20%`)
* Compute updated predicted borrower penetration using exported model sensitivities / precomputed response grid so **JavaScript outputs match Python model behavior** without requiring a live Python backend on Vercel.
* Label the simulator explicitly as an **associational sensitivity explorer**, not a causal forecast.

---

## 6. Gemini API Route Contract (`src/app/api/goal/route.ts`)

* **Endpoint:** `POST /api/goal`
* **Input:** `{ prompt: string, currentConfig?: GoalConfig }`
* **Behavior:**
  1. Validate `prompt` (non-empty string, max 500 chars). If `GEMINI_API_KEY` is missing or rate-limited, return HTTP `200` with `{ fallback: true, message: "AI assistant unavailable; using guided form settings." }` so the UI seamlessly falls back to Path A.
  2. Call Gemini (`gemini-2.5-flash`) with **Structured Outputs (JSON Schema)** to map the user's text into `GoalConfig` + `clarifyingQuestion: string | null` + `outOfScope: boolean`.
  3. Run `validateGoalConfig()` on the returned JSON to clamp weights and verify region/income-group enums.
  4. Run the deterministic `rankMarkets(countries, validatedConfig)` engine in TypeScript on the server.
  5. Pass **only** the validated `GoalConfig` and the **top 5 engine-computed country records** back to Gemini to generate a 3–4 sentence plain-language summary citing exact figures from those 5 records.
* **Strict Prompt Guardrails:**
  * Never invent statistics not present in the provided JSON payload.
  * Never evaluate individual borrowers or answer personal loan-approval questions (`outOfScope: true` -> polite redirect to market-level screening).
  * Always describe opportunity gaps as structural model benchmarks rather than guaranteed credit demand.

---

## 7. Epistemic Guardrails & UI Disclaimers (Mandatory on Every Page)

To pass technical Q&A with hackathon judges, display a concise **Data Scope & Limitations** panel (`LimitsBanner.tsx`) and ensure copy follows these rules:

1. **Accounts vs. People:** IMF FAS measures provider-reported accounts per 1,000 adults, not unique individuals; one adult can hold multiple accounts (explaining why depositor counts exceed 1,000 in markets like Nigeria).
2. **Country-Level Granularity:** Models operate at sovereign country-year level (`190` countries, `2004–2024`). They screen *where* to investigate expansion, not individual borrower creditworthiness.
3. **Opportunity Gap Interpretation:** `gap = predicted - actual` indicates borrower penetration below what similar economic, digital, and climate indicators predict—it can reflect regulatory barriers or non-bank/mobile-money substitution (as seen in Kenya), not guaranteed unmet demand.
4. **What-If Slider Framing:** Reflects model-learned statistical associations, not causal treatment effects.

---

## 8. Agent Execution Checklist (Build Order)

1. **Step 1 — Scaffold Project:** Initialize Next.js (TypeScript + Tailwind + App Router), install `recharts`, `lucide-react`, and `@google/genai`, and create the directory layout in Section 4.
2. **Step 2 — Build Data Export Script (`pipeline/build_web_data.py`):**
   * Load the CSVs from `data/raw/`.
   * Disambiguate `COG` (`Congo, Rep.`) and `COD` (`Congo, Dem. Rep.`).
   * Attach region (`West Africa` tag for `NGA`, `GHA`, `SEN`, `CIV`, `MLI`, `BFA`, `NER`, `GIN`, `BEN`, `TGO`, `SLE`, `LBR`, `MRT`, `GMB`, `GNB`, `CPV`) and income group metadata.
   * Export `src/data/countries.json` and `src/data/model_meta.json`.
3. **Step 3 — Implement Deterministic Engine (`src/lib/`):** Build `types.ts`, `validation.ts`, `scoring.ts`, and `simulator.ts`, plus unit checks confirming Nigeria (`NGA`) ranks prominently under a West Africa SME/green-lending preset without high-income Gulf/East Asian outliers leaking into emerging-market filters.
4. **Step 4 — Build UI Pages & Components (`src/app/` & `src/components/`):**
   * `/` (Market Entry Scorecard: `GoalBox`, `GuidedGoalForm`, `NigeriaCaseStudyCard`, `MarketRankingTable`, `LimitsBanner`)
   * `/country/[iso3]` (Country Scorecard: `CountryCharts`, `DriverBreakdown`, `WhatIfSimulator`, peer comparison)
   * `/methodology` (Model validation table from `model_results_borrowers.csv` & `model_results_depositors.csv`, Sustainable Inclusion Score equations, data sources & limitations)
5. **Step 5 — Wire Gemini Goal-Box Route (`/api/goal`):** Implement structured extraction, validation, deterministic engine execution, grounded summary generation, and graceful fallback when `GEMINI_API_KEY` is absent or throttled.
6. **Step 6 — Verify Clean Build:** Run `npm run build` and smoke-test both Path A (Guided Form) and Path B (Goal Box + Nigeria/West Africa demo flow).