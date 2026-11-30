"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import MarketTierBadge from "@/components/MarketTierBadge";
import RangeBar from "@/components/RangeBar";
import { DIRECTION_LABELS, TIER_ORDER, formatRange } from "@/lib/presentation";
import { rankMarkets } from "@/lib/scoring";
import type { CountryRecord, GoalConfig, GoalSpec, Tier } from "@/lib/types";

interface ShortlistViewProps {
  countries: CountryRecord[];
  goalSpec: GoalSpec;
  initialConfig: GoalConfig;
}

const tierDescriptions: Record<Tier, string> = {
  strong: "The gap is well beyond the model's usual error range.",
  clear: "The gap is beyond most of the model's error range.",
  possible: "Worth a look, not proof. Check other local evidence.",
  within_range: "Read nothing into this gap.",
};

export default function ShortlistView({
  countries,
  goalSpec,
  initialConfig,
}: ShortlistViewProps) {
  const [config, setConfig] = useState(initialConfig);
  const markets = useMemo(() => rankMarkets(countries, config), [countries, config]);
  const countryByCode = useMemo(
    () => new Map(countries.map((country) => [country.iso3, country])),
    [countries]
  );
  const grouped = useMemo(
    () =>
      Object.fromEntries(
        TIER_ORDER.map((tier) => [tier, markets.filter((market) => market.tier === tier)])
      ) as Record<Tier, typeof markets>,
    [markets]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-violet">
          Market shortlist
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-plum sm:text-4xl">
          Markets to look at more closely
        </h1>
        <p className="mt-3 text-sm leading-6 text-brand-plum/65">
          Countries are grouped by how clearly their borrower count differs from similar countries. Countries in one group are not ranked against each other.
        </p>
      </header>

      <section aria-label="Edit screening goal" className="mt-6 rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:p-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-plum/55">
          Your goal · edit these choices
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <FilterChip label="Goal" value={config.goalType} onChange={(goalType) => setConfig({ ...config, goalType: goalType as GoalConfig["goalType"] })} options={Object.entries(goalSpec.goal_types).map(([value, item]) => [value, item.label])} />
          <FilterChip label="Region" value={config.region} onChange={(region) => setConfig({ ...config, region: region as GoalConfig["region"] })} options={goalSpec.filters.region.map((value) => [value, value === "all" ? "All regions" : "West Africa"])} />
          <FilterChip label="Income band" value={config.incomeBand} onChange={(incomeBand) => setConfig({ ...config, incomeBand: incomeBand as GoalConfig["incomeBand"] })} options={goalSpec.filters.income_band.map((value) => [value, value === "all" ? "All income bands" : value.replaceAll("_", " ")])} />
          <FilterChip label="Climate emphasis" value={config.climateWeight} onChange={(climateWeight) => setConfig({ ...config, climateWeight: climateWeight as GoalConfig["climateWeight"] })} options={goalSpec.filters.climate_weight.map((value) => [value, `${value[0].toUpperCase()}${value.slice(1)} climate`])} />
        </div>
      </section>

      {markets.length === 0 ? (
        <section className="mt-8 rounded-[1.5rem] border border-brand-violet/10 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-brand-plum">No countries match these choices</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-plum/65">
            Try all regions or a wider income band, then review the list again.
          </p>
          <Link href="/countries" className="mt-4 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-violet underline underline-offset-4">
            Browse all countries
          </Link>
        </section>
      ) : (
        <div className="mt-8 space-y-8">
          {TIER_ORDER.filter((tier) => tier !== "within_range").map((tier) => {
            const items = grouped[tier];
            if (items.length === 0) return null;
            return (
              <section key={tier} aria-labelledby={`group-${tier}`}>
                <header className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h2 id={`group-${tier}`}><MarketTierBadge tier={tier} /></h2>
                  <span className="text-sm text-brand-plum/60">{items.length} {items.length === 1 ? "country" : "countries"}</span>
                  <p className="w-full text-sm text-brand-plum/60">{tierDescriptions[tier]}</p>
                </header>
                <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((market) => {
                    const country = countryByCode.get(market.iso3);
                    if (!country) return null;
                    return (
                      <li key={market.iso3}>
                        <article className="h-full rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 shadow-sm sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-lg font-bold text-brand-plum">
                                <Link href={`/countries/${market.iso3}`} className="rounded-sm underline decoration-transparent underline-offset-4 hover:text-brand-violet hover:decoration-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
                                  {market.country}
                                </Link>
                              </h3>
                              <p className="mt-1 text-xs text-brand-plum/55">{DIRECTION_LABELS[market.direction]}</p>
                            </div>
                            <MarketTierBadge tier={market.tier} />
                          </div>
                          <RangeBar className="mt-5" actual={country.actual} low={country.range_low} high={country.range_high} />
                          <p className="mt-4 line-clamp-2 text-sm leading-5 text-brand-plum/70">
                            {market.direction === "below_peers"
                              ? `About ${formatRange(country.range_low, country.range_high)} borrowers per 1,000 adults is typical for similar countries; worth a closer look.`
                              : `Borrower counts are above similar countries; compare the likely range before drawing conclusions.`}
                          </p>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          {grouped.within_range.length > 0 && (
            <details className="rounded-[1.5rem] border border-brand-plum/10 bg-brand-lavender/35 p-4 sm:p-5">
              <summary className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold text-brand-plum focus-visible:rounded-md">
                <MarketTierBadge tier="within_range" />
                <span>{grouped.within_range.length} countries · read nothing into the gap</span>
              </summary>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {grouped.within_range.map((market) => (
                  <li key={market.iso3} className="rounded-xl bg-white px-3 py-3 text-sm">
                    <Link href={`/countries/${market.iso3}`} className="font-semibold text-brand-plum underline underline-offset-4 hover:text-brand-violet">
                      {market.country}
                    </Link>
                    <p className="mt-1 text-xs text-brand-plum/60">{DIRECTION_LABELS[market.direction]}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-violet/15 bg-brand-lavender/50 px-3 text-xs font-semibold text-brand-plum">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.currentTarget.value)} className="max-w-48 bg-transparent py-2 text-xs font-bold text-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
        {options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}
      </select>
    </label>
  );
}
