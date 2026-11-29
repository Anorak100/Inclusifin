# InclusiFin

**Market Screening for Financial Inclusion & Sustainable Finance**

> Built for the **10Alytics Global Hackathon 2026 — Finance Track**

InclusiFin is a country-level research screening tool for banks, fintech lenders, and impact investors. It compares observed borrower accounts with peer benchmarks and groups markets into evidence tiers to help teams decide what to research next. These comparisons are not evidence of future growth and do not recommend where to invest.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Generate data artifacts (requires Python 3.10+)
cd pipeline && pip install -r requirements.txt && python build_web_data.py && cd ..

# Set up environment (optional — for AI goal box)
cp .env.example .env.local
# Add your GEMINI_API_KEY to .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
inclusifin/
├── pipeline/                  # Python data prep & JSON export
│   ├── build_web_data.py      # Merge CSVs → src/data/*.json
│   └── requirements.txt
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── page.tsx           # Market Entry Scorecard
│   │   ├── country/[iso3]/    # Country Deep-Dive
│   │   ├── methodology/       # Model validation & formulas
│   │   └── api/goal/          # Gemini API route
│   ├── components/            # React components
│   ├── lib/                   # Scoring engine, simulator, types
│   └── data/                  # Generated JSON (committed for Vercel)
└── data/raw/                  # Input CSVs (at repo root level)
```

## 🧮 Two User Entry Paths

1. **Path A — Guided Goal Form:** Select presets, regions, income groups, and weights. Always works, no API key required.
2. **Path B — Natural-Language Goal Box:** Type a plain-English goal. Gemini extracts structured settings, runs the deterministic engine, and generates a grounded summary.

## 📊 Data Sources

- **IMF Financial Access Survey (FAS):** Depositors & borrowers per 1,000 adults
- **IMF World Economic Outlook (WEO):** GDP per capita, growth, unemployment
- **IMF Climate-Driven INFORM Risk:** Climate hazard, vulnerability, coping capacity
- **IMF-Adapted ND-GAIN Index:** Climate readiness scores
- **World Bank WDI:** Mobile subscriptions, internet users, CO₂, renewable energy

## ⚠️ Limitations

- **Accounts ≠ People:** Borrower data counts reported accounts per 1,000 adults, not unique individuals.
- **Benchmark, Not Growth Signal:** Headroom did not predict later growth beyond the catch-up effect from low starting levels in the backtest.
- **Large Scenario Error:** About half of what-if estimates miss by more than ~57%. Scenarios describe cross-country patterns, not causes or expected real-world outcomes.
- **Possible Is Not Proof:** The possible tier begins beyond the 50% error band; chance alone can reach that threshold about half the time.
- **Uneven Coverage:** Borrower data covers 103 countries from 2019–2024; only 9 are in West Africa. Coverage and number of years vary by country.
- **Country-Level Granularity:** Results do not assess individual customers, competitors, regulation, currency risk, or local operating conditions.

## 🏗️ Tech Stack

- **Framework:** Next.js 14+ (App Router, TypeScript)
- **Styling:** Tailwind CSS + Lucide icons
- **Charts:** Recharts
- **AI:** Google Gemini API (`@google/genai`)
- **Data Pipeline:** Python (pandas, scikit-learn, numpy)
