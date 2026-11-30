import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-violet">Country data</p>
      <h1 className="mt-3 text-3xl font-bold text-brand-plum">No borrower data</h1>
      <p className="mt-2 text-sm leading-6 text-brand-plum/65">We do not have a country record for that page.</p>
      <Link href="/countries" className="mt-5 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-brand-violet underline underline-offset-4">Browse available countries</Link>
    </div>
  );
}
