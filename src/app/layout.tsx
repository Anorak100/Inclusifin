import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Inter } from "next/font/google";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "InclusiFin | Inclusive Financial Solutions",
  description:
    "B2B market-screening and benchmark intelligence for financial expansion and sustainability. Compare borrower access with peer economies and climate context.",
  openGraph: {
    title: "InclusiFin | Inclusive Financial Solutions",
    description:
      "Smart market screening for inclusive, climate-aware lending.",
    type: "website",
  },
};

const FOOTER_PRODUCT = [
  { href: "/shortlist", label: "Shortlist" },
  { href: "/countries", label: "Countries" },
  { href: "/compare", label: "Compare" },
  { href: "/what-if", label: "What-if Simulator" },
];

const FOOTER_RESOURCES = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/methodology", label: "Methodology" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col text-brand-plum">
        <SiteNav />
        <main className="flex-1">{children}</main>

        <footer className="mt-auto bg-brand-plum text-white">
          {/* 3-color brand signature bar */}
          <div className="grid h-1.5 w-full grid-cols-3" aria-hidden="true">
            <div className="bg-brand-violet" />
            <div className="bg-brand-gold" />
            <div className="bg-brand-coral" />
          </div>

          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.8fr_1.1fr]">
              {/* Brand */}
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="36"
                    height="28"
                    viewBox="0 0 96 74"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="34" cy="37" r="30" fill="#5B2EE0" />
                    <circle cx="62" cy="37" r="30" fill="#FF6F59" />
                    <path
                      d="M48 10.5A30 30 0 0 1 48 63.5 30 30 0 0 1 48 10.5Z"
                      fill="#FFD166"
                    />
                  </svg>
                  <span className="text-xl font-bold tracking-tight text-white">
                    inclusi<span className="text-brand-gold">Fin</span>
                  </span>
                </Link>
                <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
                  Market intelligence for inclusive, climate-aware financial
                  expansion. A transparent first screen, not a forecast.
                </p>
              </div>

              {/* Product */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                  Platform
                </p>
                <ul className="mt-4 space-y-2.5">
                  {FOOTER_PRODUCT.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-sm text-white/75 transition hover:text-brand-gold"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Resources */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-coral">
                  Methodology
                </p>
                <ul className="mt-4 space-y-2.5">
                  {FOOTER_RESOURCES.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-sm text-white/75 transition hover:text-brand-gold"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Data sources */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">
                  Data Sources
                </p>
                <p className="mt-4 text-sm leading-6 text-white/70">
                  IMF Financial Access Survey, IMF World Economic Outlook, IMF
                  climate datasets, and World Bank indicators.
                </p>
              </div>
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 sm:flex-row sm:items-center">
              <p className="text-xs text-white/60">
                Country-level benchmarks for research prioritisation. Not
                investment advice or lending decisions.
              </p>
              <p className="text-xs font-medium text-white/60">
                &copy; 2026 InclusiFin &mdash; Inclusive Financial Solutions
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
