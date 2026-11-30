"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import WhatIfSimulator from "@/components/WhatIfSimulator";
import RangeBar from "@/components/RangeBar";
import { formatRange } from "@/lib/presentation";
import type { CountryRecord, SliderModel } from "@/lib/types";

export default function WhatIfView({
  countries,
  model,
  initialIso3,
}: {
  countries: CountryRecord[];
  model: SliderModel;
  initialIso3: string;
}) {
  const [iso3, setIso3] = useState(initialIso3);
  const country = useMemo(
    () => countries.find((record) => record.iso3 === iso3) ?? countries[0],
    [countries, iso3]
  );

  if (!country) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-violet">What-if</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-plum sm:text-4xl">Explore a different comparison</h1>
        <p className="mt-3 text-sm leading-6 text-brand-plum/65">Change the selected indicators to see how the typical range shifts across countries. These patterns are not proven causes.</p>
      </header>

      <label htmlFor="what-if-country" className="mt-6 block max-w-sm text-sm font-semibold text-brand-plum">
        Choose a country
        <select id="what-if-country" value={country.iso3} onChange={(event) => setIso3(event.currentTarget.value)} className="mt-1 block min-h-12 w-full rounded-xl border border-brand-violet/15 bg-white px-3 text-sm font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
          {countries.map((record) => <option key={record.iso3} value={record.iso3}>{record.country}</option>)}
        </select>
      </label>

      <section className="mt-5 rounded-xl bg-brand-lavender/70 p-3 text-sm leading-5 text-brand-plum/75">
        <strong>Patterns across countries:</strong> What-if results do not show what a real-world change will cause.
      </section>

      <section aria-label={`${country.country} current comparison`} className="mt-5 rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 sm:p-5">
        <h2 className="text-lg font-bold text-brand-plum">{country.country} today</h2>
        <p className="mt-1 text-sm text-brand-plum/65">Similar countries&apos; Likely range: {formatRange(country.range_low, country.range_high)} borrowers per 1,000 adults.</p>
        <RangeBar className="mt-4" actual={country.actual} low={country.range_low} high={country.range_high} />
      </section>

      <div className="mt-5">
        <WhatIfSimulator key={country.iso3} country={country} model={model} />
      </div>

      <Link href={`/countries/${country.iso3}`} className="mt-5 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-violet underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-violet">
        Back to {country.country}
      </Link>
    </div>
  );
}
