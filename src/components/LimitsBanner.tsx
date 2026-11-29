"use client";

export default function LimitsBanner() {
  return (
    <section className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-lg font-bold text-ink mb-3">
        Data Scope & Limitations
      </h2>
      <div className="space-y-3 text-sm text-gray-600">
        <div>
          <p>
            <strong className="text-ink">Accounts ≠ People:</strong> IMF FAS measures
            provider-reported accounts per 1,000 adults, not unique individuals.
            One adult can hold multiple accounts.
          </p>
        </div>
        <div>
          <p>
            <strong className="text-ink">Country-Level Granularity:</strong> Models operate at the
            sovereign country-year level (190 countries, 2004–2024). They
            screen <em>where</em> to investigate expansion, not individual
            borrower creditworthiness.
          </p>
        </div>
        <div>
          <p>
            <strong className="text-ink">Opportunity Gap:</strong> gap = predicted − actual
            indicates borrower penetration below what similar economic, digital,
            and climate indicators predict — it can reflect regulatory barriers
            or non-bank/mobile-money substitution (e.g., Kenya), not guaranteed
            unmet demand.
          </p>
        </div>
        <div>
          <p>
            <strong className="text-ink">What-If Sliders:</strong> Reflect model-learned statistical
            associations, not causal treatment effects.
          </p>
        </div>
      </div>
    </section>
  );
}
