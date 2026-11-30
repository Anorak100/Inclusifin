import { formatRange } from "@/lib/presentation";

interface RangeBarProps {
  actual: number;
  low: number;
  high: number;
  max?: number;
  className?: string;
}

export default function RangeBar({
  actual,
  low,
  high,
  max,
  className = "",
}: RangeBarProps) {
  const scaleMax = Math.max(max ?? 0, high, actual, 1);
  const left = Math.min(100, Math.max(0, (low / scaleMax) * 100));
  const right = Math.min(100, Math.max(left, (high / scaleMax) * 100));
  const dot = Math.min(100, Math.max(0, (actual / scaleMax) * 100));

  return (
    <div className={className}>
      <div
        className="relative h-5 rounded-full bg-brand-lavender"
        role="img"
        aria-label={`Actual ${Math.round(actual)} per 1,000 adults. Likely range ${formatRange(low, high)} per 1,000 adults.`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-1 rounded-full bg-brand-violet/25"
          style={{ left: `${left}%`, width: `${Math.max(1, right - left)}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-plum shadow-sm"
          style={{ left: `${dot}%` }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-brand-plum/65">
        <span>Actual: {Math.round(actual)}</span>
        <span>Likely range: {formatRange(low, high)}</span>
      </div>
      <div className="sr-only">Actual is the dot. The shaded band is the likely range.</div>
    </div>
  );
}
