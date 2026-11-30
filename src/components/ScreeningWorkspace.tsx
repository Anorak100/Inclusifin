"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { DEFAULT_GOAL_CONFIG } from "@/lib/validation";
import type { GoalConfig } from "@/lib/types";
import GuidedGoalForm from "@/components/GuidedGoalForm";
import GeminiGoalBox from "@/components/GeminiGoalBox";

export default function ScreeningWorkspace() {
  const router = useRouter();
  const [config, setConfig] = useState<GoalConfig>(DEFAULT_GOAL_CONFIG);

  const handleConfigChange = useCallback((nextConfig: GoalConfig) => {
    setConfig(nextConfig);
  }, []);

  function findMarkets() {
    const query = new URLSearchParams({
      goalType: config.goalType,
      region: config.region,
      incomeBand: config.incomeBand,
      climateWeight: config.climateWeight,
    });
    router.push(`/shortlist?${query.toString()}`);
  }

  return (
    <div>
      {/* Section Header */}
      <div className="max-w-2xl">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-2 bg-brand-violet" />
            <span className="h-2 w-2 bg-brand-gold" />
            <span className="h-2 w-2 bg-brand-coral" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-violet">
            Start market screening
          </p>
        </div>
        <h2
          id="screening-heading"
          className="mt-2.5 text-2xl font-bold tracking-tight text-brand-plum sm:text-3xl lg:text-4xl"
        >
          Describe your goal, or set filters directly.
        </h2>
        <p className="mt-3 text-base leading-7 text-brand-plum/65">
          Use the optional AI assistant to translate a plain-English brief into
          filters, or configure the screening parameters yourself. Both stay in
          sync and run on InclusiFin&apos;s deterministic scoring engine.
        </p>
      </div>

      {/* Two-Card Workspace */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-stretch">
        <GeminiGoalBox
          currentConfig={config}
          onConfigChange={handleConfigChange}
        />

        <div className="flex min-w-0 flex-col justify-between rounded-xl border border-brand-plum/12 bg-white p-6 shadow-sm sm:p-7">
          <GuidedGoalForm config={config} onChange={handleConfigChange} />

          <div className="mt-6 flex flex-col gap-4 border-t border-brand-plum/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-brand-plum/60">
              Countries are grouped into evidence tiers, not ranked within a
              tier.
            </p>
            <button
              type="button"
              onClick={findMarkets}
              className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-violet px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-plum focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
            >
              Build my shortlist
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
