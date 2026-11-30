"use client";

import { useState, useCallback, useMemo } from "react";
import type { GoalConfig, CountryRecord, ScoredMarket } from "@/lib/types";
import { DEFAULT_GOAL_CONFIG } from "@/lib/validation";
import { rankMarkets } from "@/lib/scoring";
import GuidedGoalForm from "@/components/GuidedGoalForm";
import MarketRankingTable from "@/components/MarketRankingTable";
import LimitsBanner from "@/components/LimitsBanner";
import countriesData from "@/data/countries.json";
import metaData from "@/data/meta.json";
import sliderModelData from "@/data/slider_model.json";

export default function HomePage() {
  const countries = countriesData as CountryRecord[];
  const meta = metaData;
  const [config, setConfig] = useState<GoalConfig>(DEFAULT_GOAL_CONFIG);

  const markets: ScoredMarket[] = useMemo(
    () => rankMarkets(countries, config),
    [countries, config]
  );

  const handleFormChange = useCallback((newConfig: GoalConfig) => {
    setConfig(newConfig);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-10 lg:px-8">
      <section className="relative isolate overflow-hidden rounded-[1.5rem] bg-brand-plum px-5 py-7 text-white shadow-[0_28px_70px_-38px_rgba(30,17,71,0.65)] sm:rounded-[2rem] sm:px-10 sm:py-11">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full bg-brand-violet/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-36 right-1/4 -z-10 h-72 w-72 rounded-full bg-brand-coral/25 blur-3xl"
        />
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-coral" />
            Institutional market research · B2B + B2G
          </p>
          <h1 className="mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Compare markets before committing resources.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
            InclusiFin helps fintechs, banks, and impact investors screen
            country markets.
            Development banks, donors, NGOs, governments, and regulators can
            use the same benchmarks to guide program and policy research.
          </p>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-2 sm:mt-8 sm:grid-cols-3 sm:gap-3">
          <div className="min-w-0 rounded-2xl border border-white/15 bg-white/10 px-3 py-3 sm:px-4">
            <p className="text-2xl font-bold text-brand-gold">
              {meta.countries_with_borrower_data}
            </p>
            <p className="mt-0.5 text-xs leading-5 text-white/70">
              countries with borrower data
            </p>
          </div>
          <div className="min-w-0 rounded-2xl border border-white/15 bg-white/10 px-3 py-3 sm:px-4">
            <p className="text-2xl font-bold text-white">
              {Object.keys(meta.tier_rules).length}
            </p>
            <p className="mt-0.5 text-xs leading-5 text-white/70">evidence tiers</p>
          </div>
          <div className="col-span-2 min-w-0 rounded-2xl border border-white/15 bg-white/10 px-3 py-3 sm:col-span-1 sm:px-4">
            <p className="text-2xl font-bold text-white">
              ~{sliderModelData.typical_model_error_pct}%
            </p>
            <p className="mt-0.5 text-xs leading-5 text-white/70">
              what-if error; about half of estimates miss by more
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="Who uses InclusiFin"
        className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:grid-cols-3 sm:gap-3"
      >
        <AudienceCard
          title="Financial institutions & investors"
          detail="Fintechs, banks, and impact investors"
        />
        <AudienceCard
          title="Development partners"
          detail="Development banks, donors, and NGOs"
        />
        <AudienceCard
          className="col-span-2 sm:col-span-1"
          title="Public institutions"
          detail="Governments and regulators"
        />
      </section>

      <div className="mt-7 grid min-w-0 items-start gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[minmax(280px,0.75fr)_minmax(0,1.6fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24">
          <GuidedGoalForm config={config} onChange={handleFormChange} />
        </aside>
        <div className="min-w-0">
          <MarketRankingTable markets={markets} />
        </div>
      </div>

      <div className="mt-10">
        <LimitsBanner />
      </div>
    </div>
  );
}

function AudienceCard({
  title,
  detail,
  className,
}: {
  title: string;
  detail: string;
  className?: string;
}) {
  return (
    <div
      className={`min-w-0 rounded-2xl border border-brand-violet/10 bg-white px-4 py-3 shadow-sm sm:px-5 sm:py-4 ${className ?? ""}`}
    >
      <h2 className="text-xs font-bold text-brand-plum sm:text-sm">{title}</h2>
      <p className="mt-1 text-xs leading-5 text-brand-plum/60 sm:text-sm">{detail}</p>
    </div>
  );
}
