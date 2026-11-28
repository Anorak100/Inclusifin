"use client";

import { AlertTriangle, Info } from "lucide-react";

export default function LimitsBanner() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="w-5 h-5 text-amber-600" />
        <h3 className="text-sm font-semibold text-amber-900">
          Data Scope & Limitations
        </h3>
      </div>
      <div className="space-y-2 text-xs text-amber-800">
        <div className="flex items-start gap-2">
          <Info className="w-3 h-3 mt-0.5 shrink-0 text-amber-600" />
          <p>
            <strong>Accounts ≠ People:</strong> IMF FAS measures
            provider-reported accounts per 1,000 adults, not unique individuals.
            One adult can hold multiple accounts.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Info className="w-3 h-3 mt-0.5 shrink-0 text-amber-600" />
          <p>
            <strong>Country-Level Granularity:</strong> Models operate at the
            sovereign country-year level (190 countries, 2004–2024). They
            screen <em>where</em> to investigate expansion, not individual
            borrower creditworthiness.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Info className="w-3 h-3 mt-0.5 shrink-0 text-amber-600" />
          <p>
            <strong>Opportunity Gap:</strong> gap = predicted − actual
            indicates borrower penetration below what similar economic, digital,
            and climate indicators predict — it can reflect regulatory barriers
            or non-bank/mobile-money substitution (e.g., Kenya), not guaranteed
            unmet demand.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Info className="w-3 h-3 mt-0.5 shrink-0 text-amber-600" />
          <p>
            <strong>What-If Sliders:</strong> Reflect model-learned statistical
            associations, not causal treatment effects.
          </p>
        </div>
      </div>
    </div>
  );
}
