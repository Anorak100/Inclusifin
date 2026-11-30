import { AlertTriangle, Info } from "lucide-react";
import type { ReactNode } from "react";
import countriesData from "@/data/countries.json";
import metaData from "@/data/meta.json";
import sliderModelData from "@/data/slider_model.json";
import type { CountryRecord } from "@/lib/types";

const countries = countriesData as CountryRecord[];
const westAfricaCount = countries.filter((country) => country.west_africa).length;

export default function LimitsBanner() {
  return (
    <aside
      aria-labelledby="limits-heading"
      className="overflow-hidden rounded-[1.5rem] border border-brand-gold/45 bg-[#fff9e8] sm:rounded-[1.75rem]"
    >
      <div className="flex items-start gap-4 border-b border-brand-gold/35 px-5 py-5 sm:px-7">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gold/50 text-brand-plum">
          <AlertTriangle aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-plum/55">
            Read before acting
          </p>
          <h2
            id="limits-heading"
            className="mt-1 text-lg font-bold text-brand-plum"
          >
            Limits of this first screen
          </h2>
        </div>
      </div>

      <ul className="grid gap-x-8 gap-y-4 px-4 py-4 text-sm leading-6 text-brand-plum/75 sm:grid-cols-2 sm:gap-y-5 sm:px-7 sm:py-6">
        <Limitation>
          <strong className="text-brand-plum">Accounts aren’t people.</strong>{" "}
          Borrower data counts reported accounts per 1,000 adults; one person
          may have multiple accounts.
        </Limitation>
        <Limitation>
          <strong className="text-brand-plum">A benchmark is not a growth signal.</strong>{" "}
          Headroom did not predict later growth beyond the catch-up effect seen
          from low starting levels. Use it to guide research, not as evidence
          that growth will follow.
        </Limitation>
        <Limitation>
          <strong className="text-brand-plum">Scenario estimates have large error.</strong>{" "}
          About half of estimates miss by more than{" "}
          ~{sliderModelData.typical_model_error_pct}%. This error applies to the
          what-if scenario model; benchmark ranges and evidence tiers are
          separate.
        </Limitation>
        <Limitation>
          <strong className="text-brand-plum">“Possible” is not proof.</strong>{" "}
          That tier starts beyond the 50% error band, a threshold chance alone
          can reach about half the time.
        </Limitation>
        <Limitation>
          <strong className="text-brand-plum">Coverage is uneven.</strong>{" "}
          Borrower data is available for {metaData.countries_with_borrower_data}{" "}
          countries; this shortlist currently includes {countries.length}, with{" "}
          {westAfricaCount} in West Africa.
        </Limitation>
        <Limitation>
          <strong className="text-brand-plum">Country-level only.</strong>{" "}
          Results don’t assess individual customers, competitors, regulations,
          currency risk, or local operating conditions.
        </Limitation>
        <Limitation>
          <strong className="text-brand-plum">Climate data needs context.</strong>{" "}
          Renewable energy share includes traditional fuels and should not be
          read as a clean-energy measure on its own.
        </Limitation>
        <Limitation>
          <strong className="text-brand-plum">Associations aren’t causes.</strong>{" "}
          Country-level patterns and climate-weighted scores can guide
          investigation, not prove why results differ.
        </Limitation>
      </ul>

      <div className="flex items-start gap-2 border-t border-brand-gold/35 bg-white/45 px-4 py-4 text-xs leading-5 text-brand-plum/65 sm:px-7">
        <Info
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-brand-violet"
        />
        <p>
          Use InclusiFin to prioritize questions for local research—not as a
          substitute for due diligence or an investment recommendation.
        </p>
      </div>
    </aside>
  );
}

function Limitation({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-coral"
      />
      <p>{children}</p>
    </li>
  );
}
