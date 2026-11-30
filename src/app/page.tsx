import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Clock,
  Database,
  Globe,
  Landmark,
  Layers,
  Leaf,
  Target,
  Zap,
} from "lucide-react";
import type { CountryRecord } from "@/lib/types";
import { formatCurrency, formatPercent, formatRange, formatWhole } from "@/lib/presentation";
import ScreeningWorkspace from "@/components/ScreeningWorkspace";
import RangeBar from "@/components/RangeBar";
import MarketTierBadge from "@/components/MarketTierBadge";
import countriesData from "@/data/countries.json";
import metaData from "@/data/meta.json";
import goalSpecData from "@/data/goal_spec.json";

/* ── Static data ── */

const countries = countriesData as CountryRecord[];
const nigeria = countries.find((c) => c.iso3 === "NGA");
const westAfricaCount = countries.filter((c) => c.west_africa).length;
const tierCount = Object.keys(metaData.tier_rules).length;
const goalCount = Object.keys(goalSpecData.goal_types).length;

type Icon = typeof Clock;

const problems: {
  icon: Icon;
  number: string;
  title: string;
  body: string;
  iconBg: string;
}[] = [
  {
    icon: Clock,
    number: "01",
    title: "Research is slow and siloed",
    body: "Country-by-country field research takes months. Teams need a transparent, comparable first screen to decide where to focus.",
    iconBg: "bg-brand-violet text-white",
  },
  {
    icon: BarChart3,
    number: "02",
    title: "Access gaps need context",
    body: "Fewer borrowers can reflect lower income, not unmet demand. We compare observed access with typical ranges in peer economies of similar income and digital reach.",
    iconBg: "bg-brand-gold text-brand-plum",
  },
  {
    icon: Leaf,
    number: "03",
    title: "Climate changes the picture",
    body: "Market research often separates financial access from environmental exposure. InclusiFin brings climate risk, readiness, and renewable energy into goal-weighted scoring.",
    iconBg: "bg-brand-coral text-white",
  },
];

const steps: {
  icon: Icon;
  number: string;
  title: string;
  detail: string;
  badgeClass: string;
}[] = [
  {
    icon: Database,
    number: "01",
    title: "Merge data sources",
    detail:
      "Macro, digital-access, and climate indicators from international databases.",
    badgeClass: "bg-brand-plum text-white",
  },
  {
    icon: BarChart3,
    number: "02",
    title: "Benchmark against peers",
    detail:
      "An ensemble model estimates typical borrower ranges for comparable economies.",
    badgeClass: "bg-brand-violet text-white",
  },
  {
    icon: Layers,
    number: "03",
    title: "Assign evidence tiers",
    detail: `${tierCount} tiers use held-out error bands; the 80\u00a0% band defines the typical range.`,
    badgeClass: "bg-brand-gold text-brand-plum",
  },
  {
    icon: Target,
    number: "04",
    title: "Build your shortlist",
    detail: `${goalCount} expansion goals and what-if patterns help shape further research.`,
    badgeClass: "bg-brand-coral text-white",
  },
];

const audiences: {
  icon: Icon;
  title: string;
  detail: string;
  iconBox: string;
}[] = [
  {
    icon: Zap,
    title: "Fintechs & digital lenders",
    detail: "Cross-border market entry and mobile-first lending expansion.",
    iconBox: "bg-brand-violet/10 text-brand-violet",
  },
  {
    icon: Landmark,
    title: "Commercial & microfinance banks",
    detail: "SME and green lending research across emerging markets.",
    iconBox: "bg-brand-gold/30 text-brand-plum",
  },
  {
    icon: Globe,
    title: "DFIs, impact funds & policy teams",
    detail:
      "Benchmarking, capital allocation, and financial inclusion research.",
    iconBox: "bg-brand-coral/15 text-brand-coral",
  },
];

/* ── Page ── */

export default function HomePage() {
  return (
    <div className="w-full">
      {/* ─────────── Hero ─────────── */}
      <section className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8">
        <div className="grid min-w-0 items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          {/* Text column */}
          <div className="animate-fade-in-up">
            {/* Editorial eyebrow with 3-color brand swatches — no pill */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className="h-2.5 w-2.5 bg-brand-violet" />
                <span className="h-2.5 w-2.5 bg-brand-gold" />
                <span className="h-2.5 w-2.5 bg-brand-coral" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-plum/70">
                Inclusive Financial Solutions
              </p>
            </div>

            <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight text-brand-plum sm:text-5xl lg:text-[3.5rem]">
              Find where{" "}
              <span className="text-brand-violet">inclusive lending</span> can
              grow.
            </h1>

            <p className="mt-5 max-w-xl text-lg font-medium leading-7 text-brand-plum/80 sm:text-xl sm:leading-8">
              Compare borrower access with peer benchmarks and climate
              indicators across{" "}
              <span className="font-bold text-brand-plum">
                {formatWhole(metaData.countries_with_borrower_data)} economies
              </span>
              .
            </p>

            <p className="mt-3 max-w-xl text-[15px] leading-7 text-brand-plum/60">
              Build an evidence-backed research shortlist in minutes &mdash;
              with transparent methodology and zero black boxes.
            </p>

            {/* Sharp rectangular institutional CTAs — no pills */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#screening-tool"
                className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-brand-plum px-6 py-3 text-sm font-bold text-white shadow-md shadow-brand-plum/15 transition-all hover:bg-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
              >
                Start Market Screening
                <ArrowRight
                  className="h-4 w-4 text-brand-gold transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <Link
                href="/countries/NGA"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border-2 border-brand-plum/15 bg-white px-6 py-3 text-sm font-bold text-brand-plum transition-all hover:border-brand-coral hover:text-brand-coral focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
              >
                Explore Nigeria Benchmark
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Benchmark preview card */}
          {nigeria && <BenchmarkPreview country={nigeria} />}
        </div>
      </section>

      {/* ─────────── High-Contrast Brand Metrics Band ─────────── */}
      <section aria-label="Key metrics" className="bg-brand-plum text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-white/10 px-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <MetricItem
            value={formatWhole(metaData.countries_with_borrower_data)}
            label="Economies with borrower data"
            valueClass="text-brand-gold"
          />
          <MetricItem
            value={`R² ${metaData.r2_unseen_countries.toFixed(2)}`}
            label="Benchmark fit, unseen countries"
            valueClass="text-white"
          />
          <MetricItem
            value={formatWhole(tierCount)}
            label="Held-out evidence tiers"
            valueClass="text-brand-coral"
          />
          <MetricItem
            value={formatWhole(westAfricaCount)}
            label="West Africa focus countries"
            valueClass="text-white"
          />
        </div>
      </section>

      {/* ─────────── The Problem ─────────── */}
      <section
        aria-labelledby="problems-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <SectionHeader
          eyebrow="The problem"
          title="Expansion teams lack a consistent way to screen markets"
          description="Comparing borrower access and sustainability across countries takes months, and isolated indicators hide how a market compares with its peers. InclusiFin brings those inputs into one transparent first screen."
          id="problems-heading"
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-6">
          {problems.map((problem) => {
            const PIcon = problem.icon;
            return (
              <article
                key={problem.number}
                className="rounded-xl border border-brand-plum/10 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-lg ${problem.iconBg}`}
                  >
                    <PIcon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-extrabold tracking-widest text-brand-plum/30">
                    {problem.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-brand-plum">
                  {problem.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-brand-plum/65">
                  {problem.body}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ─────────── How It Works ─────────── */}
      <section
        aria-labelledby="method-heading"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8"
      >
        <div className="rounded-2xl border border-brand-plum/10 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeader
              eyebrow="Transparent methodology"
              title="How InclusiFin works"
              description="Four clear steps from public data to a goal-weighted research shortlist."
              id="method-heading"
            />
            <Link
              href="/how-it-works"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-brand-violet transition hover:text-brand-plum"
            >
              Read full methodology
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const SIcon = step.icon;
              return (
                <li
                  key={step.number}
                  className="relative flex flex-col justify-between rounded-xl border border-brand-plum/10 bg-brand-lavender/45 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-lg ${step.badgeClass}`}
                      >
                        <SIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-xl font-black tracking-tight text-brand-plum/15">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-4 text-sm font-bold text-brand-plum">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-brand-plum/65">
                      {step.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ─────────── Audience ─────────── */}
      <section
        aria-labelledby="audience-heading"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-violet">
              Built for
            </p>
            <h2
              id="audience-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-brand-plum sm:text-3xl"
            >
              Teams screening financial expansion
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-brand-plum/60">
            Market intelligence for institutional teams deciding where to focus
            research and capital.
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {audiences.map((audience) => {
            const AIcon = audience.icon;
            return (
              <article
                key={audience.title}
                className="flex items-start gap-4 rounded-xl border border-brand-plum/10 bg-white p-6 transition-shadow hover:shadow-md"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${audience.iconBox}`}
                >
                  <AIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-brand-plum">
                    {audience.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-brand-plum/65">
                    {audience.detail}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ─────────── Screening Tool ─────────── */}
      <section
        id="screening-tool"
        aria-labelledby="screening-heading"
        className="scroll-mt-8 border-y border-brand-plum/8 bg-brand-lavender/50 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScreeningWorkspace />
        </div>
      </section>

      {/* ─────────── Scope & Limitations ─────────── */}
      <section
        aria-labelledby="scope-heading"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="rounded-xl border border-brand-coral/25 bg-white p-6 shadow-sm sm:p-10">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-coral">
              Scope &amp; limitations
            </p>
            <h2
              id="scope-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-brand-plum"
            >
              A benchmark for the first screen
            </h2>
            <p className="mt-3 text-sm leading-7 text-brand-plum/70">
              Headroom did not explain later growth in backtests beyond catch-up
              from low starting levels. Treat the comparison as a benchmark for
              deciding what to research next. The model&apos;s typical miss is
              about{" "}
              {formatWhole(
                (metaData.error_bands_as_factors["50%"] - 1) * 100,
              )}
              %; results need careful interpretation.
            </p>
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            <ScopeItem>
              {formatWhole(metaData.countries_with_borrower_data)} countries have
              borrower data, including {westAfricaCount} in West Africa, covering
              2019–2024.
            </ScopeItem>
            <ScopeItem>
              Income bands are proxies based on GDP per person, not official
              income classifications.
            </ScopeItem>
            <ScopeItem>
              Renewable energy share includes traditional fuels.
            </ScopeItem>
            <ScopeItem>
              Country-level comparisons do not account for competitors, local
              rules, currency risk or individual borrower underwriting.
            </ScopeItem>
          </ul>
        </div>
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   Local helper components
   ═══════════════════════════════════════════════════════ */

function MetricItem({
  value,
  label,
  valueClass,
}: {
  value: string;
  label: string;
  valueClass: string;
}) {
  return (
    <div className="px-4 py-7 sm:px-6 sm:py-9 first:pl-0 last:pr-0">
      <p
        className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${valueClass}`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-xs font-medium leading-5 text-white/70">
        {label}
      </p>
    </div>
  );
}

function BenchmarkPreview({ country }: { country: CountryRecord }) {
  const riskScore = Math.min(
    100,
    Math.max(0, (country.inform_climate_driven_inform_risk_indicator / 10) * 100),
  );
  const readinessScore = Math.min(
    100,
    Math.max(0, country.ndgain_imf_adapted_nd_gain_index * 100),
  );

  return (
    <article
      className="animate-fade-in rounded-xl border border-brand-plum/12 bg-white p-6 shadow-[0_20px_50px_-20px_rgba(30,17,71,0.14)] sm:p-7"
      style={{ animationDelay: "150ms" }}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-plum/8 pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">
            Sample Country Benchmark
          </p>
          <div className="mt-1 flex items-baseline gap-2.5">
            <h2 className="text-2xl font-extrabold tracking-tight text-brand-plum">
              {country.country}
            </h2>
            <span className="text-xs font-bold tracking-wider text-brand-plum/45">
              {country.iso3} &middot;{" "}
              {country.west_africa ? "West Africa" : "Global"}
            </span>
          </div>
        </div>
        <MarketTierBadge tier={country.tier} />
      </div>

      {/* Primary Signal: Borrower Access vs Peer Range */}
      <div className="mt-5 rounded-lg border border-brand-plum/8 bg-brand-lavender/50 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-plum/60">
            Borrowers per 1,000 adults
          </p>
          <span className="text-xs font-semibold text-brand-violet">
            {country.direction === "below_peers"
              ? "Below peer benchmark"
              : "Above peer benchmark"}
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-3">
          <p className="text-3xl font-extrabold tracking-tight text-brand-plum">
            {formatWhole(country.actual)}
          </p>
          <p className="text-xs font-medium text-brand-plum/55">
            vs. {formatRange(country.range_low, country.range_high)} typical peer
            range
          </p>
        </div>

        <RangeBar
          className="mt-4"
          actual={country.actual}
          low={country.range_low}
          high={country.range_high}
        />
      </div>

      {/* Climate Signals */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <SignalMeter
          label="Climate Risk"
          value={country.inform_climate_driven_inform_risk_indicator.toFixed(1)}
          scale="/ 10"
          pct={riskScore}
          barColor="bg-brand-coral"
        />
        <SignalMeter
          label="Climate Readiness"
          value={formatWhole(readinessScore)}
          scale="/ 100"
          pct={readinessScore}
          barColor="bg-brand-gold"
        />
      </div>

      {/* Macro & Digital Context */}
      <div className="mt-4 grid grid-cols-3 divide-x divide-brand-plum/10 rounded-lg border border-brand-plum/8 bg-white py-3 text-center">
        <div className="px-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-plum/45">
            GDP / capita
          </p>
          <p className="mt-0.5 text-sm font-bold text-brand-plum">
            {formatCurrency(country.gdp_per_capita_usd)}
          </p>
        </div>
        <div className="px-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-plum/45">
            Internet
          </p>
          <p className="mt-0.5 text-sm font-bold text-brand-plum">
            {formatPercent(country.internet_users_pct)}
          </p>
        </div>
        <div className="px-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-plum/45">
            Loans / GDP
          </p>
          <p className="mt-0.5 text-sm font-bold text-brand-plum">
            {formatPercent(country.loans_pct_gdp)}
          </p>
        </div>
      </div>

      {/* Card Footer Links */}
      <div className="mt-5 flex items-center justify-between border-t border-brand-plum/8 pt-4">
        <Link
          href={`/countries/${country.iso3}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-violet transition hover:text-brand-plum"
        >
          Explore {country.country} profile
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          href="/compare"
          className="text-xs font-semibold text-brand-plum/60 transition hover:text-brand-plum"
        >
          Compare markets &rarr;
        </Link>
      </div>
    </article>
  );
}

function SignalMeter({
  label,
  value,
  scale,
  pct,
  barColor,
}: {
  label: string;
  value: string;
  scale: string;
  pct: number;
  barColor: string;
}) {
  return (
    <div className="rounded-lg border border-brand-plum/10 bg-white p-3.5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-brand-plum/55">
        {label}
      </p>
      <p className="mt-1 text-xl font-extrabold text-brand-plum">
        {value}
        <span className="ml-1 text-xs font-medium text-brand-plum/45">
          {scale}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-xs bg-brand-plum/8"
      >
        <div
          className={`h-full ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
  id,
}: {
  eyebrow: string;
  title: string;
  description: string;
  id: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-violet">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-2.5 text-2xl font-bold tracking-tight text-brand-plum sm:text-3xl lg:text-4xl"
      >
        {title}
      </h2>
      <p className="mt-3.5 text-base leading-7 text-brand-plum/60">
        {description}
      </p>
    </div>
  );
}

function ScopeItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3 rounded-lg border border-brand-plum/8 bg-brand-lavender/40 p-4">
      <span
        aria-hidden="true"
        className="mt-1.5 h-2 w-2 shrink-0 rounded-[2px] bg-brand-coral"
      />
      <span className="text-sm leading-6 text-brand-plum/75">{children}</span>
    </li>
  );
}
