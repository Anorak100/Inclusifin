"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import MarketTierBadge from "@/components/MarketTierBadge";
import { DIRECTION_LABELS, TIER_LABELS, TIER_ORDER, formatRange } from "@/lib/presentation";
import type { CountryRecord, GoalSpec, Tier } from "@/lib/types";

export default function CountriesList({ countries, goalSpec }: { countries: CountryRecord[]; goalSpec: GoalSpec }) {
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<Tier | "all">("all");
  const [region, setRegion] = useState("all");
  const [income, setIncome] = useState("all");

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return countries
      .filter((country) => !query || country.country.toLocaleLowerCase().includes(query) || country.iso3.toLocaleLowerCase().includes(query))
      .filter((country) => tier === "all" || country.tier === tier)
      .filter((country) => region === "all" || (region === "west_africa" && country.west_africa))
      .filter((country) => income === "all" || country.income_band === income)
      .sort((a, b) => a.country.localeCompare(b.country));
  }, [countries, search, tier, region, income]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-violet">Country directory</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-plum sm:text-4xl">Browse countries</h1>
        <p className="mt-3 text-sm leading-6 text-brand-plum/65">
          Search and filter all countries with borrower data. Choose a country to see the comparison and its limits.
        </p>
      </header>

      <section aria-label="Country filters" className="mt-6 grid gap-3 rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(160px,0.6fr))]">
        <label className="text-xs font-bold text-brand-plum">
          Search countries
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Country or country code"
            className="mt-1 block min-h-11 w-full rounded-xl border border-brand-violet/15 bg-brand-lavender/40 px-3 text-sm font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet"
          />
        </label>
        <SelectFilter label="Rating" value={tier} onChange={(value) => setTier(value as Tier | "all")}>
          <option value="all">All ratings</option>
          {TIER_ORDER.map((value) => <option key={value} value={value}>{TIER_LABELS[value]}</option>)}
        </SelectFilter>
        <SelectFilter label="Region" value={region} onChange={setRegion}>
          {goalSpec.filters.region.map((value) => <option key={value} value={value}>{value === "all" ? "All regions" : "West Africa"}</option>)}
        </SelectFilter>
        <SelectFilter label="Income band" value={income} onChange={setIncome}>
          {goalSpec.filters.income_band.map((value) => <option key={value} value={value}>{value === "all" ? "All income bands" : value.replaceAll("_", " ")}</option>)}
        </SelectFilter>
      </section>

      <p className="mt-4 text-sm text-brand-plum/60" aria-live="polite">
        Showing {filtered.length} of {countries.length} countries with borrower data.
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-brand-violet/10 bg-white p-6 text-sm text-brand-plum/70">
          No countries match these choices. Try a wider search or clear a filter.
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((country) => (
            <li key={country.iso3}>
              <Link
                href={`/countries/${country.iso3}`}
                className="block h-full rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 shadow-sm transition hover:border-brand-violet/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-brand-plum">{country.country}</h2>
                    <p className="mt-1 text-xs text-brand-plum/55">{country.iso3} · {country.income_band.replaceAll("_", " ")}</p>
                  </div>
                  <MarketTierBadge tier={country.tier} />
                </div>
                <p className="mt-3 text-sm text-brand-plum/70">{DIRECTION_LABELS[country.direction]}</p>
                <p className="mt-2 text-xs text-brand-plum/55">Likely range: {formatRange(country.range_low, country.range_high)} per 1,000 adults</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SelectFilter({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  const id = `country-filter-${label.toLowerCase().replaceAll(" ", "-")}`;
  return (
    <label htmlFor={id} className="text-xs font-bold text-brand-plum">
      {label}
      <select id={id} value={value} onChange={(event) => onChange(event.currentTarget.value)} className="mt-1 block min-h-11 w-full rounded-xl border border-brand-violet/15 bg-brand-lavender/40 px-3 text-sm font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
        {children}
      </select>
    </label>
  );
}
