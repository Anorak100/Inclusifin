import LimitsBanner from "@/components/LimitsBanner";
import MarketTierBadge from "@/components/MarketTierBadge";
import metaData from "@/data/meta.json";
import goalSpecData from "@/data/goal_spec.json";
import sliderModelData from "@/data/slider_model.json";
import type { GoalSpec, ScoreField, Tier } from "@/lib/types";
import { BarChart3, Database, Scale } from "lucide-react";

const goalSpec = goalSpecData as GoalSpec;

const SCORE_FIELD_LABELS: Record<ScoreField, string> = {
  headroom_score: "Headroom vs peers",
  level_score: "Observed access level",
  climate_safety_score: "Climate safety",
  climate_readiness_score: "Climate readiness",
  renewable_score: "Renewable energy",
};

const TIER_ORDER: Tier[] = ["strong", "clear", "possible", "within_range"];

const TIER_DESCRIPTIONS: Record<Tier, string> = metaData.tier_rules;

const climateFactors = [
  { label: "Low", factor: "0.5×" },
  { label: "Medium", factor: "1×" },
  { label: "High", factor: "1.5×" },
];

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-8 rounded-[2rem] bg-brand-plum px-6 py-8 text-white sm:px-9 sm:py-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-gold">
          Method & evidence
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          How the first screen works
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
          A transparent country-level benchmark for deciding where to research
          further. It does not establish future growth, determine credit
          decisions, or recommend market entry.
        </p>
      </header>

      <section
        aria-labelledby="tiers-heading"
        className="rounded-[1.75rem] border border-brand-violet/10 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-lavender text-brand-violet">
            <BarChart3 aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand-violet">
              01 · Evidence tiers
            </p>
            <h2
              id="tiers-heading"
              className="mt-1 text-xl font-bold text-brand-plum"
            >
              Read the peer benchmark
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-plum/65">
              Observed borrower accounts are compared with the model’s typical
              range. The tiers describe how far the headroom measure falls
              outside the model-error bands; they are not probabilities of
              success.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {TIER_ORDER.map((tier) => (
            <div
              key={tier}
              className="rounded-2xl border border-brand-plum/10 bg-brand-lavender/35 p-4"
            >
              <MarketTierBadge tier={tier} />
              <p className="mt-3 text-sm leading-6 text-brand-plum/70">
                {TIER_DESCRIPTIONS[tier]}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {Object.entries(metaData.error_bands_as_factors).map(
            ([band, factor]) => (
              <div
                key={band}
                className="rounded-2xl bg-brand-plum px-4 py-4 text-white"
              >
                <p className="text-xl font-bold text-brand-gold">{band}</p>
                <p className="mt-1 text-xs text-white/70">
                  error band · {factor}× typical error
                </p>
              </div>
            )
          )}
        </div>
      </section>

      <section
        aria-labelledby="scoring-heading"
        className="mt-6 rounded-[1.75rem] border border-brand-violet/10 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff0ed] text-brand-coral">
            <Scale aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand-violet">
              02 · Screening focus
            </p>
            <h2
              id="scoring-heading"
              className="mt-1 text-xl font-bold text-brand-plum"
            >
              Goal weights shape the score
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-plum/65">
              Each goal sets weights across five precomputed indicators. Climate
              emphasis multiplies the three climate-related weights, then the
              full set is normalized. Countries remain grouped by evidence tier;
              they are not ranked against one another within a tier.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {Object.entries(goalSpec.goal_types).map(([goal, config]) => (
            <article
              key={goal}
              className="rounded-2xl border border-brand-plum/10 p-4 sm:p-5"
            >
              <h3 className="font-bold text-brand-plum">{config.label}</h3>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                {Object.entries(config.weights).map(([field, weight]) => (
                  <div key={field}>
                    <dt className="text-xs leading-5 text-brand-plum/60">
                      {SCORE_FIELD_LABELS[field as ScoreField]}
                    </dt>
                    <dd className="text-sm font-bold tabular-nums text-brand-plum">
                      {Math.round(weight * 100)}%
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {climateFactors.map(({ label, factor }) => (
            <span
              key={label}
              className="rounded-full bg-brand-lavender px-3 py-1.5 text-xs font-semibold text-brand-plum/70"
            >
              Climate emphasis: {label} · {factor}
            </span>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="data-heading"
        className="mt-6 rounded-[1.75rem] border border-brand-violet/10 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff7df] text-brand-plum">
            <Database aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand-violet">
              03 · Data & validation
            </p>
            <h2
              id="data-heading"
              className="mt-1 text-xl font-bold text-brand-plum"
            >
              What informs the benchmark
            </h2>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <DataStat
            value={`${metaData.countries_with_borrower_data}`}
            label="countries with borrower data"
          />
          <DataStat
            value={`${metaData.r2_unseen_countries.toFixed(2)}`}
            label="Benchmark model R² · unseen countries"
          />
          <DataStat
            value={`~${sliderModelData.typical_model_error_pct}%`}
            label="What-if error; about half of estimates miss by more"
          />
        </div>

        <div className="mt-5 grid gap-4 text-sm leading-6 text-brand-plum/70 md:grid-cols-2">
          <div className="rounded-2xl bg-brand-lavender/55 p-4">
            <h3 className="font-bold text-brand-plum">Country indicators</h3>
            <p className="mt-2">
              Borrower accounts per 1,000 adults, GDP per person, digital access,
              lending depth, climate readiness and risk, and renewable energy
              share are used to frame comparisons.
            </p>
          </div>
          <div className="rounded-2xl bg-brand-lavender/55 p-4">
            <h3 className="font-bold text-brand-plum">Backtest caveat</h3>
            <p className="mt-2">{metaData.backtest_note}</p>
          </div>
        </div>
      </section>

      <div className="mt-8">
        <LimitsBanner />
      </div>
    </div>
  );
}

function DataStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-brand-plum px-4 py-4 text-white">
      <p className="text-2xl font-bold text-brand-gold">{value}</p>
      <p className="mt-1 text-xs leading-5 text-white/70">{label}</p>
    </div>
  );
}
