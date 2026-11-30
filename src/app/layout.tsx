import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col text-brand-plum">
        <SiteNav />
        <main className="flex-1">{children}</main>
        <footer className="mt-16 bg-brand-plum text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm sm:px-6 sm:py-10 lg:px-8">
            <p className="font-semibold text-white">
              Data sources: IMF Financial Access Survey, IMF World Economic
              Outlook, IMF climate datasets, and World Bank indicators.
            </p>
            <p className="text-white/75">
              A first screen for choosing markets, not a forecast.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
