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
          fill: "var(--color-ink)",
        },
        {
          label: "Predicted",
          value: country.borrower.predicted,
          fill: "var(--color-brand)",
        },
      ]
    : [];

  const gapValue = country.borrower?.gap ?? 0;
  const gapColor = gapValue > 0 ? "var(--color-brand)" : "var(--color-gray-700)";
  const gapLabel = gapValue > 0 ? "Under-penetrated" : "Over-penetrated";

  return (
    <div className="space-y-6">
      {/* Actual vs Predicted */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-ink mb-1">
          Borrower Penetration: Actual vs. Model-Predicted
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          Borrowers per 1,000 adults (mean over {country.borrower?.nYears ?? "N/A"}{" "}
          years of data)
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={borrowerData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-gray-100)" />
              <XAxis dataKey="label" tick={{ fontSize: 13 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                label={{
                  value: "per 1,000 adults",
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: 11, fill: "var(--color-gray-500)" },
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
      <div className="rounded-lg border border-gray-200 bg-white p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-ink">Opportunity Gap</p>
          <p className="text-xs text-gray-600">{gapLabel}</p>
        </div>
        <div
          className="text-3xl font-bold tabular-nums"
          style={{ color: gapColor }}
        >
          {gapValue > 0 ? "+" : ""}
          {gapValue.toFixed(1)}
        </div>
      </div>
    </div>
  );
}
