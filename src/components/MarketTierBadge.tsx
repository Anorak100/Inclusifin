import type { Tier } from "@/lib/types";
import { TIER_LABELS } from "@/lib/presentation";

const TIER_STYLES: Record<Tier, { label: string; className: string }> = {
  strong: {
    label: TIER_LABELS.strong,
    className: "border-brand-violet/20 bg-brand-lavender text-brand-violet",
  },
  clear: {
    label: TIER_LABELS.clear,
    className: "border-brand-coral/40 bg-brand-coral/15 text-brand-plum",
  },
  possible: {
    label: TIER_LABELS.possible,
    className: "border-brand-gold/70 bg-brand-gold/30 text-brand-plum",
  },
  within_range: {
    label: TIER_LABELS.within_range,
    className: "border-brand-plum/15 bg-brand-lavender/55 text-brand-plum/70",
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
