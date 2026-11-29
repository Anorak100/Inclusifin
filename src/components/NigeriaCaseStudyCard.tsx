"use client";

interface NigeriaCaseStudyCardProps {
  onActivate: () => void;
}

export default function NigeriaCaseStudyCard({
  onActivate,
}: NigeriaCaseStudyCardProps) {
  return (
    <section className="bg-white rounded-lg border border-gray-200 p-6">
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
        Featured Case Study
      </p>
      <h2 className="text-lg font-bold text-ink mt-1">
        Nigeria & West Africa SME Lending Expansion
      </h2>

      <div className="flex flex-wrap items-end gap-x-4 gap-y-2 mt-5">
        <p className="text-5xl font-bold text-ink tabular-nums leading-none pb-2 border-b-4 border-accent">
          +62.4
        </p>
        <p className="text-sm text-gray-600 pb-2">
          borrower opportunity gap
          <br />
          per 1,000 adults
        </p>
      </div>

      <p className="text-sm text-gray-600 max-w-xl mt-4">
        The model predicts 94 borrowers based on economic and digital
        indicators, but only 31 are observed. Explore how West African markets
        rank for SME and green lending expansion.
      </p>
      <button
        onClick={onActivate}
        className="mt-5 px-5 py-2 bg-brand text-white text-sm rounded-lg hover:bg-brand-strong transition-colors"
      >
        Load West Africa SME Preset
      </button>
    </section>
  );
}
