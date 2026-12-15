import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createStaticClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import { fmt } from "@/lib/seo";
import { ANON_THRESHOLD } from "@/lib/salary-helpers";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Salary by Role in Pakistan",
  description: `Browse verified salary ranges by job role in Pakistan on ${SITE_NAME}. See what Software Engineers, Product Managers, and more earn at top companies.`,
  alternates: { canonical: `${SITE_URL}/roles` },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "Salary by Role in Pakistan",
    description: `Verified salary data by role across Pakistani companies on ${SITE_NAME}.`,
    url: `${SITE_URL}/roles`,
  },
};

export default async function RolesPage() {
  const supabase = createStaticClient();

  const { data: submissions } = await supabase
    .from("salary_submissions")
    .select("role_id, salary_amount, currency")
    .eq("status", "approved")
    .not("role_id", "is", null);

  const countMap = new Map<string, number>();
  const rangeMap = new Map<string, { min: number; max: number }>();

  for (const s of submissions ?? []) {
    if (!s.role_id) continue;
    countMap.set(s.role_id, (countMap.get(s.role_id) ?? 0) + 1);
    const currency = s.currency ?? "PKR";
    const key = `${s.role_id}:${currency}`;
    const existing = rangeMap.get(key);
    if (!existing) {
      rangeMap.set(key, { min: s.salary_amount, max: s.salary_amount });
    } else {
      existing.min = Math.min(existing.min, s.salary_amount);
      existing.max = Math.max(existing.max, s.salary_amount);
    }
  }

  const { data: roles } = await supabase
    .from("roles")
    .select("id, canonical_name, slug")
    .order("canonical_name");

  const withSubs = (roles ?? []).filter((r) => countMap.has(r.id));
  const noSubs = (roles ?? []).filter((r) => !countMap.has(r.id));
  const sortedWithSubs = withSubs.sort((a, b) => (countMap.get(b.id) ?? 0) - (countMap.get(a.id) ?? 0));
  const listed = [...sortedWithSubs, ...noSubs];

  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
      <SiteHeader />

      <section className="w-full pt-12 pb-8">
        <div className="mx-auto max-w-5xl px-6">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900">
            Salary by Role in Pakistan
          </h1>
          <p className="text-neutral-400 mt-2">
            {sortedWithSubs.length} {sortedWithSubs.length === 1 ? "role" : "roles"} with verified salary data
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 pb-16 flex-1">
        <div className="space-y-2">
          {listed.map((r) => {
            const count = countMap.get(r.id) ?? 0;
            const currencies = ["PKR", "USD"].filter((cur) => rangeMap.has(`${r.id}:${cur}`));

            return (
              <Link
                key={r.id}
                href={`/roles/${r.slug}`}
                className="group flex items-center gap-4 px-5 py-4 rounded-xl border border-neutral-200 bg-[#fcfcfa]/30 hover:border-neutral-300 hover:bg-neutral-50 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 group-hover:text-neutral-700 truncate">
                    {r.canonical_name}
                  </p>
                  {count > 0 ? (
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {count} verified {count === 1 ? "salary" : "salaries"}
                    </p>
                  ) : (
                    <p className="text-xs text-neutral-300 mt-0.5">no submissions yet</p>
                  )}
                </div>
                {count > 0 && count < ANON_THRESHOLD && (
                  <span className="text-sm font-medium text-neutral-400 bg-neutral-100 px-3 py-1 rounded-full whitespace-nowrap flex-shrink-0">
                    range hidden for anonymity
                  </span>
                )}
                {count >= ANON_THRESHOLD && currencies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 flex-shrink-0">
                    {currencies.map((cur) => {
                      const range = rangeMap.get(`${r.id}:${cur}`)!;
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
