import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "InclusiFin — Market Screening for Financial Inclusion",
  description:
    "AI-powered market-screening and expansion decision-support tool for banks, fintech lenders, and impact investors. Identifies underserved markets for financial inclusion and sustainable finance expansion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased min-h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">IF</span>
                </div>
                <span className="text-xl font-bold text-gray-900">
                  Inclusi<span className="text-emerald-600">Fin</span>
                </span>
              </Link>
              <nav className="flex items-center gap-6">
                <Link
                  href="/"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Market Scorecard
                </Link>
                <Link
                  href="/methodology"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Methodology
                </Link>
              </nav>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1">{children}</main>

        {/* Epistemic disclaimer footer */}
        <footer className="bg-gray-900 text-gray-400 py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs mb-1">
                <strong className="text-gray-300">InclusiFin</strong> —
                10Alytics Global Hackathon 2026 · Finance Track
              </p>
              <p className="text-xs max-w-2xl mx-auto">
                This tool screens country-level market opportunities using
                statistical models on IMF FAS, WEO, and World Bank WDI data.
                Opportunity gaps are associational benchmarks, not causal
                forecasts. Accounts per 1,000 adults ≠ unique individuals.
                Always conduct local due diligence before market-entry decisions.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
