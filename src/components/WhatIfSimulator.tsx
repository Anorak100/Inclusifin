"use client";

import { useState } from "react";
import type { CountryRecord, SimulationInput, SimulationResult } from "@/lib/types";
import { simulate, defaultSimulationInput, SIMULATOR_BOUNDS } from "@/lib/simulator";
import { Sliders, AlertCircle } from "lucide-react";

interface WhatIfSimulatorProps {
  country: CountryRecord;
  coefficients?: Record<string, number>;
}

export default function WhatIfSimulator({
  country,
  coefficients,
}: WhatIfSimulatorProps) {
  const [input, setInput] = useState<SimulationInput>(defaultSimulationInput());
  const result: SimulationResult = simulate(country, input, coefficients);

  const updateInput = (key: keyof SimulationInput, value: number) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const sliders: {
    key: keyof SimulationInput;
    label: string;
    bounds: (typeof SIMULATOR_BOUNDS)[keyof typeof SIMULATOR_BOUNDS];
  }[] = [
    { key: "mobileSubscriptionsDelta", label: "Mobile Subscriptions", bounds: SIMULATOR_BOUNDS.mobileSubscriptionsDelta },
    { key: "internetUsersDelta", label: "Internet Users", bounds: SIMULATOR_BOUNDS.internetUsersDelta },
    { key: "domesticCreditDelta", label: "Domestic Credit / GDP", bounds: SIMULATOR_BOUNDS.domesticCreditDelta },
    { key: "renewableEnergyDelta", label: "Renewable Energy Share", bounds: SIMULATOR_BOUNDS.renewableEnergyDelta },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-1">
        <Sliders className="w-5 h-5 text-purple-600" />
        <h3 className="text-base font-semibold text-gray-900">
          What-If Scenario Explorer
        </h3>
      </div>

      <div className="flex items-start gap-2 mb-5 p-2 bg-purple-50 rounded-lg border border-purple-100">
        <AlertCircle className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
        <p className="text-xs text-purple-700">
          Associational sensitivity explorer — reflects model-learned statistical
          associations, not causal treatment effects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {sliders.map(({ key, label, bounds }) => (
          <div key={key}>
            <label className="flex justify-between text-sm text-gray-700 mb-1">
              <span>{label}</span>
              <span className="font-medium text-purple-700">
                +{input[key]} {bounds.unit}
              </span>
            </label>
            <input
              type="range"
              min={bounds.min}
              max={bounds.max}
              step={bounds.step}
              value={input[key]}
              onChange={(e) => updateInput(key, parseFloat(e.target.value))}
              className="w-full accent-purple-600"
            />
          </div>
        ))}
      </div>

      {/* Results */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="grid grid-cols-3 gap-4 text-center mb-4">
          <div>
            <p className="text-xs text-gray-500">Baseline Predicted</p>
            <p className="text-lg font-bold text-gray-900">
              {result.baselinePredicted.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Adjusted Predicted</p>
            <p className="text-lg font-bold text-purple-700">
              {result.adjustedPredicted.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Change</p>
            <p
              className={`text-lg font-bold ${
                result.delta >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {result.delta >= 0 ? "+" : ""}
              {result.delta.toFixed(1)}
            </p>
          </div>
        </div>

        <p className="text-xs text-gray-500 mb-2">Contribution Breakdown</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Mobile", value: result.contributions.mobile },
            { label: "Internet", value: result.contributions.internet },
            { label: "Credit", value: result.contributions.credit },
            { label: "Renewable", value: result.contributions.renewable },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex justify-between text-xs bg-white rounded px-3 py-1.5 border border-gray-200"
            >
              <span className="text-gray-600">{label}</span>
              <span
                className={`font-medium ${
                  value >= 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {value >= 0 ? "+" : ""}
                {value.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
