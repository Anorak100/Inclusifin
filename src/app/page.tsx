"use client";

import { useState, useCallback, useMemo } from "react";
import type { GoalConfig, GoalApiResponse, CountryRecord, ScoredMarket } from "@/lib/types";
import { validateGoalConfig, DEFAULT_GOAL_CONFIG } from "@/lib/validation";
import { rankMarkets } from "@/lib/scoring";
import GoalBox from "@/components/GoalBox";
import GuidedGoalForm from "@/components/GuidedGoalForm";
import MarketRankingTable from "@/components/MarketRankingTable";
import NigeriaCaseStudyCard from "@/components/NigeriaCaseStudyCard";
import LimitsBanner from "@/components/LimitsBanner";
import countriesData from "@/data/countries.json";

export default function HomePage() {
  const countries = countriesData as CountryRecord[];
  const [config, setConfig] = useState<GoalConfig>(DEFAULT_GOAL_CONFIG);
  const [analyzing, setAnalyzing] = useState(false);

  const markets: ScoredMarket[] = useMemo(
    () => rankMarkets(countries, config),
    [countries, config]
  );

  const handleGoalResult = useCallback((response: GoalApiResponse) => {
    if (response.config) {
      setConfig(response.config);
    }
  }, []);

  const handleFormChange = useCallback((newConfig: GoalConfig) => {
    setConfig(newConfig);
  }, []);

  const handleNigeriaPreset = useCallback(() => {
    const preset = validateGoalConfig({
      preset: "sme_lending",
      region: "West Africa",
      incomeGroups: ["Low income", "Lower middle income"],
      accessGapWeight: 0.6,
      climateWeight: 0.4,
      minDataYears: 1,
    });
    setConfig(preset);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-ink mb-3">
          Market Entry Scorecard
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl">
          Screen emerging markets for financial inclusion expansion and
          sustainable finance opportunities. Powered by IMF and World Bank data
          with AI-assisted goal interpretation.
        </p>
      </div>

      {/* Case study card */}
      <div className="mb-6">
        <NigeriaCaseStudyCard onActivate={handleNigeriaPreset} />
      </div>

      {/* Two-column: Goal Box + Guided Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <GoalBox
          onResult={handleGoalResult}
          currentConfig={config}
          onLoadingChange={setAnalyzing}
        />
        <GuidedGoalForm config={config} onChange={handleFormChange} />
      </div>

      {/* Market ranking */}
      <div className="mb-8">
        <MarketRankingTable markets={markets} loading={analyzing} />
      </div>

      {/* Limits banner */}
      <LimitsBanner />
    </div>
  );
}
