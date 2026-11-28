"use client";

import { TrendingUp, MapPin } from "lucide-react";

interface NigeriaCaseStudyCardProps {
  onActivate: () => void;
}

export default function NigeriaCaseStudyCard({
  onActivate,
}: NigeriaCaseStudyCardProps) {
  return (
    <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl border border-emerald-200 p-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
              Featured Case Study
            </span>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            Nigeria & West Africa SME Lending Expansion
          </h3>
          <p className="text-sm text-gray-600 max-w-xl">
            Nigeria shows a borrower opportunity gap of{" "}
            <span className="font-semibold text-emerald-700">+62.4</span>{" "}
            per 1,000 adults — the model predicts 94 borrowers based on
            economic and digital indicators, but only 31 are observed.
            Explore how West African markets rank for SME and green lending expansion.
          </p>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <TrendingUp className="w-8 h-8 text-emerald-500" />
        </div>
      </div>
      <button
        onClick={onActivate}
        className="mt-4 px-5 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
      >
        Load West Africa SME Preset
      </button>
    </div>
  );
}
