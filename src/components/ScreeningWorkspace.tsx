"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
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
    <>
      <div className="min-w-0 lg:sticky lg:top-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">
          Your next step
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-brand-plum sm:text-4xl">
          Start with your research goal.
        </h2>
        <p className="mt-3 text-sm leading-6 text-brand-plum/70">
          Set a goal, region, income proxy and climate emphasis. The screening
          form works without an AI key.
        </p>
        <details className="group mt-5 rounded-2xl border border-brand-violet/15 bg-white p-4">
          <summary className="min-h-11 cursor-pointer list-none py-2 text-sm font-semibold text-brand-plum marker:hidden focus-visible:rounded-md [&::-webkit-details-marker]:hidden">
            <span className="flex items-center justify-between gap-3">
              Or describe your goal in plain English (Optional AI)
              <span
                aria-hidden="true"
                className="text-brand-violet transition group-open:rotate-180"
              >
                +
              </span>
            </span>
          </summary>
          <div className="mt-3 border-t border-brand-violet/10 pt-4">
            <GeminiGoalBox
              currentConfig={config}
              onConfigChange={handleConfigChange}
            />
          </div>
        </details>
      </div>
      <div className="min-w-0 rounded-[1.5rem] border border-brand-violet/10 bg-white p-3 shadow-[0_18px_60px_-36px_rgba(30,17,71,0.28)] sm:rounded-[1.75rem] sm:p-7">
        <GuidedGoalForm config={config} onChange={handleConfigChange} />
        <button
          type="button"
          onClick={findMarkets}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-plum px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet sm:w-auto"
        >
          Build my shortlist
        </button>
      </div>
    </>
  );
}
