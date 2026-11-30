import type { Tier } from "@/lib/types";
import { TIER_LABELS } from "@/lib/presentation";

const TIER_STYLES: Record<Tier, { label: string; badge: string; dot: string }> = {
  strong: {
    label: TIER_LABELS.strong,
    badge: "border-brand-violet/25 bg-brand-violet/10 text-brand-violet",
    dot: "bg-brand-violet",
  },
  clear: {
    label: TIER_LABELS.clear,
    badge: "border-brand-coral/35 bg-brand-coral/12 text-brand-plum",
    dot: "bg-brand-coral",
  },
  possible: {
    label: TIER_LABELS.possible,
    badge: "border-brand-gold/80 bg-brand-gold/30 text-brand-plum",
    dot: "bg-brand-gold",
  },
  within_range: {
    label: TIER_LABELS.within_range,
    badge: "border-brand-plum/15 bg-brand-plum/5 text-brand-plum/75",
    dot: "bg-brand-plum/45",
  },
};

export default function MarketTierBadge({ tier }: { tier: Tier }) {
  const { label, badge, dot } = TIER_STYLES[tier];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-bold tracking-tight ${badge}`}
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-[2px] ${dot}`} />
      {label}
    </span>
  );
}
