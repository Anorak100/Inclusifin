import Link from "next/link";
import RangeBar from "@/components/RangeBar";
import MarketTierBadge from "@/components/MarketTierBadge";
import countriesData from "@/data/countries.json";
import metaData from "@/data/meta.json";
import sliderModelData from "@/data/slider_model.json";
import type { CountryRecord } from "@/lib/types";
import type { Tier } from "@/lib/types";
import { formatRange, formatWhole } from "@/lib/presentation";

const countries = countriesData as CountryRecord[];
const example = countries.find((country) => country.iso3 === "NGA") ?? countries[0];
const westAfricaCount = countries.filter((country) => country.west_africa).length;

const steps = [
  "We collect public information about borrowing, the economy, internet use, and climate.",
  "A model learns the range that is typical for countries with similar characteristics.",
  "We compare the typical range with the recorded borrower count.",
  "We rate how far the difference sits beyond the model's usual errors.",
  "We use your goal's weights to shape the shortlist, keeping countries grouped by rating.",
];

export default function HowItWorksPage() {
  const learnedDifferences = Math.round(metaData.r2_unseen_countries * 10);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-violet">How it works</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-plum sm:text-4xl">A country comparison, in plain language</h1>
        <p className="mt-3 text-sm leading-6 text-brand-plum/65">This helps research teams choose where to look more closely. It cannot tell them what will happen next.</p>
      </header>

      <section className="mt-6 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold text-brand-plum">The question</h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/70">Where do people have fewer borrower accounts than we might expect from countries with similar conditions?</p>
      </section>

      <section className="mt-4 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold text-brand-plum">The idea</h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/70">
          Think of a house priced far below similar homes nearby: it may deserve a closer look, but the price alone does not prove it is a bargain. In the same way, a borrower count below similar countries is a reason to research, not proof of unmet demand.
        </p>
      </section>

      <section aria-labelledby="steps-heading" className="mt-4 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-7">
        <h2 id="steps-heading" className="text-xl font-bold text-brand-plum">Step by step</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-5">
          {steps.map((step, index) => (
            <li key={step} className="rounded-2xl bg-brand-lavender/65 p-4 text-sm leading-5 text-brand-plum/75">
              <span className="mb-2 block text-xs font-bold text-brand-violet">Step {index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between" aria-label="Comparison process diagram">
          {["Public data", "Similar-country range", "Borrower count", "Rating", "Shortlist"].map((label, index) => (
            <div key={label} className="flex items-center gap-2">
              <span className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-brand-violet/15 bg-brand-lavender px-3 text-center text-xs font-semibold text-brand-plum md:flex-initial">{label}</span>
              {index < 4 && <>
                <span aria-hidden="true" className="text-brand-violet md:hidden">↓</span>
                <span aria-hidden="true" className="hidden text-brand-violet md:inline">→</span>
              </>}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold text-brand-plum">Why compare with similar countries?</h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/70">
          A world average mixes very different economies. Comparing with similar countries gives a more relevant reference point. When checked on countries the model had not seen during training, it explained about {learnedDifferences} in 10 of the differences in the data.
        </p>
        <p className="mt-2 text-sm leading-6 text-brand-plum/70">
          Estimates still have wide error: about half of What-if estimates differ from observed values by more than about {sliderModelData.typical_model_error_pct}%. Ratings use those error bands, so a difference inside the usual range is not treated as meaningful.
        </p>
        <dl className="mt-4 grid gap-2 sm:grid-cols-2">
          {(["strong", "clear", "possible", "within_range"] as Tier[]).map((tier) => (
            <div key={tier} className="rounded-xl bg-brand-lavender/55 p-3">
              <dt className="font-semibold text-brand-plum">{tier === "strong" ? "Very sure" : tier === "clear" ? "Fairly sure" : tier === "possible" ? "Maybe" : "No real gap"}</dt>
              <dd className="mt-1 text-xs leading-5 text-brand-plum/65">{metaData.tier_rules[tier]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm leading-6 text-brand-plum/70">Maybe is worth a look, not proof. No real gap: read nothing into it.</p>
        <p className="mt-2 text-sm leading-6 text-brand-plum/70">
          In a later-growth check, this comparison did not tell us which countries would grow faster beyond the pattern of lower starting levels. It is a comparison tool, not a forecast.
        </p>
      </section>

      {example && (
        <section className="mt-4 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-bold text-brand-plum">How to read a country card</h2>
          <p className="mt-2 text-sm leading-6 text-brand-plum/65">The dot is the recorded borrower count. The shaded band is the Likely range for similar countries. A dot below the band means fewer borrowers than similar countries.</p>
          <div className="mt-4 rounded-2xl bg-brand-lavender/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-brand-plum">{example.country}</h3>
              <MarketTierBadge tier={example.tier} />
            </div>
            <RangeBar className="mt-4" actual={example.actual} low={example.range_low} high={example.range_high} />
            <p className="mt-3 text-sm text-brand-plum/70">Likely range: {formatRange(example.range_low, example.range_high)} per 1,000 adults.</p>
          </div>
        </section>
      )}

      <section className="mt-4 rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-bold text-brand-plum">Key words</h2>
        <dl className="mt-4 space-y-3 text-sm leading-6">
          <Term term="Borrowers per 1,000 adults" definition="Reported borrower accounts divided by the adult population; accounts are not unique people." />
          <Term term="SME" definition="A small or medium-sized business." />
          <Term term="Mobile money" definition="A way to store or send money using a mobile phone." />
          <Term term="Credit depth" definition="Loans to the private sector compared with the size of the economy." />
          <Term term="Gap vs similar countries" definition="The difference between the likely range for similar countries and the recorded borrower count." />
        </dl>
      </section>

      <section className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-brand-plum">What this cannot tell you</h2>
          <p className="mt-2 text-sm leading-6 text-brand-plum/70">It does not describe individual customers, competitors, local rules, currency risk, or the reasons countries differ. The comparison is at country level only.</p>
          <p className="mt-2 text-sm leading-6 text-brand-plum/70">Borrower data covers {formatWhole(metaData.countries_with_borrower_data)} countries, including {formatWhole(westAfricaCount)} in West Africa.</p>
        </div>
        <div className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-brand-plum">Where the data comes from</h2>
          <ul className="mt-2 space-y-2 text-sm leading-6 text-brand-plum/70">
            <li>IMF Financial Access Survey: borrower accounts.</li>
            <li>IMF World Economic Outlook and World Bank indicators: economy and digital access.</li>
            <li>IMF and ND-GAIN climate datasets: climate risk and readiness.</li>
          </ul>
        </div>
      </section>

      <Link href="/shortlist" className="mt-6 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-violet underline underline-offset-4">Explore the shortlist</Link>
    </div>
  );
}

function Term({ term, definition }: { term: string; definition: string }) {
  return <div><dt className="font-bold text-brand-plum">{term}</dt><dd className="text-brand-plum/70">{definition}</dd></div>;
}
