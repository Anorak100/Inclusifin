"use client";

import { useState, useMemo } from "react";
import type { ScoredMarket } from "@/lib/types";
import { ArrowUpDown, TrendingUp, Leaf, ChevronRight } from "lucide-react";
import Link from "next/link";

interface MarketRankingTableProps {
  markets: ScoredMarket[];
  loading?: boolean;
}

type SortKey = "rank" | "totalScore" | "gapScore" | "greenScore" | "borrowerGap";
type SortDir = "asc" | "desc";

export default function MarketRankingTable({ markets, loading = false }: MarketRankingTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const sorted = useMemo(() => {
    return [...markets].sort((a, b) => {
      const mult = sortDir === "asc" ? 1 : -1;
      return (a[sortKey] - b[sortKey]) * mult;
    });
  }, [markets, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "rank" ? "asc" : "desc");
    }
  };

  const SortHeader = ({ label, field }: { label: string; field: SortKey }) => (
    <button
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
    >
      {label}
      <ArrowUpDown className="w-3 h-3" />
    </button>
  );

  if (markets.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-gray-500">
          No markets match your current filter settings. Try broadening your
          region or income group filters.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-opacity ${
        loading ? "opacity-60" : ""
      }`}
      aria-busy={loading}
    >
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900">
          Market Opportunity Ranking
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {markets.length} markets ranked by Sustainable Inclusion Score
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-3 text-left">
                <SortHeader label="#" field="rank" />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Country
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Region
              </th>
              <th className="px-4 py-3 text-left">
                <SortHeader label="Total Score" field="totalScore" />
              </th>
              <th className="px-4 py-3 text-left">
                <SortHeader label="Gap Score" field="gapScore" />
              </th>
              <th className="px-4 py-3 text-left">
                <SortHeader label="Green Score" field="greenScore" />
              </th>
              <th className="px-4 py-3 text-left">
                <SortHeader label="Borrower Gap" field="borrowerGap" />
              </th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((m) => (
              <tr
                key={m.iso3}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {m.rank}
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm font-medium text-gray-900">
                    {m.country}
                  </div>
                  <div className="text-xs text-gray-500">{m.iso3} · {m.incomeGroup}</div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {m.subRegion ?? m.region}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${m.totalScore}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {m.totalScore.toFixed(1)}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-sm text-orange-700">
                    <TrendingUp className="w-3 h-3" />
                    {m.gapScore.toFixed(1)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-sm text-green-700">
                    <Leaf className="w-3 h-3" />
                    {m.greenScore.toFixed(1)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {m.borrowerGap > 0 ? "+" : ""}
                  {m.borrowerGap.toFixed(1)}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/country/${m.iso3}`}
                    aria-label={`View ${m.country} details`}
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
