import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AnonymityModal } from "@/components/anonymity-modal";
import { LeaderboardFilters } from "@/components/leaderboard-filters";
import { LeaderboardPagination } from "@/components/leaderboard-pagination";
import { SalaryTable } from "@/components/salary-table";
import { processRawRow } from "@/lib/salary-helpers";
import { getAnonymityMaps } from "@/lib/anonymity";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

async function LeaderboardSection({ q, page }: { q: string; page: number }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("salary_submissions")
    .select("id, company_id, role_id, company_raw, title, level, city, work_type, submission_type, salary_amount, currency, years_experience, created_at, companies(canonical_name, logo_r2_key)", { count: "exact" })
    .eq("status", "approved")
    .order("how_found", { ascending: true })
    .range(from, to);

  if (q) {
    query = query.or(`company_raw.ilike.%${q}%,title.ilike.%${q}%,city.ilike.%${q}%`);
  }

  const { data: submissions, count } = await query;

  const totalCount = count ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const rows = submissions ?? [];

  let userStatus: "none" | "pending" | "approved" | "rejected" | "expired" = "none";
  let rejectionReason: string | null = null;
  if (user) {
    const { data: latest } = await supabase
      .from("salary_submissions")
      .select("status, expires_at, rejection_reason")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latest) {
      if (latest.status === "approved") {
        const expired = latest.expires_at ? new Date(latest.expires_at) < new Date() : false;
        userStatus = expired ? "expired" : "approved";
      } else if (latest.status === "pending") {
        userStatus = "pending";
      } else {
        userStatus = "rejected";
        rejectionReason = latest.rejection_reason ?? null;
      }
    }
  }

  const hasAccess = userStatus === "approved";
  const visibleRows = hasAccess ? rows : rows.slice(0, 3);
  const lockedCount = hasAccess ? 0 : Math.max(0, totalCount - 3);
  const anonMaps = await getAnonymityMaps();
  const processedRows = visibleRows.map((row) =>
    processRawRow(row, process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "", anonMaps),
  );

  return (
    <>
      {userStatus === "pending" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
            your submission is under review — you&apos;ll get full access once approved.
          </div>
        </div>
      )}
      {userStatus === "rejected" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-4">
            <span>your submission was rejected{rejectionReason ? `: ${rejectionReason}` : ""}.</span>
            <Link href="/submit" className="font-semibold underline underline-offset-2 whitespace-nowrap">resubmit →</Link>
          </div>
        </div>
      )}
      {userStatus === "expired" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700 flex items-center justify-between gap-4">
            <span>your 12-month access has expired.</span>
            <Link href="/submit" className="font-semibold underline underline-offset-2 whitespace-nowrap">resubmit to unlock →</Link>
          </div>
        </div>
      )}

      <section id="leaderboard" className="mx-auto w-full max-w-5xl px-6 pb-24 flex-1">
        <div className="hidden sm:flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-neutral-900">recent submissions</p>
        </div>
        {hasAccess && <LeaderboardFilters q={q} />}

        <SalaryTable
          rows={processedRows}
          lockedCount={lockedCount}
          variant="home"
          showAlerts={!!user}
          viewAllHref="/salaries"
        />

        {hasAccess && (
          <LeaderboardPagination page={page} totalPages={totalPages} />
        )}
      </section>
    </>
  );
}

async function AnnouncementBanner() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let hasAccess = false;
  if (user) {
    const { data: latest } = await supabase
      .from("salary_submissions")
      .select("status, expires_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (latest?.status === "approved") {
      const expired = latest.expires_at ? new Date(latest.expires_at) < new Date() : false;
      hasAccess = !expired;
    }
  }

  if (hasAccess) return null;

  return (
    <div className="w-full bg-[#E4FF70] px-4 py-2.5 flex items-center justify-center gap-3 text-sm text-neutral-900">
      <span>
        <span className="font-semibold">nectar social, all3d, neo worlder and turing</span> are paying in usd.
      </span>
      <Link
        href="/submit"
        className="inline-flex items-center gap-1 font-semibold bg-neutral-900 text-[#E4FF70] px-3 py-0.5 rounded-full text-xs hover:bg-neutral-700 transition-colors whitespace-nowrap"
      >
        submit to unlock <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}

function LeaderboardSkeleton() {
  return (
    <section className="mx-auto w-full max-w-5xl px-6 pb-24 flex-1">
      <div className="h-4 w-36 rounded bg-neutral-100 mb-4" />
      <div className="border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
        <div className="min-w-[680px]">
        <div className="h-9 bg-neutral-50/80 border-b border-neutral-100" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="grid grid-cols-12 gap-4 px-5 py-4 items-center border-b border-neutral-100 last:border-0">
            <div className="col-span-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-neutral-100 flex-shrink-0" />
              <div className="space-y-1.5">
                <div className="h-3 w-28 rounded bg-neutral-100" />
                <div className="h-2.5 w-20 rounded bg-neutral-100" />
              </div>
            </div>
            <div className="col-span-2"><div className="h-5 w-14 rounded bg-neutral-100" /></div>
            <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
            <div className="col-span-2"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
            <div className="col-span-2 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
          </div>
        ))}
        </div>
        </div>
      </div>
    </section>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Suspense fallback={null}>
        <AnnouncementBanner />
      </Suspense>
      <SiteHeader />

      <section className="w-full pt-20 pb-16 text-left">
        <div className="mx-auto max-w-5xl px-6">
          <div className="sm:hidden mb-5">
            <Link
              href="/layoffs"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#b3c953] bg-white text-sm text-black transition-all group"
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
              pakistan layoffs tracker
              <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-700 transition-colors" />
            </Link>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-neutral-900 leading-[1.08] mb-2">
          navigate salary negotiations with confidence
          </h1>
            <p className="text-lg leading-relaxed">
              when no one shares their salary, employers have the upper hand. know how high you can reasonably go up to during negotiations!
            </p>
          <AnonymityModal />

         

          
     
        </div>
      </section>

      <Suspense fallback={<LeaderboardSkeleton />}>
        <LeaderboardSection q={q} page={page} />
      </Suspense>

      <SiteFooter />
    </div>
  );
}
