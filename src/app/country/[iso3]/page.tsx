import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { CountryRecord } from "@/lib/types";
import countriesData from "@/data/countries.json";
import modelMetaData from "@/data/model_meta.json";
import CountryCharts from "@/components/CountryCharts";
import DriverBreakdown from "@/components/DriverBreakdown";
import WhatIfSimulator from "@/components/WhatIfSimulator";
import LimitsBanner from "@/components/LimitsBanner";
import { ArrowLeft } from "lucide-react";

const countries = countriesData as CountryRecord[];

export function generateStaticParams() {
  return countries.map((c) => ({ iso3: c.iso3 }));
}

interface CountryPageProps {
  params: Promise<{ iso3: string }>;
}

export async function generateMetadata({
  params,
}: CountryPageProps): Promise<Metadata> {
  const { iso3 } = await params;
  const country = countries.find(
    (c) => c.iso3.toLowerCase() === iso3.toLowerCase()
  );
  if (!country) return {};
  const title = `${country.country} — InclusiFin`;
  const description = `Financial inclusion opportunity gap, climate readiness and what-if simulation for ${country.country}.`;
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
  };
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { iso3 } = await params;
  const country = countries.find(
    (c) => c.iso3.toLowerCase() === iso3.toLowerCase()
  );

  if (!country) {
    notFound();
  }

  const peers = countries.filter(
    (c) =>
      c.iso3 !== country.iso3 &&
      c.region === country.region &&
      c.incomeGroup === country.incomeGroup &&
      c.borrower
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-brand hover:text-brand-strong mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Market Scorecard
      </Link>

      {/* Country header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-ink mb-2">
              {country.country}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
              <span className="inline-flex items-center gap-1">
                {country.subRegion ?? country.region}
              </span>
              <span className="inline-flex items-center gap-1">
                {country.incomeGroup}
              </span>
              <span className="inline-flex items-center gap-1">
                {country.iso3}
              </span>
            </div>
          </div>
          {country.borrower && (
            <div className="text-right">
              <p className="text-xs text-gray-500">Opportunity Gap</p>
              <p
                className={`text-3xl font-bold tabular-nums ${
                  country.borrower.gap > 0
                    ? "text-brand"
                    : "text-gray-700"
                }`}
              >
                {country.borrower.gap > 0 ? "+" : ""}
                {country.borrower.gap.toFixed(1)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="mb-6">
        <CountryCharts country={country} />
      </div>

      {/* Driver breakdown */}
      <div className="mb-6">
        <DriverBreakdown
          featureImportances={
            modelMetaData.featureImportances as Record<string, number>
          }
        />
      </div>

      {/* What-If Simulator */}
      <div className="mb-6">
        <WhatIfSimulator
          country={country}
          coefficients={
            modelMetaData.simulatorCoefficients as Record<string, number>
          }
        />
      </div>

      {/* Peer comparison */}
      {peers.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-bold text-ink mb-3">
            Regional Peers ({country.region} · {country.incomeGroup})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left">
                  <th className="py-2 pr-4 text-xs text-gray-500 uppercase">
                    Country
                  </th>
                  <th className="py-2 pr-4 text-xs text-gray-500 uppercase">
                    Actual
                  </th>
                  <th className="py-2 pr-4 text-xs text-gray-500 uppercase">
                    Predicted
                  </th>
                  <th className="py-2 text-xs text-gray-500 uppercase">
                    Gap
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {peers.slice(0, 10).map((p) => (
                  <tr key={p.iso3}>
                    <td className="py-2 pr-4">
                      <Link
                        href={`/country/${p.iso3}`}
                        className="text-brand hover:underline"
                      >
                        {p.country}
                      </Link>
                    </td>
                    <td className="py-2 pr-4 text-gray-600">
                      {p.borrower?.actual.toFixed(1) ?? "—"}
                    </td>
                    <td className="py-2 pr-4 text-gray-600">
                      {p.borrower?.predicted.toFixed(1) ?? "—"}
                    </td>
                    <td className="py-2">
                      <span
                        className={
                          (p.borrower?.gap ?? 0) > 0
                            ? "text-brand"
                            : "text-gray-700"
                        }
                      >
                        {(p.borrower?.gap ?? 0) > 0 ? "+" : ""}
                        {p.borrower?.gap.toFixed(1) ?? "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Limits */}
      <LimitsBanner />
    </div>
  );
}
