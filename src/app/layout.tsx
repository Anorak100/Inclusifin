import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";

export const metadata: Metadata = {
  title: "InclusiFin — Financial inclusion market screening",
  description:
    "Screen financial inclusion markets with transparent country-level benchmarks, evidence tiers, and climate context.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col text-brand-plum">
        <header className="sticky top-0 z-50 border-b border-brand-violet/10 bg-brand-lavender/95 backdrop-blur-xl">
          <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" aria-label="InclusiFin home" className="shrink-0">
              <Image
                src="/inclusifin-lockup.svg"
                alt="InclusiFin"
                width={404}
                height={74}
                unoptimized
                className="h-6 w-auto sm:h-10"
              />
            </Link>
            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-0"
            >
              <Link
                href="/"
                className="whitespace-nowrap rounded-full px-1.5 py-2 text-[10px] font-semibold text-brand-plum/75 transition hover:bg-white hover:text-brand-violet sm:px-4 sm:text-sm"
              >
                Shortlist
              </Link>
              <Link
                href="/methodology"
                className="whitespace-nowrap rounded-full px-1.5 py-2 text-[10px] font-semibold text-brand-plum/75 transition hover:bg-white hover:text-brand-violet sm:px-4 sm:text-sm"
              >
                How it works
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="relative mt-20 overflow-hidden bg-brand-plum text-white">
          <div
            aria-hidden="true"
            className="absolute -right-32 -top-40 h-96 w-96 rounded-full bg-brand-violet/35 blur-3xl"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
            <div className="grid gap-10 md:grid-cols-[1.2fr_0.7fr_1.35fr] md:gap-12">
              <div>
                <Link
                  href="/"
                  aria-label="InclusiFin home"
                  className="inline-flex rounded-xl bg-brand-lavender px-3 py-2"
                >
                  <Image
                    src="/inclusifin-lockup.svg"
                    alt="InclusiFin"
                    width={404}
                    height={74}
                    unoptimized
                    className="h-8 w-auto"
                  />
                </Link>
                <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
                  Country-level market screening for financial inclusion
                  research.
                </p>
              </div>

              <nav aria-label="Footer navigation">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">
                  Explore
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-white/75">
                  <li>
                    <Link
                      href="/"
                      className="transition-colors hover:text-white"
                    >
                      Market shortlist
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/methodology"
                      className="transition-colors hover:text-white"
                    >
                      Methodology & limits
                    </Link>
                  </li>
                </ul>
              </nav>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">
                  Important context
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">
                  Headroom is a peer benchmark, not evidence of future growth.
                  Borrowers per 1,000 adults are reported accounts, not unique
                  people. Use results as a first screen and validate with local
                  due diligence.
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
              <p>InclusiFin · Financial inclusion market screening</p>
              <p>Country-level research only · Not investment advice</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
