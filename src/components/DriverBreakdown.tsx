"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { ModelMeta } from "@/lib/types";

interface DriverBreakdownProps {
  featureImportances: ModelMeta["featureImportances"];
}

const FEATURE_LABELS: Record<string, string> = {
  gdp_per_capita_usd: "GDP per Capita",
  mobile_subscriptions_per_100: "Mobile Subscriptions",
  internet_users_pct: "Internet Users %",
  domestic_credit_gdp_pct: "Domestic Credit / GDP",
  urban_population_pct: "Urban Population %",
  nd_gain_readiness: "ND-GAIN Readiness",
  renewable_energy_share: "Renewable Energy Share",
  inform_climate_risk: "INFORM Climate Risk",
  co2_per_capita: "CO₂ per Capita",
  adult_literacy_pct: "Adult Literacy %",
  unemployment_rate: "Unemployment Rate",
};

export default function DriverBreakdown({
  featureImportances,
}: DriverBreakdownProps) {
  const data = Object.entries(featureImportances)
    .map(([key, value]) => ({
      feature: FEATURE_LABELS[key] ?? key,
      importance: Math.round(value * 100),
    }))
    .sort((a, b) => b.importance - a.importance);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-ink mb-1">
        Model Feature Importance
      </h3>
      <p className="text-xs text-gray-500 mb-4">
        Gradient Boosting feature importance (% contribution to prediction)
      </p>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 120 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-gray-100)" />
            <XAxis
              type="number"
              tick={{ fontSize: 12 }}
              label={{
                value: "Importance %",
                position: "bottom",
                style: { fontSize: 11, fill: "var(--color-gray-500)" },
              }}
            />
            <YAxis
              dataKey="feature"
              type="category"
              tick={{ fontSize: 11 }}
              width={110}
            />
            <Tooltip
              formatter={(val) => [`${val}%`, "Importance"]}
            />
            <Bar
              dataKey="importance"
              fill="var(--color-brand)"
              radius={[0, 4, 4, 0]}
              barSize={18}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
