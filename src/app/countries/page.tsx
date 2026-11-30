import CountriesList from "@/components/CountriesList";
import countriesData from "@/data/countries.json";
import goalSpecData from "@/data/goal_spec.json";
import type { CountryRecord, GoalSpec } from "@/lib/types";

export default function CountriesPage() {
  return <CountriesList countries={countriesData as CountryRecord[]} goalSpec={goalSpecData as GoalSpec} />;
}
