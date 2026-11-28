"use client";

import type { CountryRecord } from "@/lib/types";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface CountryChartsProps {
  country: CountryRecord;
}

export default function CountryCharts({ country }: CountryChartsProps) {
  const borrowerData = country.borrower
    ? [
        {
          label: "Actual",
          value: country.borrower.actual,
          fill: "#3b82f6",
        },
        {
          label: "Predicted",
          value: country.borrower.predicted,
          fill: "#10b981",
        },
      ]
    : [];

  const gapValue = country.borrower?.gap ?? 0;
  const gapColor = gapValue > 0 ? "#f59e0b" : "#6366f1";
  const gapLabel = gapValue > 0 ? "Under-penetrated" : "Over-penetrated";

  return (
    <div className="space-y-6">
      {/* Actual vs Predicted */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          Borrower Penetration: Actual vs. Model-Predicted
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          Borrowers per 1,000 adults (mean over {country.borrower?.nYears ?? "N/A"}{" "}
          years of data)
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={borrowerData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 13 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                label={{
                  value: "per 1,000 adults",
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: 11, fill: "#9ca3af" },
                }}
              />
              <Tooltip
                formatter={(val) => [Number(val).toFixed(1), "Borrowers"]}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {borrowerData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gap indicator */}
      <div
        className="rounded-xl border p-4 flex items-center justify-between"
        style={{
          backgroundColor: gapValue > 0 ? "#fffbeb" : "#eef2ff",
          borderColor: gapValue > 0 ? "#fde68a" : "#c7d2fe",
        }}
      >
        <div>
          <p className="text-sm font-medium text-gray-900">Opportunity Gap</p>
          <p className="text-xs text-gray-600">{gapLabel}</p>
        </div>
        <div
          className="text-2xl font-bold"
          style={{ color: gapColor }}
        >
          {gapValue > 0 ? "+" : ""}
          {gapValue.toFixed(1)}
        </div>
      </div>
    </div>
  );
}
