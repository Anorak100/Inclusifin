# InclusiFin

**Market Screening for Financial Inclusion & Sustainable Finance**

> Built for the **10Alytics Global Hackathon 2026 — Finance Track**

InclusiFin is a market-screening and expansion decision-support web application for banks, fintech lenders, and impact investors. It identifies emerging markets where formal financial access is below what economic, digital, and climate indicators predict — and ranks them by a transparent Sustainable Inclusion Score.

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

- **Accounts ≠ People:** IMF FAS measures accounts per 1,000 adults, not unique individuals.
- **Country-Level Granularity:** Models screen *where* to investigate, not individual creditworthiness.
- **Associational, Not Causal:** Opportunity gaps and what-if simulations are statistical benchmarks, not treatment effects.
- **Data Coverage:** 190 countries, 2004–2024. Some countries have sparse coverage (< 3 years).

## 🏗️ Tech Stack

- **Framework:** Next.js 14+ (App Router, TypeScript)
- **Styling:** Tailwind CSS + Lucide icons
- **Charts:** Recharts
- **AI:** Google Gemini API (`@google/genai`)
- **Data Pipeline:** Python (pandas, scikit-learn, numpy)
