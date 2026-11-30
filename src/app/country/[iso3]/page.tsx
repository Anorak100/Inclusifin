import { redirect } from "next/navigation";
import countriesData from "@/data/countries.json";
import type { CountryRecord } from "@/lib/types";

const countries = countriesData as CountryRecord[];

interface LegacyCountryPageProps {
  params: Promise<{ iso3: string }>;
}

export function generateStaticParams() {
  return countries.map((country) => ({ iso3: country.iso3 }));
}

export default async function LegacyCountryPage({ params }: LegacyCountryPageProps) {
  const { iso3 } = await params;
  redirect(`/countries/${iso3}`);
}
