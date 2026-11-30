# InclusiFin

**Market Screening for Financial Inclusion & Sustainable Finance**

> Built for the **10Alytics Global Hackathon 2026 — Finance Track**

InclusiFin is an institutional market research tool for fintechs, banks, impact investors, development banks, donors, NGOs, governments, and regulators. Financial institutions can use it to screen markets; development partners and public bodies can use the same country benchmarks to guide program and policy research. It compares observed borrower accounts with peer benchmarks and groups markets into evidence tiers to help teams decide what to research next. These comparisons are not evidence of future growth and do not recommend where to invest.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
inclusifin/
├── data/app_data/             # Canonical, committed app JSON artifacts
├── pipeline/                  # Research data preparation
│   ├── build_web_data.py      # Builds app data from research inputs
│   └── requirements.txt
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── page.tsx           # Market Entry Scorecard
│   │   ├── country/[iso3]/    # Country Deep-Dive
│   │   └── methodology/       # Model limits and formulas
│   ├── components/            # React components
│   ├── lib/                   # Scoring engine, simulator, types
│   └── data/                  # App copies of the committed JSON artifacts
└── data/raw/                  # Research input data
```

`data/app_data/*.json` is the canonical app data. The corresponding files in
`src/data/` must match; CI checks that they stay synchronized. The app runs from
these committed artifacts and does not need the Python pipeline at startup.

The guided goal form is deterministic and requires no AI API key. The optional
Gemini goal box translates natural-language goals into the same validated form
settings; the deterministic scoring engine still computes the shortlist. To
enable Gemini locally, set `GEMINI_API_KEY` in `.env`. Keep the key server-side
and never prefix it with `NEXT_PUBLIC_`. Without a key, use the guided form as
usual. InclusiFin is designed for organizational research teams rather than
individual consumers.

## 📊 Data Sources

- **IMF Financial Access Survey (FAS):** Depositors & borrowers per 1,000 adults
- **IMF World Economic Outlook (WEO):** GDP per capita, growth, unemployment
- **IMF Climate-Driven INFORM Risk:** Climate hazard, vulnerability, coping capacity
- **IMF-Adapted ND-GAIN Index:** Climate readiness scores
- **World Bank WDI:** Mobile subscriptions, internet users, CO₂, renewable energy

## ⚠️ Limitations

- **Accounts ≠ People:** Borrower data counts reported accounts per 1,000 adults, not unique individuals.
- **Benchmark, Not Growth Signal:** Headroom did not predict later growth beyond the catch-up effect from low starting levels in the backtest. Treat it as a benchmark, not evidence that growth will follow.
- **Large Scenario Error:** About half of what-if estimates miss by more than ~57%. Scenario coefficients describe differences between countries; they are not proven causes or evidence of what future changes will cause.
- **Possible Is Not Proof:** The possible tier begins beyond the 50% error band; chance alone can reach that threshold about half the time.
- **Uneven Coverage:** Borrower data covers 103 countries from 2019–2024; only 9 are in West Africa. Coverage and number of years vary by country.
- **Country-Level Granularity:** Results do not assess individual customers, competitors, regulation, currency risk, or local operating conditions.

## 🏗️ Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS + Lucide icons
- **Charts:** Recharts
- **AI:** Google Gemini API (`@google/genai`)
- **Data Pipeline:** Python (pandas, scikit-learn, numpy)
