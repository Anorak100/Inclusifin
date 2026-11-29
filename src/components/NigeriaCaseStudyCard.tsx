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
            Nigeria benchmark and West Africa shortlist
          </h3>
          <p className="text-sm text-gray-600 max-w-xl">
            Compare observed borrower levels with the typical peer range and
            use the evidence tier to guide local research. These country-level
            benchmarks do not show unmet demand or prove that lending will grow.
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
        Explore West Africa shortlist
      </button>
    </div>
  );
}
