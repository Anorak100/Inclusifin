import { Suspense } from "react";
import WhatIfView from "@/components/WhatIfView";
import countriesData from "@/data/countries.json";
import sliderModelData from "@/data/slider_model.json";
import type { CountryRecord, SliderModel } from "@/lib/types";

interface WhatIfPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const sliderModel = {
  ...sliderModelData,
  bounds: Object.fromEntries(
    Object.entries(sliderModelData.bounds).map(([key, [min, max]]) => [
      key,
      [min, max] as [number | null, number | null],
    ])
  ),
  ui_bounds: {
    income_pct_change: sliderModelData.ui_bounds.income_pct_change as [number, number],
  },
} satisfies SliderModel;

export default function WhatIfPage({ searchParams }: WhatIfPageProps) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 text-sm text-brand-plum/65 sm:px-6 lg:px-8" role="status">Loading What-if…</div>}>
      <WhatIfResults searchParams={searchParams} />
    </Suspense>
  );
}

async function WhatIfResults({ searchParams }: WhatIfPageProps) {
  const params = await searchParams;
  const requested = typeof params.country === "string" ? params.country.toUpperCase() : "NGA";
  const countries = countriesData as CountryRecord[];
  const initialCountry = countries.some((country) => country.iso3 === requested) ? requested : "NGA";
  return <WhatIfView countries={countries} model={sliderModel} initialIso3={initialCountry} />;
}
