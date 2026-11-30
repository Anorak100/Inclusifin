import { notFound } from "next/navigation";
import Link from "next/link";
import type { CountryRecord, SliderModel, Tier } from "@/lib/types";
import countriesData from "@/data/countries.json";
import metaData from "@/data/meta.json";
import sliderModelData from "@/data/slider_model.json";
import CountryCharts from "@/components/CountryCharts";
import WhatIfSimulator from "@/components/WhatIfSimulator";
import LimitsBanner from "@/components/LimitsBanner";
import MarketTierBadge from "@/components/MarketTierBadge";
import { ArrowLeft, ArrowUpRight, ArrowDownRight } from "lucide-react";

const countries = countriesData as CountryRecord[];
const sliderModel = {
  ...sliderModelData,
  bounds: Object.fromEntries(
    Object.entries(sliderModelData.bounds).map(([key, [min, max]]) => [
      key,
      [min, max] as [number | null, number | null],
    ])
  ),
} satisfies SliderModel;

const INCOME_BAND_LABELS: Record<CountryRecord["income_band"], string> = {
  low: "Low income proxy",
  lower_middle: "Lower-middle income proxy",
  upper_middle: "Upper-middle income proxy",
  high: "High income proxy",
};

const TIER_CONTEXT: Record<Tier, string> = metaData.tier_rules;

const wholeNumber = new Intl.NumberFormat("en", {
  maximumFractionDigits: 0,
});

const currencyFormat = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

interface CountryPageProps {
  params: Promise<{ iso3: string }>;
}

export function generateStaticParams() {
  return countries.map((country) => ({ iso3: country.iso3 }));
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { iso3 } = await params;
  const country = countries.find(
    (record) => record.iso3.toLowerCase() === iso3.toLowerCase()
  );

  if (!country) {
    notFound();
  }

  const DirectionIcon =
    country.direction === "below_peers" ? ArrowDownRight : ArrowUpRight;
  const directionText =
    country.direction === "below_peers"
      ? "Below peer benchmark"
      : "Ahead of peer benchmark";

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-brand-plum/65 transition hover:bg-brand-lavender hover:text-brand-violet"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to shortlist
      </Link>

      <section className="overflow-hidden rounded-[1.5rem] border border-brand-violet/10 bg-white shadow-[0_24px_70px_-45px_rgba(30,17,71,0.3)] sm:rounded-[2rem]">
        <div className="bg-brand-lavender/75 px-5 py-6 sm:px-9 sm:py-9">
          <div className="flex flex-wrap items-center gap-2">
            <MarketTierBadge tier={country.tier} />
            <span className="rounded-full border border-brand-plum/10 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-plum/65">
              {country.iso3}
            </span>
          </div>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">
                Country benchmark
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-plum sm:text-4xl">
                {country.country}
              </h1>
              <p className="mt-3 text-sm text-brand-plum/65">
                {INCOME_BAND_LABELS[country.income_band]} ·{" "}
                {country.west_africa ? "West Africa" : "Other markets"} ·{" "}
                {country.n_years} years of data
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-brand-violet/10 bg-white/80 px-3 py-2 text-xs font-semibold text-brand-plum/70 sm:self-auto">
              <DirectionIcon
                aria-hidden="true"
                className="h-4 w-4 text-brand-violet"
              />
              {directionText}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 p-3 sm:grid-cols-3 sm:gap-3 sm:p-6">
          <MetricCard
            label="Actual borrowers"
            value={country.actual.toFixed(1)}
            detail="per 1,000 adults"
            accent="bg-brand-plum"
            className="min-w-0"
          />
          <MetricCard
            label="Typical peer range"
            value={`${wholeNumber.format(Math.round(country.range_low))}–${wholeNumber.format(Math.round(country.range_high))}`}
            detail="per 1,000 adults"
            accent="bg-brand-violet"
            className="min-w-0"
          />
          <MetricCard
            label="Headroom vs peers"
            value={`${country.headroom > 0 ? "+" : ""}${wholeNumber.format(Math.round(country.headroom))}`}
            detail="borrowers per 1,000 adults"
            accent="bg-brand-coral"
            className="col-span-2 min-w-0 sm:col-span-1"
          />
        </div>
      </section>

      <div className="mt-6">
        <CountryCharts country={country} />
      </div>

      <section className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 shadow-sm sm:mt-6 sm:rounded-[1.75rem] sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">Longer-term context</p>
        <h2 className="mt-2 text-xl font-bold text-brand-plum">Momentum and climate indicators</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-plum/65">
          Momentum compares average borrower levels in 2022–24 with 2017–19. Climate scores are percentile ranks among countries; they describe context, not lending performance.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-3 sm:gap-3">
          <ContextMetric
            label="Borrower momentum · log change"
            value={country.momentum === null
              ? "Not available"
              : `${country.momentum > 0 ? "+" : ""}${country.momentum.toFixed(2)} (${country.momentum > 0 ? "+" : ""}${((Math.exp(country.momentum) - 1) * 100).toFixed(0)}% approx.)`}
          />
          <ContextMetric label="Climate readiness percentile" value={scoreLabel(country.climate_readiness_score)} />
          <ContextMetric label="Climate safety percentile" value={scoreLabel(country.climate_safety_score)} />
          <ContextMetric label="Renewable energy percentile" value={scoreLabel(country.renewable_score)} />
          <ContextMetric label="Climate risk index" value={country.inform_climate_driven_inform_risk_indicator === null ? "Not available" : `${country.inform_climate_driven_inform_risk_indicator.toFixed(1)} / 10`} />
        </dl>
      </section>

      <WhatIfSimulator country={country} model={sliderModel} />

      <section className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 shadow-sm sm:mt-6 sm:rounded-[1.75rem] sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">
          Reading this result
        </p>
        <h2 className="mt-2 text-xl font-bold text-brand-plum">
          {country.tier === "within_range"
            ? "The observed value is within the typical range"
            : `${country.tier[0].toUpperCase()}${country.tier.slice(1)} headroom vs peers`}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-plum/70">
          {TIER_CONTEXT[country.tier]} {directionText}. Headroom is a peer
          benchmark, not evidence that lending will grow or that unmet demand
          exists.
        </p>
      </section>

      <section className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 shadow-sm sm:mt-6 sm:rounded-[1.75rem] sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">
              Market context
            </p>
            <h2 className="mt-2 text-xl font-bold text-brand-plum">
              Country-level indicators
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-brand-plum/65">
              These indicators help frame the benchmark. They do not explain
              local customer needs, competition, regulation, or currency risk.
            </p>
          </div>
          <dl className="grid flex-1 grid-cols-2 gap-3 sm:max-w-md">
            <ContextMetric
              label="GDP per person"
              value={currencyFormat.format(country.gdp_per_capita_usd)}
            />
            <ContextMetric
              label="Internet use"
              value={`${country.internet_users_pct.toFixed(0)}%`}
            />
            <ContextMetric
              label="Mobile subscriptions"
              value={`${country.mobile_subs_per100.toFixed(0)} per 100`}
            />
            <ContextMetric
              label="Renewable energy share"
              value={
                typeof country.renewable_energy_pct === "number"
                  ? `${country.renewable_energy_pct.toFixed(0)}%`
                  : "Not available"
              }
            />
          </dl>
        </div>
      </section>

      <div className="mt-8">
        <LimitsBanner />
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  accent,
  className,
}: {
  label: string;
  value: string;
  detail: string;
  accent: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-brand-plum/10 bg-white p-3 sm:p-5 ${className ?? ""}`}>
      <span aria-hidden="true" className={`mb-2 block h-1 w-8 rounded-full sm:mb-4 ${accent}`} />
      <p className="text-[11px] font-semibold leading-4 text-brand-plum/60 sm:text-xs">{label}</p>
      <p className="mt-1 break-words text-xl font-bold tracking-tight tabular-nums text-brand-plum sm:text-2xl">
        {value}
      </p>
      <p className="mt-1 text-[10px] leading-4 text-brand-plum/50 sm:text-[11px]">{detail}</p>
    </div>
  );
}

function ContextMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-brand-lavender/60 p-3">
      <dt className="text-[11px] font-medium text-brand-plum/60">{label}</dt>
      <dd className="mt-1 break-words text-sm font-bold tabular-nums text-brand-plum">
        {value}
      </dd>
    </div>
  );
}

function scoreLabel(value: number | null) {
  return value === null ? "Not available" : `${Math.round(value * 100)}th percentile`;
}
