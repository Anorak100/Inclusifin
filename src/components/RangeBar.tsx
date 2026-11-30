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
  const marker = Math.min(100, Math.max(0, (actual / scaleMax) * 100));

  return (
    <div className={className}>
      <div
        className="relative h-6 rounded-md bg-brand-plum/[0.06]"
        role="img"
        aria-label={`Actual ${Math.round(actual)} per 1,000 adults. Likely range ${formatRange(low, high)} per 1,000 adults.`}
      >
        {/* Peer benchmark range band */}
        <span
          aria-hidden="true"
          className="absolute inset-y-1 rounded-sm bg-brand-violet/25 border-x border-brand-violet/50"
          style={{ left: `${left}%`, width: `${Math.max(2, right - left)}%` }}
        />
        {/* Observed value marker */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0.5 w-1 -translate-x-1/2 rounded-xs bg-brand-plum shadow-xs"
          style={{ left: `${marker}%` }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-3 text-xs font-medium text-brand-plum/70">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-1 bg-brand-plum" />
          Observed: <strong className="font-bold text-brand-plum">{Math.round(actual)}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-3 rounded-[2px] bg-brand-violet/30 border border-brand-violet/50" />
          Peer range: <strong className="font-bold text-brand-plum">{formatRange(low, high)}</strong>
        </span>
      </div>
      <div className="sr-only">
        Observed value is the vertical marker. The shaded band is the peer benchmark range.
      </div>
    </div>
  );
}
