"use client";

import { useState, useCallback, useMemo } from "react";
import type { GoalConfig, CountryRecord, ScoredMarket } from "@/lib/types";
import { DEFAULT_GOAL_CONFIG } from "@/lib/validation";
import { rankMarkets } from "@/lib/scoring";
import GuidedGoalForm from "@/components/GuidedGoalForm";
import GeminiGoalBox from "@/components/GeminiGoalBox";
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
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-brand-plum px-6 py-8 text-white shadow-[0_28px_70px_-38px_rgba(30,17,71,0.65)] sm:px-10 sm:py-11">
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
            Financial inclusion · Country screening
          </p>
          <h1 className="mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Find where to look closer.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
            Build a focused market shortlist with peer benchmarks, climate
            context, and visible evidence tiers. A first screen for research—not
            a verdict on where to invest.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <div className="min-w-36 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
            <p className="text-2xl font-bold text-brand-gold">
              {meta.countries_with_borrower_data}
            </p>
            <p className="mt-0.5 text-xs text-white/70">
              countries with borrower data
            </p>
          </div>
          <div className="min-w-36 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
            <p className="text-2xl font-bold text-white">
              {Object.keys(meta.tier_rules).length}
            </p>
            <p className="mt-0.5 text-xs text-white/70">evidence tiers</p>
          </div>
          <div className="min-w-36 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
            <p className="text-2xl font-bold text-white">
              ~{sliderModelData.typical_model_error_pct}%
            </p>
            <p className="mt-0.5 text-xs text-white/70">
              what-if error; about half of estimates miss by more
            </p>
          </div>
        </div>
      </section>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(280px,0.75fr)_minmax(0,1.6fr)]">
        <aside className="lg:sticky lg:top-24">
          <GeminiGoalBox
            currentConfig={config}
            onConfigChange={setConfig}
          />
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
