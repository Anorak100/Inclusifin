import { Suspense } from "react";
import ShortlistView from "@/components/ShortlistView";
import countriesData from "@/data/countries.json";
import goalSpecData from "@/data/goal_spec.json";
import type {
  ClimateWeight,
  CountryRecord,
  GoalSpec,
  GoalType,
  IncomeBand,
  RegionFilter,
} from "@/lib/types";
import { validateGoalConfig } from "@/lib/validation";

const countries = countriesData as CountryRecord[];
const goalSpec = goalSpecData as GoalSpec;

interface ShortlistPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function ShortlistPage({ searchParams }: ShortlistPageProps) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ShortlistResults searchParams={searchParams} />
    </Suspense>
  );
}

async function ShortlistResults({ searchParams }: ShortlistPageProps) {
  const params = await searchParams;
  const config = validateGoalConfig({
    goalType: typeof params.goalType === "string" ? params.goalType as GoalType : undefined,
    region: typeof params.region === "string" ? params.region as RegionFilter : undefined,
    incomeBand:
      typeof params.incomeBand === "string" ? params.incomeBand as IncomeBand : undefined,
    climateWeight:
      typeof params.climateWeight === "string" ? params.climateWeight as ClimateWeight : undefined,
  });

  return <ShortlistView countries={countries} goalSpec={goalSpec} initialConfig={config} />;
}

function PageLoading() {
  return <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-brand-plum/65 sm:px-6 lg:px-8" role="status">Loading shortlist…</div>;
}
