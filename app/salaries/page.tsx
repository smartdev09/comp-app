import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { checkUserAccess } from "@/lib/gate";
import { createClient } from "@/lib/supabase/server";
import { processRawRow } from "@/lib/salary-helpers";
import { getAnonymityMaps } from "@/lib/anonymity";
import { LeaderboardFilters } from "@/components/leaderboard-filters";
import { CloseTabButton } from "@/components/close-tab-button";
import { SalaryCard } from "@/components/salary-card";
import { SITE_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Salaries | ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default async function SalariesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const hasAccess = await checkUserAccess();
  if (!hasAccess) redirect("/");

  const { q = "" } = await searchParams;

  const supabase = await createClient();
  let query = supabase
    .from("salary_submissions")
    .select(
      "id, company_id, role_id, company_raw, title, level, city, work_type, submission_type, salary_amount, currency, years_experience, offer_date, created_at, companies(canonical_name, logo_r2_key)",
      { count: "exact" },
    )
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(100);

  if (q) {
    query = query.or(`company_raw.ilike.%${q}%,title.ilike.%${q}%,city.ilike.%${q}%`);
  }

  const [{ data: submissions, count }, anonMaps] = await Promise.all([
    query,
    getAnonymityMaps(),
  ]);
  const rows = (submissions ?? []).map((row) =>
    processRawRow(row, process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "", anonMaps),
  );

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">

      {/* Sticky top bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-neutral-100 px-4 h-14 flex items-center gap-3">
        <CloseTabButton />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-neutral-900 leading-none">salaries</p>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            {count ? `${count} verified entries` : "loading…"}
          </p>
        </div>
      </div>

      {/* Sticky search bar */}
      <div className="sticky top-14 z-10 bg-white border-b border-neutral-100 px-4 py-3">
        <Suspense fallback={
          <div className="h-10 rounded-xl bg-neutral-100 animate-pulse" />
        }>
          <LeaderboardFilters q={q} />
        </Suspense>
      </div>

      {/* Cards */}
      <div className="flex-1 px-4 pt-4 pb-10 flex flex-col gap-3">
        {rows.length === 0 && (
          <p className="text-center text-sm text-neutral-400 py-16">no results found.</p>
        )}
        {rows.map((row) => (
          <SalaryCard key={row.id} row={row} />
        ))}
      </div>
    </div>
  );
}
