import type { ReactNode } from "react";
import Link from "next/link";
import type { CountryRecord } from "@/lib/types";
import { formatWhole } from "@/lib/presentation";
import ScreeningWorkspace from "@/components/ScreeningWorkspace";
import RangeBar from "@/components/RangeBar";
import MarketTierBadge from "@/components/MarketTierBadge";
import countriesData from "@/data/countries.json";
import metaData from "@/data/meta.json";
import goalSpecData from "@/data/goal_spec.json";

const countries = countriesData as CountryRecord[];
const nigeria = countries.find((country) => country.iso3 === "NGA");
const westAfricaCount = countries.filter((country) => country.west_africa).length;
const tierCount = Object.keys(metaData.tier_rules).length;
const goalCount = Object.keys(goalSpecData.goal_types).length;

const problems = [
  {
    number: "01",
    title: "Research takes time",
    body: "Country-by-country field research is slow and expensive. Teams need a transparent first screen to decide where to build a shortlist.",
  },
  {
    number: "02",
    title: "Low borrowing needs context",
    body: "Few borrowers can reflect lower income. We compare observed access with typical ranges in peer economies with similar income, digital reach and credit depth.",
  },
  {
    number: "03",
    title: "Climate changes the picture",
    body: "Market research often separates financial access from environmental exposure. InclusiFin brings climate risk, readiness and renewable energy indicators into goal-weighted scoring.",
  },
];

const audiences = [
  {
    title: "Fintechs & digital lenders",
    detail: "Cross-border market entry",
  },
  {
    title: "Commercial & microfinance banks",
    detail: "SME and green lending research",
  },
  {
    title: "DFIs, impact funds & policy teams",
    detail: "Benchmarking and capital allocation",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8">
      <section className="grid min-w-0 items-center gap-8 sm:gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-brand-violet/15 bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-violet sm:text-[11px] sm:tracking-[0.15em]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-coral" />
            InclusiFin - Inclusive Financial Solutions
          </p>
          <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-[1.1] tracking-tight text-brand-plum sm:mt-6 sm:text-5xl lg:text-6xl">
            InclusiFin is a B2B market-screening and benchmark intelligence system.
          </h1>
          <p className="mt-4 max-w-2xl text-base font-semibold leading-6 text-brand-violet sm:mt-5 sm:text-xl sm:leading-7">
            Smart market screening for inclusive, climate-aware lending.
          </p>
          <p className="mt-3 max-w-2xl text-[15px] leading-6 text-brand-plum/70 sm:text-lg sm:leading-8">
            Built for financial expansion and sustainability screening, InclusiFin helps financial institutions identify where to investigate next. Teams lack a fast, comparable first screen for borrower access and climate context across markets. We bring those signals together so expansion and sustainability teams can build an evidence-backed shortlist.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href="#screening-tool"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand-plum px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
            >
              Start Market Screening
            </a>
            <Link
              href="/countries/NGA"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-plum/15 bg-white px-6 py-3 text-sm font-bold text-brand-plum transition hover:border-brand-violet/40 hover:text-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
            >
              Explore Nigeria Benchmark
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-3">
            <StatPill value={formatWhole(metaData.countries_with_borrower_data)} label={`countries | ${westAfricaCount} in West Africa`} />
            <StatPill value={`R2 ${metaData.r2_unseen_countries.toFixed(2)}`} label="unseen-country benchmark" />
            <StatPill value={formatWhole(tierCount)} label="evidence tiers" />
          </div>
        </div>

        {nigeria && <BenchmarkPreview country={nigeria} />}
      </section>

      <section aria-labelledby="problems-heading" className="mt-14 sm:mt-28">
        <SectionIntro
          eyebrow="The problem"
          title="Expansion teams lack a consistent way to screen markets"
          description="Comparing borrower access and sustainability across countries takes time, while isolated indicators make it hard to see how a market compares with its peers. InclusiFin brings those inputs into one transparent first screen."
          id="problems-heading"
        />
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {problems.map((problem) => (
            <article key={problem.number} className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 shadow-sm sm:p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-lavender text-xs font-bold text-brand-violet">{problem.number}</span>
              <h3 className="mt-5 text-lg font-bold text-brand-plum">{problem.title}</h3>
              <p className="mt-2 text-sm leading-6 text-brand-plum/70">{problem.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="method-heading" className="mt-14 rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 shadow-sm sm:mt-24 sm:rounded-[2rem] sm:p-8">
        <SectionIntro
          eyebrow="Clear steps, visible limits"
          title="How InclusiFin works"
          description="A transparent path from merged public indicators to a goal-weighted research shortlist."
          id="method-heading"
        />
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ProcessStep number="01" title="Merged data panel" detail="Macro, digital access and climate indicators from the project data sources." />
          <ProcessStep number="02" title="Peer benchmark" detail="An ensemble model estimates a typical borrower range for comparable economies." />
          <ProcessStep number="03" title="Evidence tiers" detail={`${tierCount} tiers use held-out error bands; the 80% band is shown as the typical range.`} />
          <ProcessStep number="04" title="Goal-weighted shortlist" detail={`${goalCount} expansion goals and what-if patterns across countries help shape further research.`} />
        </ol>
        <Link href="/how-it-works" className="mt-6 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-violet underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet">
          Read how it works
        </Link>
      </section>

      <section aria-labelledby="audience-heading" className="mt-14 sm:mt-24">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">Who InclusiFin is made for</p>
            <h2 id="audience-heading" className="mt-2 text-2xl font-bold tracking-tight text-brand-plum sm:text-3xl">B2B teams screening financial expansion and sustainability</h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-brand-plum/65">Market-screening and benchmark intelligence for institutional teams deciding where to focus research and capital.</p>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {audiences.map((audience) => (
            <article key={audience.title} className="flex min-h-28 items-start gap-4 rounded-2xl border border-brand-violet/10 bg-brand-lavender/55 p-5">
              <span aria-hidden="true" className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-coral" />
              <div>
                <h3 className="font-bold text-brand-plum">{audience.title}</h3>
                <p className="mt-1 text-sm leading-6 text-brand-plum/65">{audience.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="screening-tool" aria-labelledby="screening-heading" className="mt-14 scroll-mt-6 sm:mt-24">
        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
          <ScreeningWorkspace />
        </div>
      </section>

      <section aria-labelledby="scope-heading" className="mt-12 rounded-[1.5rem] border border-brand-coral/25 bg-brand-coral/10 p-4 sm:mt-20 sm:rounded-[1.75rem] sm:p-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">What this can and cannot tell you</p>
          <h2 id="scope-heading" className="mt-2 text-2xl font-bold tracking-tight text-brand-plum">A benchmark for the first screen</h2>
          <p className="mt-3 text-sm leading-6 text-brand-plum/75">
            Headroom did not explain later growth in backtests beyond catch-up from low starting levels. Treat the comparison as a benchmark for deciding what to research next. The model&apos;s typical miss is about {formatWhole((metaData.error_bands_as_factors["50%"] - 1) * 100)}%; results need careful interpretation.
          </p>
        </div>
        <ul className="mt-6 grid gap-3 text-sm leading-6 text-brand-plum/75 sm:grid-cols-2">
          <ScopeItem>{formatWhole(metaData.countries_with_borrower_data)} countries have borrower data, including {westAfricaCount} in West Africa, covering 2019-2024.</ScopeItem>
          <ScopeItem>Income bands are proxies based on GDP per person, not official income classifications.</ScopeItem>
          <ScopeItem>Renewable energy share includes traditional fuels.</ScopeItem>
          <ScopeItem>Country-level comparisons do not account for competitors, local rules, currency risk or individual borrower underwriting.</ScopeItem>
        </ul>
      </section>
    </div>
  );
}

function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-brand-violet/10 bg-white/85 px-3 py-3 shadow-sm last:col-span-2 sm:last:col-span-1 sm:px-4">
      <p className="text-lg font-bold leading-6 text-brand-plum">{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-brand-plum/60">{label}</p>
    </div>
  );
}

function BenchmarkPreview({ country }: { country: CountryRecord }) {
  return (
    <article className="relative overflow-hidden rounded-[2rem] border border-brand-violet/10 bg-white p-5 shadow-[0_24px_80px_-36px_rgba(30,17,71,0.3)] sm:p-7">
      <div aria-hidden="true" className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-lavender" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">Country benchmark</p>
            <h2 className="mt-2 text-2xl font-bold text-brand-plum">{country.country}</h2>
          </div>
          <MarketTierBadge tier={country.tier} />
        </div>
        <p className="mt-4 text-sm leading-6 text-brand-plum/70">
          {country.direction === "below_peers" ? "Fewer borrowers than similar countries" : "More borrowers than similar countries"}. The typical peer range is shown beside the observed level.
        </p>
        <div className="mt-5 rounded-2xl bg-brand-lavender/60 p-4 sm:p-5">
          <p className="text-xs font-semibold text-brand-plum/60">Borrowers per 1,000 adults</p>
          <p className="mt-1 text-2xl font-bold text-brand-plum">{formatWhole(country.actual)} <span className="text-sm font-medium text-brand-plum/55">observed</span></p>
          <RangeBar className="mt-4" actual={country.actual} low={country.range_low} high={country.range_high} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Indicator label="Climate risk" value={country.inform_climate_driven_inform_risk_indicator} scale="/ 10" />
          <Indicator label="Climate readiness" value={country.ndgain_imf_adapted_nd_gain_index * 100} scale="/ 100" />
        </div>
        <Link href={`/countries/${country.iso3}`} className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-brand-violet underline underline-offset-4 focus-visible:rounded-md">
          Explore country benchmark
        </Link>
      </div>
    </article>
  );
}

function Indicator({ label, value, scale }: { label: string; value: number; scale: string }) {
  return (
    <div className="rounded-2xl border border-brand-violet/10 bg-white p-3 sm:p-4">
      <p className="text-[11px] font-semibold text-brand-plum/55">{label}</p>
      <p className="mt-1 text-lg font-bold text-brand-plum">{formatWhole(value)}<span className="ml-1 text-xs font-medium text-brand-plum/50">{scale}</span></p>
    </div>
  );
}

function SectionIntro({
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
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-2xl font-bold tracking-tight text-brand-plum sm:text-3xl">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-brand-plum/65">{description}</p>
    </div>
  );
}

function ProcessStep({ number, title, detail }: { number: string; title: string; detail: string }) {
  return (
    <li className="rounded-2xl border border-brand-violet/10 bg-brand-lavender/45 p-4">
      <span className="text-xs font-bold tracking-[0.12em] text-brand-violet">{number}</span>
      <h3 className="mt-3 text-sm font-bold leading-5 text-brand-plum">{title}</h3>
      <p className="mt-2 text-xs leading-5 text-brand-plum/65">{detail}</p>
    </li>
  );
}

function ScopeItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3 rounded-2xl border border-brand-coral/15 bg-white/70 p-4">
      <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-coral" />
      <span>{children}</span>
    </li>
  );
}
