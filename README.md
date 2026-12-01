# InclusiFin

**Inclusive Financial Solutions**

## [LIVE DEMO: inclusifin.vercel.app](https://inclusifin.vercel.app)

InclusiFin is a B2B market-screening and benchmark intelligence system for
financial expansion and sustainability screening. It compares observed
borrower access with peer economies, adds climate context, and helps teams
build a research shortlist. Results are country-level benchmarks, not lending
decisions or evidence of future growth.

## Local development

Requirements: Node.js 20.9 or later (the minimum supported by the installed Next.js version).

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm ci
npm run build
npm run start
```

The project uses Next.js App Router and can be deployed to Vercel with the
default Next.js framework settings. The build does not require the research
pipeline or a Gemini API key.

The guided screening form and deterministic shortlist work without AI. To
enable the optional Gemini goal assistant in a deployment, add
`GEMINI_API_KEY` as a server-side environment variable for the relevant
environments in the hosting platform. Do not use a `NEXT_PUBLIC_` prefix or
commit the key. `.env.example` documents the variable for local setup.

## Project data

`data/app_data/*.json` contains the canonical app data. Matching files in
`src/data/` are committed copies used by the application. The app uses these
artifacts at runtime and does not rebuild the model.

The data covers borrower access alongside macroeconomic, digital access, and
climate indicators. Borrower counts are accounts per 1,000 adults, not unique
people. Ranges describe typical peer benchmarks. Country-level results do not
account for individual customers, competitors, local rules, or currency risk.
