import type { CountryRecord } from "@/lib/types";

interface CountryChartsProps {
  country: CountryRecord;
}

const numberFormat = new Intl.NumberFormat("en", {
  maximumFractionDigits: 0,
});

export default function CountryCharts({ country }: CountryChartsProps) {
  const scaleMax = Math.max(country.actual, country.range_high, 1) * 1.1;
  const rangeStart = (country.range_low / scaleMax) * 100;
  const rangeWidth =
    ((country.range_high - country.range_low) / scaleMax) * 100;
  const actualPosition = Math.min((country.actual / scaleMax) * 100, 100);
  const axisMidpoint = Math.round(scaleMax / 2);

  return (
    <section
      aria-labelledby="benchmark-chart-heading"
      className="rounded-[1.5rem] border border-brand-violet/10 bg-white p-5 shadow-sm sm:rounded-[1.75rem] sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-violet">
            Benchmark view
          </p>
          <h2
            id="benchmark-chart-heading"
            className="mt-1 text-xl font-bold tracking-tight text-brand-plum"
          >
            Borrowing penetration
          </h2>
          <p className="mt-1 text-sm text-brand-plum/60">
            Accounts per 1,000 adults · based on {country.n_years} years of
            country data
          </p>
        </div>
        <p className="text-xs font-medium text-brand-plum/55">
          The typical range is a benchmark, not a target.
        </p>
      </div>

      <div className="mt-6 sm:mt-8">
        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-brand-plum/70">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-plum" />
            Actual
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-5 rounded-full bg-brand-violet" />
            Typical range
          </span>
        </div>

        <div
          role="img"
          aria-label={`Actual: ${country.actual.toFixed(1)} accounts per 1,000 adults. Typical range: ${numberFormat.format(Math.round(country.range_low))} to ${numberFormat.format(Math.round(country.range_high))} accounts per 1,000 adults.`}
          className="relative h-16"
        >
          <div className="absolute inset-x-0 top-7 h-2 rounded-full bg-brand-lavender" />
          <div
            className="absolute top-6 h-4 rounded-full bg-brand-violet/80"
            style={{
              left: `${rangeStart}%`,
              width: `${Math.max(rangeWidth, 1)}%`,
            }}
          />
          <div
            className="absolute top-4 h-8 w-1 -translate-x-1/2 rounded-full bg-brand-plum ring-4 ring-white"
            style={{ left: `${actualPosition}%` }}
          />
        </div>

        <div className="flex justify-between border-t border-brand-plum/10 pt-2 text-[11px] tabular-nums text-brand-plum/45">
          <span>0</span>
          <span>{numberFormat.format(axisMidpoint)}</span>
          <span>{numberFormat.format(Math.round(scaleMax))}</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:grid-cols-3 sm:gap-3">
        <div className="min-w-0 rounded-2xl bg-brand-lavender/65 p-3 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-plum/55">
            Actual
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-brand-plum">
            {country.actual.toFixed(1)}
          </p>
          <p className="text-[11px] text-brand-plum/50">per 1,000 adults</p>
        </div>
        <div className="min-w-0 rounded-2xl bg-brand-lavender/65 p-3 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-plum/55">
            Typical range
          </p>
          <p className="mt-1 break-words text-base font-bold tabular-nums text-brand-plum sm:text-lg">
            {numberFormat.format(Math.round(country.range_low))}–
            {numberFormat.format(Math.round(country.range_high))}
          </p>
          <p className="text-[11px] text-brand-plum/50">per 1,000 adults</p>
        </div>
        <div className="col-span-2 min-w-0 rounded-2xl bg-brand-lavender/65 p-3 sm:col-span-1 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-plum/55">
            Headroom vs peers
          </p>
          <p className="mt-1 text-base font-bold tabular-nums text-brand-violet sm:text-lg">
            {country.headroom > 0 ? "+" : ""}
            {numberFormat.format(Math.round(country.headroom))}
          </p>
          <p className="text-[11px] text-brand-plum/50">per 1,000 adults</p>
        </div>
      </div>
    </section>
  );
}
