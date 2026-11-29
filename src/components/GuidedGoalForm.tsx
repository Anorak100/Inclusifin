"use client";

import type { GoalConfig, GoalPreset } from "@/lib/types";
import { validateGoalConfig, VALID_REGIONS, VALID_INCOME_GROUPS } from "@/lib/validation";
import { getPresetDefaults } from "@/lib/scoring";
import { SlidersHorizontal } from "lucide-react";

interface GuidedGoalFormProps {
  config: GoalConfig;
  onChange: (config: GoalConfig) => void;
}

const PRESET_LABELS: Record<GoalPreset, string> = {
  sme_lending: "SME Lending Expansion",
  digital_finance: "Digital Finance Penetration",
  green_lending: "Green / Sustainable Lending",
  market_entry: "General Market Entry",
  benchmarking: "Cross-Country Benchmarking",
};

export default function GuidedGoalForm({ config, onChange }: GuidedGoalFormProps) {
  const update = (partial: Partial<GoalConfig>) => {
    onChange(validateGoalConfig({ ...config, ...partial }));
  };

  const handlePresetChange = (preset: GoalPreset) => {
    const defaults = getPresetDefaults(preset);
    onChange(validateGoalConfig({ ...config, preset, ...defaults }));
  };

  const handleIncomeToggle = (group: string) => {
    const current = config.incomeGroups;
    const updated = current.includes(group)
      ? current.filter((g) => g !== group)
      : [...current, group];
    if (updated.length > 0) {
      update({ incomeGroups: updated });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
        <h2 className="text-lg font-semibold text-gray-900">
          Guided Goal Settings
        </h2>
      </div>

      {/* Preset selector */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Goal Preset
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {(Object.keys(PRESET_LABELS) as GoalPreset[]).map((preset) => (
            <button
              key={preset}
              onClick={() => handlePresetChange(preset)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                config.preset === preset
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {PRESET_LABELS[preset]}
            </button>
          ))}
        </div>
      </div>

      {/* Region selector */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Region
        </label>
        <select
          value={config.region}
          onChange={(e) => update({ region: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        >
          {VALID_REGIONS.map((r) => (
            <option key={r} value={r}>
              {r === "ALL" ? "All Regions" : r}
            </option>
          ))}
        </select>
      </div>

      {/* Income groups */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Income Groups
        </label>
        <div className="flex flex-wrap gap-2">
          {VALID_INCOME_GROUPS.map((group) => (
            <button
              key={group}
              onClick={() => handleIncomeToggle(group)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                config.incomeGroups.includes(group)
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                  : "bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100"
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {/* Weights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Access Gap Weight:{" "}
            <span className="text-emerald-600">
              {(config.accessGapWeight * 100).toFixed(0)}%
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={config.accessGapWeight * 100}
            onChange={(e) =>
              update({ accessGapWeight: parseInt(e.target.value) / 100 })
            }
            className="w-full accent-emerald-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Climate Weight:{" "}
            <span className="text-emerald-600">
              {(config.climateWeight * 100).toFixed(0)}%
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={config.climateWeight * 100}
            onChange={(e) =>
              update({ climateWeight: parseInt(e.target.value) / 100 })
            }
            className="w-full accent-emerald-600"
          />
        </div>
      </div>

      {/* Min data years */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Minimum Data Years:{" "}
          <span className="text-emerald-600">{config.minDataYears}</span>
        </label>
        <input
          type="range"
          min={1}
          max={6}
          value={config.minDataYears}
          onChange={(e) =>
            update({ minDataYears: parseInt(e.target.value) })
          }
          className="w-full accent-emerald-600"
        />
      </div>
    </div>
  );
}
