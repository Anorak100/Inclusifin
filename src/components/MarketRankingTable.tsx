"use client";

import { useState, useMemo } from "react";
import type { ScoredMarket } from "@/lib/types";
import { ArrowUpDown, ChevronRight } from "lucide-react";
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

  const SortHeader = ({ label, field, align = "left" }: { label: string; field: SortKey; align?: "left" | "right" }) => (
    <button
      onClick={() => toggleSort(field)}
      className={`flex items-center gap-1 text-xs font-bold text-gray-500 uppercase tracking-wider hover:text-ink transition-colors ${
        align === "right" ? "ml-auto" : ""
      }`}
    >
      {label}
      <ArrowUpDown className="w-3 h-3" />
    </button>
  );

  if (markets.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
        <p className="text-gray-500">
          No markets match your current filter settings. Try broadening your
          region or income group filters.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-lg border border-gray-200 overflow-hidden transition-opacity ${
        loading ? "opacity-60" : ""
      }`}
      aria-busy={loading}
    >
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-lg font-bold text-ink">
          Market Opportunity Ranking
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {markets.length} markets ranked by Sustainable Inclusion Score
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-left">
                <SortHeader label="#" field="rank" />
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                Country
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                Region
              </th>
              <th className="px-4 py-3 text-right">
                <SortHeader label="Total Score" field="totalScore" align="right" />
              </th>
              <th className="px-4 py-3 text-right">
                <SortHeader label="Gap Score" field="gapScore" align="right" />
              </th>
              <th className="px-4 py-3 text-right">
                <SortHeader label="Green Score" field="greenScore" align="right" />
              </th>
              <th className="px-4 py-3 text-right">
                <SortHeader label="Borrower Gap" field="borrowerGap" align="right" />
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
                <td
                  className={`pl-3 pr-4 py-3 text-sm font-bold text-ink tabular-nums border-l-4 ${
                    m.rank === 1 ? "border-accent" : "border-transparent"
                  }`}
                >
                  {m.rank}
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm text-ink">
                    {m.country}
                  </div>
                  <div className="text-xs text-gray-500">{m.iso3} · {m.incomeGroup}</div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {m.subRegion ?? m.region}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-brand h-2 rounded-full"
                        style={{ width: `${m.totalScore}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-ink tabular-nums">
                      {m.totalScore.toFixed(1)}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700 text-right tabular-nums">
                  {m.gapScore.toFixed(1)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700 text-right tabular-nums">
                  {m.greenScore.toFixed(1)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700 text-right tabular-nums">
                  {m.borrowerGap > 0 ? "+" : ""}
                  {m.borrowerGap.toFixed(1)}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/country/${m.iso3}`}
                    aria-label={`View ${m.country} details`}
                    className="text-brand hover:text-brand-strong transition-colors"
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
