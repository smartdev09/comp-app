import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { createStaticClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import { fmt } from "@/lib/seo";
import { ANON_THRESHOLD } from "@/lib/salary-helpers";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Company Salaries in Pakistan",
  description: `Browse verified salary data from ${SITE_NAME} across top companies in Pakistan. See salary ranges, submission counts, and role breakdowns.`,
  alternates: { canonical: `${SITE_URL}/companies` },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "Company Salaries in Pakistan",
    description: `Verified salary data across top Pakistani companies on ${SITE_NAME}.`,
    url: `${SITE_URL}/companies`,
  },
};

function getInitials(name: string) {
  return name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export default async function CompaniesPage() {
  const supabase = createStaticClient();

  const { data: submissions } = await supabase
    .from("salary_submissions")
    .select("company_id, salary_amount, currency")
    .eq("status", "approved")
    .not("company_id", "is", null);

  // Track counts and per-currency ranges
  const countMap = new Map<string, number>();
  // key: `${company_id}:${currency}` → { min, max }
  const rangeMap = new Map<string, { min: number; max: number }>();

  for (const s of submissions ?? []) {
    if (!s.company_id) continue;
    countMap.set(s.company_id, (countMap.get(s.company_id) ?? 0) + 1);
    const currency = s.currency ?? "PKR";
    const key = `${s.company_id}:${currency}`;
    const existing = rangeMap.get(key);
    if (!existing) {
      rangeMap.set(key, { min: s.salary_amount, max: s.salary_amount });
    } else {
      existing.min = Math.min(existing.min, s.salary_amount);
      existing.max = Math.max(existing.max, s.salary_amount);
    }
  }

  const sortedIds = [...countMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  const { data: companies } = sortedIds.length
    ? await supabase
        .from("companies")
        .select("id, canonical_name, slug, logo_r2_key")
        .in("id", sortedIds)
    : { data: [] };

  const sorted = sortedIds
    .map((id) => companies?.find((c) => c.id === id))
    .filter(Boolean) as { id: string; canonical_name: string; slug: string; logo_r2_key: string | null }[];

  const { data: allCompanies } = await supabase
    .from("companies")
    .select("id, canonical_name, slug, logo_r2_key")
    .order("canonical_name");

  const withSubs = new Set(sortedIds);
  const noSubCompanies = (allCompanies ?? []).filter((c) => !withSubs.has(c.id));

  const listed = [...sorted, ...noSubCompanies];

  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
      <SiteHeader />

      <section className="w-full pt-12 pb-8">
        <div className="mx-auto max-w-5xl px-6">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900">
            Company Salaries in Pakistan
          </h1>
          <p className="text-neutral-400 mt-2">
            {sortedIds.length} {sortedIds.length === 1 ? "company" : "companies"} with verified salary data
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 pb-16 flex-1">
        <div className="space-y-2">
          {listed.map((c) => {
            const count = countMap.get(c.id) ?? 0;
            const currencies = ["PKR", "USD"].filter((cur) => rangeMap.has(`${c.id}:${cur}`));
            const logoUrl = c.logo_r2_key
              ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${c.logo_r2_key}`
              : null;

            return (
              <Link
                key={c.id}
                href={`/companies/${c.slug}`}
                className="group flex items-center gap-4 px-5 py-4 rounded-xl border border-neutral-200 bg-[#fcfcfa]/30 hover:border-neutral-300 hover:bg-[#f5f4ed]/70 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center text-xs font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
                  {logoUrl ? (
                    <Image src={logoUrl} alt={c.canonical_name} width={40} height={40} className="w-full h-full object-contain p-1" />
                  ) : (
                    getInitials(c.canonical_name)
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 group-hover:text-neutral-700 truncate">
                    {c.canonical_name}
                  </p>
                  {count > 0 ? (
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {count} verified {count === 1 ? "salary" : "salaries"}
                    </p>
                  ) : (
                    <p className="text-xs text-neutral-300 mt-0.5">no submissions yet</p>
                  )}
                  {count > 0 && count < ANON_THRESHOLD && (
                    <div className="mt-1.5 sm:hidden">
                      <span className="text-xs font-medium text-neutral-400 bg-neutral-100 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                        range hidden for anonymity
                      </span>
                    </div>
                  )}
                  {count >= ANON_THRESHOLD && currencies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1.5 sm:hidden">
                      {currencies.map((cur) => {
                        const range = rangeMap.get(`${c.id}:${cur}`)!;
                        return (
                          <span key={cur} className="text-xs font-semibold text-neutral-900 bg-[#E4FF70] px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap">
                            {fmt(range.min, cur)} – {fmt(range.max, cur)}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
                {count > 0 && count < ANON_THRESHOLD && (
                  <div className="hidden sm:flex flex-shrink-0">
                    <span className="text-sm font-medium text-neutral-400 bg-neutral-100 px-3 py-1 rounded-full whitespace-nowrap">
                      range hidden for anonymity
                    </span>
                  </div>
                )}
                {count >= ANON_THRESHOLD && currencies.length > 0 && (
                  <div className="hidden sm:flex flex-wrap gap-1.5 flex-shrink-0">
                    {currencies.map((cur) => {
                      const range = rangeMap.get(`${c.id}:${cur}`)!;
                      return (
                        <span key={cur} className="text-sm font-semibold text-neutral-900 bg-[#E4FF70] px-3 py-1 rounded-full tabular-nums whitespace-nowrap">
                          {fmt(range.min, cur)} – {fmt(range.max, cur)}
                        </span>
                      );
                    })}
                  </div>
                )}
                <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-600 transition-colors flex-shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
