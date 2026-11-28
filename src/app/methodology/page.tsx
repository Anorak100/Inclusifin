import modelMetaData from "@/data/model_meta.json";
import LimitsBanner from "@/components/LimitsBanner";
import { FlaskConical, BarChart3, Database } from "lucide-react";
import type { ModelMeta } from "@/lib/types";

export default function MethodologyPage() {
  const meta = modelMetaData as unknown as ModelMeta;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Methodology</h1>
      <p className="text-gray-600 mb-8 max-w-2xl">
        Transparent documentation of data sources, model validation metrics,
        scoring formulas, and known limitations.
      </p>

      {/* Model Validation */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <FlaskConical className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            Model Validation Metrics
          </h2>
        </div>

        {Object.entries(meta.targets).map(([target, info]) => (
          <div key={target} className="mb-6 last:mb-0">
            <h3 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">
              {target} {info.unit} {info.primary && "(Primary Target)"}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-left">
                    <th className="py-2 pr-4 font-medium text-gray-500">Model</th>
                    <th className="py-2 pr-4 font-medium text-gray-500">
                      R² (Country Holdout)
                    </th>
                    <th className="py-2 pr-4 font-medium text-gray-500">
                      MAE (Country)
                    </th>
                    <th className="py-2 pr-4 font-medium text-gray-500">
                      R² (Later Years)
                    </th>
                    <th className="py-2 font-medium text-gray-500">
                      MAE (Later Years)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {Object.entries(info.models).map(([modelName, m]) => (
                    <tr key={modelName}>
                      <td className="py-2 pr-4 font-medium text-gray-900">
                        {modelName}
                      </td>
                      <td className="py-2 pr-4 text-gray-700">
                        {m.r2_country_holdout.toFixed(3)}
                      </td>
                      <td className="py-2 pr-4 text-gray-700">
                        {m.mae_country_holdout.toFixed(1)}
                      </td>
                      <td className="py-2 pr-4 text-gray-700">
                        {m.r2_later_years.toFixed(3)}
                      </td>
                      <td className="py-2 text-gray-700">
                        {m.mae_later_years.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      {/* Scoring Formula */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-semibold text-gray-900">
            Sustainable Inclusion Score
          </h2>
        </div>
        <div className="space-y-4 text-sm text-gray-700">
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              1. Normalized Opportunity Gap Score (S_gap ∈ [0, 100])
            </h4>
            <p>
              Derived from borrower opportunity gap (predicted − actual),
              winsorized at the 5th and 95th percentiles across eligible
              countries and min-max scaled to [0, 100]. Higher score = larger
              positive gap between model-expected and observed borrower
              penetration.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              2. Sustainable & Climate Readiness Score (S_green ∈ [0, 100])
            </h4>
            <p>
              Weighted combination: ND-GAIN Climate Readiness (35%), Renewable
              Energy Share (30%), inverted INFORM Climate Risk (20%), inverted
              CO₂ per capita (15%). Missing fields trigger re-normalization with
              a reported data-completeness %.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              3. Composite Score (S_total ∈ [0, 100])
            </h4>
            <p className="font-mono text-xs bg-gray-50 p-3 rounded-lg">
              S_total = (w_gap × S_gap + w_climate × S_green) / (w_gap +
              w_climate)
            </p>
            <p className="mt-1">
              Default weights: access gap 50%, climate 50%. Adjust via the
              guided form or natural-language goal box.
            </p>
          </div>
        </div>
      </section>

      {/* Data sources */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Database className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-semibold text-gray-900">Data Sources</h2>
        </div>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>
            <strong>IMF Financial Access Survey (FAS):</strong> Depositors &
            borrowers per 1,000 adults, bank branches & ATMs per 100,000
            adults, loans & deposits as % of GDP, mobile money.
          </li>
          <li>
            <strong>IMF World Economic Outlook (WEO):</strong> GDP per capita,
            GDP growth, population, unemployment.
          </li>
          <li>
            <strong>IMF Climate-Driven INFORM Risk:</strong> Climate
            hazard/exposure, vulnerability, lack of coping capacity.
          </li>
          <li>
            <strong>IMF-Adapted ND-GAIN Index:</strong> Climate vulnerability
            and readiness scores.
          </li>
          <li>
            <strong>World Bank WDI:</strong> Mobile subscriptions, internet
            users %, urban population %, adult literacy %, CO₂ per capita,
            renewable energy share.
          </li>
        </ul>
      </section>

      <LimitsBanner />
    </div>
  );
}
