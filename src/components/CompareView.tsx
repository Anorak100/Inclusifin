"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import RangeBar from "@/components/RangeBar";
import MarketTierBadge from "@/components/MarketTierBadge";
import { DIRECTION_LABELS, formatRange, formatWhole } from "@/lib/presentation";
import type { CountryRecord } from "@/lib/types";

const DEFAULT_CODES = ["NGA", "GHA", "EGY"];

export default function CompareView({
  countries,
  initialCodes,
}: {
  countries: CountryRecord[];
  initialCodes: string[];
}) {
  const initialSelection = useMemo(() => {
    const requested = initialCodes
      .map((code) => code.toUpperCase())
      .filter((code, index, all) => all.indexOf(code) === index)
      .filter((code) => countries.some((country) => country.iso3 === code))
      .slice(0, 3);
    const combined = requested.length > 0 ? requested : DEFAULT_CODES;
    for (const code of DEFAULT_CODES) {
      if (combined.length >= 3) break;
      if (!combined.includes(code)) combined.push(code);
    }
    return combined.slice(0, 3);
  }, [countries, initialCodes]);
  const [codes, setCodes] = useState(initialSelection);
  const selected = useMemo(
    () => codes.map((code) => countries.find((country) => country.iso3 === code)).filter((country): country is CountryRecord => Boolean(country)),
    [codes, countries]
  );
  const max = Math.max(1, ...selected.flatMap((country) => [country.actual, country.range_high]));

  const summary = useMemo(() => {
    if (selected.length < 2) return "Choose two or three countries to compare their borrower counts and likely ranges.";
    const sorted = [...selected].sort((a, b) => a.actual - b.actual);
    const low = sorted[0];
    const high = sorted[sorted.length - 1];
    const overlap = Math.max(...selected.map((country) => country.range_low)) <= Math.min(...selected.map((country) => country.range_high));
    const difference = Math.abs(high.actual - low.actual);
    return `${high.country} has about ${formatWhole(difference)} more borrowers per 1,000 adults than ${low.country} in the data. The selected Likely ranges ${overlap ? "overlap" : "do not overlap"}. This describes a difference between countries; it does not explain why it exists.`;
  }, [selected]);

  function updateCode(index: number, nextCode: string) {
    setCodes((current) => {
      const next = [...current];
      if (nextCode) {
        const existing = next.indexOf(nextCode);
        if (existing !== -1 && existing !== index) return current;
        next[index] = nextCode;
      } else if (current.length > 2) {
        next.splice(index, 1);
      } else {
        next[index] = "";
      }
      return next.filter(Boolean);
    });
  }

  function addCountry() {
    if (codes.length >= 3) return;
    const preferred = DEFAULT_CODES
      .map((code) => countries.find((country) => country.iso3 === code))
      .filter((country): country is CountryRecord => Boolean(country));
    const available = [...preferred, ...countries].find((country) => !codes.includes(country.iso3));
    if (available) setCodes((current) => [...current, available.iso3]);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-violet">Compare countries</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-plum sm:text-4xl">Look at two or three side by side</h1>
        <p className="mt-3 text-sm leading-6 text-brand-plum/65">The bars share one scale, so their likely ranges and actual borrower counts can be compared directly.</p>
      </header>

      <section aria-label="Choose countries" className="mt-6 flex flex-wrap items-end gap-3">
        {codes.map((code, index) => (
          <div key={`compare-${index}`} className="min-w-48 flex-1">
            <label className="block text-xs font-bold text-brand-plum">
              Country {index + 1}
              <select value={code} onChange={(event) => updateCode(index, event.currentTarget.value)} className="mt-1 block min-h-11 w-full rounded-xl border border-brand-violet/15 bg-white px-3 text-sm font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
                {countries.map((country) => <option key={country.iso3} value={country.iso3}>{country.country}</option>)}
              </select>
            </label>
            {codes.length > 2 && index === codes.length - 1 && (
              <button type="button" onClick={() => setCodes((current) => current.slice(0, -1))} className="mt-1 inline-flex min-h-11 items-center rounded-full px-3 text-xs font-semibold text-brand-violet underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
                Remove country
              </button>
            )}
          </div>
        ))}
        {codes.length < 3 && (
          <button type="button" onClick={addCountry} className="min-h-11 rounded-full border border-brand-violet/20 px-4 text-sm font-semibold text-brand-violet hover:bg-brand-lavender focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
            Add country
          </button>
        )}
      </section>

      <section aria-live="polite" className="mt-6 rounded-2xl bg-brand-lavender/60 p-4 text-sm leading-6 text-brand-plum/75 sm:p-5">
        {summary}
      </section>

      <div className="mt-5 grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
        {selected.map((country) => (
          <article key={country.iso3} className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-brand-plum">
                <Link href={`/countries/${country.iso3}`} className="underline underline-offset-4 hover:text-brand-violet">{country.country}</Link>
              </h2>
              <MarketTierBadge tier={country.tier} />
            </div>
            <p className="mt-3 min-h-10 text-sm leading-5 text-brand-plum/65">{DIRECTION_LABELS[country.direction]}</p>
            <RangeBar className="mt-3" actual={country.actual} low={country.range_low} high={country.range_high} max={max} />
            <p className="mt-4 text-sm font-semibold text-brand-plum">Likely range: {formatRange(country.range_low, country.range_high)}</p>
            <p className="mt-1 text-xs text-brand-plum/60">Actual borrowers per 1,000 adults: {formatWhole(country.actual)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
