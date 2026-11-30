import type { Direction, Tier } from "@/lib/types";

export const TIER_ORDER: Tier[] = [
  "strong",
  "clear",
  "possible",
  "within_range",
];

export const TIER_LABELS: Record<Tier, string> = {
  strong: "Very sure",
  clear: "Fairly sure",
  possible: "Maybe",
  within_range: "No real gap",
};

export const DIRECTION_LABELS: Record<Direction, string> = {
  below_peers: "Fewer borrowers than similar countries",
  ahead_of_peers: "More borrowers than similar countries",
};

const wholeNumber = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
const currency = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatWhole(value: number): string {
  return wholeNumber.format(Math.round(value));
}

/** Two significant figures, displayed without decimal places. */
export function formatRangeNumber(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  return formatWhole(Number(value.toPrecision(2)));
}

export function formatRange(low: number, high: number): string {
  return `${formatRangeNumber(low)}–${formatRangeNumber(high)}`;
}

export function formatCurrency(value: number): string {
  return currency.format(value);
}

export function formatPercent(value: number): string {
  return `${formatWhole(value)}%`;
}

export function formatMomentum(value: number | null): string {
  if (value === null) return "No recent borrower trend is available.";
  const approximatePercent = (Math.exp(value) - 1) * 100;
  return `${approximatePercent > 0 ? "Up" : approximatePercent < 0 ? "Down" : "About unchanged"} ${formatWhole(Math.abs(approximatePercent))}% across the available comparison period.`;
}
