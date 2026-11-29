import type { Tier } from "@/lib/types";

const TIER_STYLES: Record<Tier, { label: string; className: string }> = {
  strong: {
    label: "Strong",
    className: "border-brand-violet/20 bg-brand-lavender text-brand-violet",
  },
  clear: {
    label: "Clear",
    className: "border-brand-coral/30 bg-[#fff0ed] text-brand-plum",
  },
  possible: {
    label: "Possible",
    className: "border-brand-gold/60 bg-[#fff7df] text-brand-plum",
  },
  within_range: {
    label: "Within range",
    className: "border-gray-200 bg-gray-100 text-gray-700",
  },
};

export default function MarketTierBadge({
  tier,
}: {
  tier: Tier;
}) {
  const { label, className } = TIER_STYLES[tier];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${className}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
