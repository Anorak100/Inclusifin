"use client";

import { useState, useCallback, useMemo } from "react";
import type { GoalConfig, CountryRecord, ScoredMarket } from "@/lib/types";
import { DEFAULT_GOAL_CONFIG } from "@/lib/validation";
import { rankMarkets } from "@/lib/scoring";
import GuidedGoalForm from "@/components/GuidedGoalForm";
import MarketRankingTable from "@/components/MarketRankingTable";
import LimitsBanner from "@/components/LimitsBanner";
import countriesData from "@/data/countries.json";

export default function HomePage() {
  const countries = countriesData as CountryRecord[];
  const [config, setConfig] = useState<GoalConfig>(DEFAULT_GOAL_CONFIG);

  const markets: ScoredMarket[] = useMemo(
    () => rankMarkets(countries, config),
    [countries, config]
  );

  const handleFormChange = useCallback((newConfig: GoalConfig) => {
    setConfig(newConfig);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Market Entry Scorecard
        </h1>
        <p className="text-gray-600 max-w-2xl">
          Set a goal and filters to build a country-level market shortlist.
          Treat the results as a first screen, not proof of market suitability.
        </p>
      </div>

      <div className="mb-8 max-w-3xl">
        <GuidedGoalForm config={config} onChange={handleFormChange} />
      </div>

      <div className="mb-8">
        <MarketRankingTable markets={markets} />
      </div>

      <LimitsBanner />
    </div>
  );
}
