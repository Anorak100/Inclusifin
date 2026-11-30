import { Suspense } from "react";
import CompareView from "@/components/CompareView";
import countriesData from "@/data/countries.json";
import type { CountryRecord } from "@/lib/types";

interface ComparePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function ComparePage({ searchParams }: ComparePageProps) {
  return (
    <Suspense fallback={<PageLoading label="Loading country comparison…" />}>
      <CompareResults searchParams={searchParams} />
    </Suspense>
  );
}

async function CompareResults({ searchParams }: ComparePageProps) {
  const params = await searchParams;
  const requested = typeof params.countries === "string" ? params.countries.split(",") : [];
  return <CompareView countries={countriesData as CountryRecord[]} initialCodes={requested} />;
}

function PageLoading({ label }: { label: string }) {
  return <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-brand-plum/65 sm:px-6 lg:px-8" role="status">{label}</div>;
}
