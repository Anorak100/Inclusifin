"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { CountryRecord, GoalConfig } from "@/lib/types";
import { DEFAULT_GOAL_CONFIG } from "@/lib/validation";
import { formatRange } from "@/lib/presentation";
import GuidedGoalForm from "@/components/GuidedGoalForm";
import GeminiGoalBox from "@/components/GeminiGoalBox";
import RangeBar from "@/components/RangeBar";
import MarketTierBadge from "@/components/MarketTierBadge";
import countriesData from "@/data/countries.json";

const countries = countriesData as CountryRecord[];
const nigeria = countries.find((country) => country.iso3 === "NGA");

export default function HomePage() {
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <section className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-violet">
          InclusiFin country screening
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-brand-plum sm:text-5xl">
          Find where to look closer.
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-brand-plum/70">
          Compare borrower access with similar countries, then choose where to
          research further.
        </p>
      </section>

      <section
        aria-labelledby="goal-heading"
        className="mt-8 max-w-3xl rounded-[1.75rem] border border-brand-violet/10 bg-white p-4 shadow-sm sm:p-7"
      >
        <h2 id="goal-heading" className="sr-only">
          Set your market screening goal
        </h2>
        <details className="mb-5 rounded-2xl border border-brand-violet/10 bg-brand-lavender/35 p-3 sm:p-4">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-brand-plum focus-visible:rounded-md">
            Describe your goal in a sentence (optional Gemini assist)
          </summary>
          <div className="mt-3">
            <GeminiGoalBox
              currentConfig={config}
              onConfigChange={handleConfigChange}
            />
          </div>
        </details>

        <GuidedGoalForm config={config} onChange={handleConfigChange} />
        <button
          type="button"
          onClick={findMarkets}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-plum px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet sm:w-auto"
        >
          Find markets
        </button>
      </section>

      <section
        aria-labelledby="steps-heading"
        className="mt-10 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"
      >
        <div>
          <h2 id="steps-heading" className="text-xl font-bold text-brand-plum">
            How it works in 3 steps
          </h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              "Choose a market research goal.",
              "Compare countries with similar economies.",
              "Use the shortlist to decide what to research next.",
            ].map((step, index) => (
              <li
                key={step}
                className="rounded-2xl border border-brand-violet/10 bg-white p-4 text-sm leading-6 text-brand-plum/75"
              >
                <span className="mb-2 block text-xs font-bold text-brand-violet">
                  0{index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <Link
          href="/how-it-works"
          className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-brand-violet underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
        >
          How it works
        </Link>
      </section>

      {nigeria && (
        <section aria-labelledby="sample-heading" className="mt-10 max-w-3xl">
          <h2 id="sample-heading" className="text-xl font-bold text-brand-plum">
            One country, as an example
          </h2>
          <article className="mt-4 rounded-[1.5rem] border border-brand-violet/10 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-brand-plum">{nigeria.country}</h3>
              <MarketTierBadge tier={nigeria.tier} />
            </div>
            <p className="mt-2 text-sm leading-6 text-brand-plum/70">
              Similar countries have about {formatRange(nigeria.range_low, nigeria.range_high)} borrowers per 1,000 adults.
            </p>
            <RangeBar
              className="mt-4"
              actual={nigeria.actual}
              low={nigeria.range_low}
              high={nigeria.range_high}
            />
            <Link
              href="/countries/NGA"
              className="mt-4 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-violet underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet"
            >
              Open {nigeria.country} country page
            </Link>
          </article>
        </section>
      )}

      <section
        aria-label="Reserved space for a future global map"
        className="mt-10 min-h-40 rounded-[1.5rem] border border-brand-violet/10 bg-white/60 sm:min-h-52"
      />
    </div>
  );
}
