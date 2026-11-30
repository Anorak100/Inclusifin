import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { Direction, ScoredMarket, Tier } from "@/lib/types";
import MarketTierBadge from "@/components/MarketTierBadge";

interface MarketRankingTableProps {
  markets: ScoredMarket[];
}

const TIER_ORDER: Tier[] = ["strong", "clear", "possible", "within_range"];

const TIER_PRESENTATION: Record<
  Tier,
  { className: string }
> = {
  strong: {
    className: "border-brand-violet/20 bg-brand-lavender/65",
  },
  clear: {
    className: "border-brand-coral/25 bg-[#fff9f7]",
  },
  possible: {
    className: "border-brand-gold/50 bg-[#fffdf6]",
  },
  within_range: {
    className: "border-gray-200 bg-gray-50/80",
  },
};

const DIRECTION_PRESENTATION: Record<
  Direction,
  { label: string; icon: typeof ArrowDownRight }
> = {
  below_peers: { label: "Below peer benchmark", icon: ArrowDownRight },
  ahead_of_peers: { label: "Ahead of peer benchmark", icon: ArrowUpRight },
};

const numberFormat = new Intl.NumberFormat("en", {
  maximumFractionDigits: 0,
});

function formatRounded(value: number): string {
  return numberFormat.format(Math.round(value));
}

export default function MarketRankingTable({
  markets,
}: MarketRankingTableProps) {
  if (markets.length === 0) {
    return (
      <section
        aria-labelledby="market-shortlist-heading"
        className="rounded-[1.75rem] border border-brand-violet/10 bg-white p-8 text-center shadow-sm"
      >
        <h2
          id="market-shortlist-heading"
          className="text-lg font-bold text-brand-plum"
        >
          Market shortlist
        </h2>
        <p className="mt-2 text-sm text-brand-plum/65">
          No countries match these filters. Try broadening the region or income
          band.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="market-shortlist-heading">
      <header className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-violet">
          Market scan
        </p>
        <h2
          id="market-shortlist-heading"
          className="mt-1 text-2xl font-bold tracking-tight text-brand-plum"
        >
          Market shortlist
        </h2>
        <p className="mt-2 text-sm leading-6 text-brand-plum/65">
          {markets.length} countries grouped by evidence tier. Countries within
          a tier are not ranked against one another.
        </p>
      </header>

      <div className="space-y-5">
        {TIER_ORDER.map((tier) => {
          const tierMarkets = markets.filter((market) => market.tier === tier);
          if (tierMarkets.length === 0) return null;

          const presentation = TIER_PRESENTATION[tier];

          return (
            <section
              key={tier}
              aria-labelledby={`tier-heading-${tier}`}
              className={`overflow-hidden rounded-[1.5rem] border ${presentation.className}`}
            >
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-plum/10 px-3 py-3 sm:gap-3 sm:px-5 sm:py-4">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <h3 id={`tier-heading-${tier}`}>
                    <MarketTierBadge tier={tier} />
                  </h3>
                  {tier === "possible" && (
                    <span className="hidden text-xs text-brand-plum/60 sm:inline">
                      Not proof of unmet demand
                    </span>
                  )}
                </div>
                <span
                  className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-plum/70"
                >
                  {tierMarkets.length}{" "}
                  {tierMarkets.length === 1 ? "country" : "countries"}
                </span>
                {tier === "possible" && (
                  <p className="w-full text-sm leading-6 text-brand-plum/65 sm:hidden">
                    This evidence tier is a prompt for further research, not
                    proof of unmet demand.
                  </p>
                )}
              </header>

              <ul className="grid min-w-0 grid-cols-1 gap-3 p-2.5 sm:grid-cols-2 sm:p-4 xl:grid-cols-2">
                {tierMarkets.map((market) => {
                  const direction =
                    DIRECTION_PRESENTATION[market.direction];
                  const DirectionIcon = direction.icon;

                  return (
                    <li key={market.iso3}>
                      <article className="h-full min-w-0 rounded-2xl border border-brand-plum/10 bg-white p-3.5 transition hover:-translate-y-0.5 hover:border-brand-violet/25 hover:shadow-[0_16px_40px_-26px_rgba(30,17,71,0.35)] sm:p-5">
                        <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">
                          <div>
                            <h4 className="break-words font-bold text-brand-plum">
                              <Link
                                href={`/country/${market.iso3}`}
                                className="rounded-sm underline decoration-transparent underline-offset-4 transition hover:text-brand-violet hover:decoration-current"
                              >
                                {market.country}
                              </Link>
                            </h4>
                            <p className="mt-0.5 text-[11px] font-semibold tracking-[0.12em] text-brand-plum/45">
                              {market.iso3}
                            </p>
                          </div>
                          <span className="inline-flex max-w-[48%] shrink-0 items-center gap-1 rounded-full bg-brand-lavender px-2 py-1.5 text-left text-[10px] font-semibold leading-4 text-brand-plum/70 sm:max-w-44 sm:gap-1.5 sm:px-2.5 sm:text-right sm:text-[11px]">
                            <DirectionIcon
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0"
                            />
                            {direction.label}
                          </span>
                        </div>

                        <p className="mt-4 text-sm leading-6 text-brand-plum/75">
                          {market.reason}
                        </p>

                        <div className="mt-4 rounded-2xl bg-brand-lavender/65 px-3 py-3 sm:mt-5 sm:px-4 sm:py-3.5">
                          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1">
                            <span className="text-[11px] font-medium leading-5 text-brand-plum/60 sm:text-xs">
                              Actual · per 1,000 adults
                            </span>
                            <span className="text-right text-base font-bold tabular-nums text-brand-plum sm:text-lg">
                              {market.actual.toFixed(1)}
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 border-t border-brand-violet/10 pt-3">
                            <span className="text-[11px] font-medium leading-5 text-brand-plum/60 sm:text-xs">
                              Typical range
                            </span>
                            <span className="text-right text-sm font-bold tabular-nums text-brand-plum">
                              {formatRounded(market.rangeLow)}–
                              {formatRounded(market.rangeHigh)}
                              <span className="block text-[10px] font-medium text-brand-plum/50">
                                per 1,000 adults
                              </span>
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 border-t border-brand-violet/10 pt-3">
                            <span className="text-[11px] font-medium leading-5 text-brand-plum/60 sm:text-xs">
                              Headroom vs peers
                            </span>
                            <span className="text-right text-sm font-bold tabular-nums text-brand-violet">
                              {market.headroom > 0 ? "+" : ""}
                              {formatRounded(market.headroom)}
                              <span className="block text-[10px] font-medium leading-4 text-brand-plum/50">
                                borrowers / 1,000 adults
                              </span>
                            </span>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
