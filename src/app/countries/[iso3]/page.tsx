import Link from "next/link";
import { notFound } from "next/navigation";
import countriesData from "@/data/countries.json";
import type { CountryRecord } from "@/lib/types";
import { DIRECTION_LABELS, TIER_LABELS, formatCurrency, formatMomentum, formatPercent, formatRange, formatWhole } from "@/lib/presentation";
import MarketTierBadge from "@/components/MarketTierBadge";
import RangeBar from "@/components/RangeBar";

const countries = countriesData as CountryRecord[];

interface CountryPageProps {
  params: Promise<{ iso3: string }>;
}

export function generateStaticParams() {
  return countries.map((country) => ({ iso3: country.iso3 }));
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { iso3 } = await params;
  const country = countries.find((record) => record.iso3.toLowerCase() === iso3.toLowerCase());
  if (!country) notFound();

  const levelCopy = country.direction === "below_peers"
    ? "Fewer borrowers than similar countries"
    : "More borrowers than similar countries";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link href="/countries" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-violet underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
        All countries
      </Link>

      <header className="mt-4 rounded-[1.75rem] bg-brand-plum p-5 text-white sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">Country comparison</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{country.country}</h1>
          <MarketTierBadge tier={country.tier} />
        </div>
        <p className="mt-4 max-w-3xl text-base leading-7 text-white/80">
          About {formatWhole(country.actual)} borrowers per 1,000 adults are recorded here. Similar countries&apos; Likely range is {formatRange(country.range_low, country.range_high)}. {TIER_LABELS[country.tier]}.
        </p>
      </header>

      <section aria-label="Borrower count comparison" className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:p-6">
        <RangeBar actual={country.actual} low={country.range_low} high={country.range_high} className="mt-1" />
        <p className="mt-4 text-sm font-semibold text-brand-plum">{DIRECTION_LABELS[country.direction]}</p>
        <p className="mt-1 text-xs leading-5 text-brand-plum/60">Borrower accounts per 1,000 adults. Accounts are not unique people.</p>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="indicators-heading" className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:p-6">
          <h2 id="indicators-heading" className="text-xl font-bold text-brand-plum">Key indicators</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <Metric label="Mobile subscriptions" value={`${formatWhole(country.mobile_subs_per100)} per 100 people`} />
            <Metric label="Internet use" value={formatPercent(country.internet_users_pct)} />
            <Metric label="Credit depth" value={!Number.isFinite(country.loans_pct_gdp) ? "No data" : `${formatPercent(country.loans_pct_gdp)} of GDP`} />
            <Metric label="GDP per person" value={formatCurrency(country.gdp_per_capita_usd)} />
          </dl>
        </section>

        <section aria-labelledby="climate-heading" className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:p-6">
          <h2 id="climate-heading" className="text-xl font-bold text-brand-plum">Climate context</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <Metric label="Climate risk index" value={Number.isFinite(country.inform_climate_driven_inform_risk_indicator) ? `${country.inform_climate_driven_inform_risk_indicator.toFixed(1)} / 10` : "No data"} />
            <Metric label="Climate readiness" value={!Number.isFinite(country.climate_readiness_score) ? "No data" : `${formatPercent(country.climate_readiness_score * 100)} percentile`} />
            <Metric label="Climate safety" value={!Number.isFinite(country.climate_safety_score) ? "No data" : `${formatPercent(country.climate_safety_score * 100)} percentile`} />
            <Metric label="Renewable share" value={!Number.isFinite(country.renewable_energy_pct) ? "No data" : formatPercent(country.renewable_energy_pct)} />
          </dl>
          <p className="mt-3 text-xs leading-5 text-brand-plum/60">
            Renewable energy share can include traditional fuels such as wood.
          </p>
        </section>
      </div>

      <section aria-labelledby="standing-heading" className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:p-6">
        <h2 id="standing-heading" className="text-xl font-bold text-brand-plum">Where it stands today</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Metric label="Rating" value={TIER_LABELS[country.tier]} />
          <Metric label="Direction" value={levelCopy} />
          <Metric label="Recent borrower change" value={formatMomentum(country.momentum)} />
          <Metric label="Borrower data years" value={formatWhole(country.n_years)} />
        </div>
        {country.tier === "possible" && (
          <p className="mt-4 rounded-xl bg-brand-gold/25 p-3 text-sm leading-5 text-brand-plum">Maybe is worth a look, not proof.</p>
        )}
        {country.tier === "within_range" && (
          <p className="mt-4 rounded-xl bg-brand-lavender/70 p-3 text-sm leading-5 text-brand-plum">No real gap: read nothing into it.</p>
        )}
      </section>

      <section aria-labelledby="limits-heading" className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-brand-lavender/45 p-4 sm:p-6">
        <h2 id="limits-heading" className="text-xl font-bold text-brand-plum">What this cannot tell you</h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/70">
          This is a country-level comparison. It does not describe individual customers, competitors, local rules, currency risk, or why countries differ. Use it as a starting point for local research.
        </p>
      </section>

      <nav aria-label="Country actions" className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href={`/what-if?country=${country.iso3}`} className="flex min-h-12 items-center justify-center rounded-xl bg-brand-plum px-5 py-3 text-sm font-bold text-white hover:bg-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet">
          Try a what-if
        </Link>
        <Link href={`/compare?countries=${country.iso3}`} className="flex min-h-12 items-center justify-center rounded-xl border border-brand-violet/20 bg-white px-5 py-3 text-sm font-bold text-brand-violet hover:bg-brand-lavender focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet">
          Compare
        </Link>
      </nav>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-brand-lavender/60 p-3">
      <dt className="text-xs leading-5 text-brand-plum/60">{label}</dt>
      <dd className="mt-1 break-words text-sm font-bold leading-5 text-brand-plum">{value}</dd>
    </div>
  );
}
