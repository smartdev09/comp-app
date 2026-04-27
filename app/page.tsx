import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Lock } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AddAlertButton } from "@/components/add-alert-button";
import { LeaderboardFilters } from "@/components/leaderboard-filters";
import { LeaderboardPagination } from "@/components/leaderboard-pagination";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 20;

type WorkType = "remote" | "hybrid" | "on_site";
type SubmissionType = "current_salary" | "new_offer" | "salary_increase";
type Level = "junior" | "mid" | "senior" | "staff" | "principal";

const LEVEL_LABEL: Record<Level, string> = {
  junior: "Junior", mid: "Mid", senior: "Senior", staff: "Staff", principal: "Principal",
};
const WORK_TYPE_LABEL: Record<WorkType, string> = {
  remote: "Remote", hybrid: "Hybrid", on_site: "On-site",
};
const SUBMISSION_TYPE_LABEL: Record<SubmissionType, string> = {
  current_salary: "Current Salary", new_offer: "New Offer", salary_increase: "Salary Increase",
};
const TYPE_STYLES: Record<SubmissionType, string> = {
  current_salary: "text-neutral-400",
  new_offer: "text-neutral-900 font-semibold",
  salary_increase: "text-neutral-900 font-semibold",
};

function getInitials(name: string): string {
  return name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function formatSalary(amount: number): string {
  return amount.toLocaleString("en-PK", { maximumFractionDigits: 0 });
}

function formatYearsExp(years: number): string {
  const totalMonths = Math.round(years * 12);
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;

  if (y === 0) {
    return `${m} ${m === 1 ? "month" : "months"}`;
  }
  if (m === 0) {
    return `${y} ${y === 1 ? "year" : "years"}`;
  }
  return `${y} yr ${m} ${m === 1 ? "month" : "months"}`;
}

async function LeaderboardSection({ q, page }: { q: string; page: number }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("salary_submissions")
    .select("id, company_id, role_id, company_raw, title, level, city, work_type, submission_type, salary_amount, currency, years_experience, created_at, companies(canonical_name, logo_r2_key)", { count: "exact" })
    .eq("status", "approved")
    .order("created_at", { ascending: false })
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
console.log(user);
  if (user) {
    const { data: latest } = await supabase
      .from("salary_submissions")
      .select("status, expires_at, rejection_reason")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

      console.log(latest);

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
  console.log(hasAccess);
  const visibleRows = hasAccess ? rows : rows.slice(0, 1);
  const lockedCount = hasAccess ? 0 : Math.max(0, totalCount - 1);

  return (
    <>
      {userStatus === "pending" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
            Your submission is under review — you&apos;ll get full access once approved.
          </div>
        </div>
      )}
      {userStatus === "rejected" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-4">
            <span>Your submission was rejected{rejectionReason ? `: ${rejectionReason}` : ""}.</span>
            <Link href="/submit" className="font-semibold underline underline-offset-2 whitespace-nowrap">Resubmit →</Link>
          </div>
        </div>
      )}
      {userStatus === "expired" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700 flex items-center justify-between gap-4">
            <span>Your 12-month access has expired.</span>
            <Link href="/submit" className="font-semibold underline underline-offset-2 whitespace-nowrap">Resubmit to unlock →</Link>
          </div>
        </div>
      )}

      <section id="leaderboard" className="mx-auto w-full max-w-5xl px-6 pb-24 flex-1">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-neutral-900">Recent submissions</p>
        </div>
        {hasAccess && <LeaderboardFilters q={q} />}

        <div className="border border-neutral-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
          <div className="min-w-[680px]">
          <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[#c8e83a]/60 bg-[#E4FF70]/80">
            {[
              { label: "Company & Role", span: "col-span-4" },
              { label: "Level", span: "col-span-2" },
              { label: "Location", span: "col-span-2" },
              { label: "Type", span: "col-span-2" },
              { label: "Monthly", span: "col-span-2 text-right" },
            ].map(({ label, span }) => (
              <div key={label} className={`${span} text-[11px] font-medium text-neutral-500 uppercase tracking-wider`}>
                {label}
              </div>
            ))}
          </div>

          {rows.length === 0 && (
            <div className="px-5 py-12 text-center text-sm text-neutral-400">
              No approved submissions yet. Be the first!
            </div>
          )}

          {visibleRows.map((row, i) => {
            const company = Array.isArray(row.companies) ? row.companies[0] : row.companies;
            const companyName = company?.canonical_name ?? row.company_raw;
            const logoKey = company?.logo_r2_key;
            const logoUrl = logoKey ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${logoKey}` : null;
            const initials = getInitials(companyName);

            return (
              <div
                key={row.id}
                className={`grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-neutral-50/60 transition-colors ${i < visibleRows.length - 1 || lockedCount > 0 ? "border-b border-neutral-100" : ""}`}
              >
                <div className="col-span-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center text-[11px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
                    {logoUrl
                      ? <Image src={logoUrl} alt={companyName} className="w-full h-full object-contain p-1" width={48} height={48} />
                      : initials}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-900 leading-none">{companyName}</p>
                    <p className="text-xs text-neutral-400 mt-1">{row.title}</p>
                  </div>
                </div>
                <div className="col-span-2">
                  <span className="text-xs px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
                    {LEVEL_LABEL[row.level as Level]}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-neutral-700">{row.city}</p>
                  <p className="text-xs text-neutral-400">{WORK_TYPE_LABEL[row.work_type as WorkType]}</p>
                </div>
                <div className="col-span-2">
                  <span className={`text-xs ${TYPE_STYLES[row.submission_type as SubmissionType]}`}>
                    {SUBMISSION_TYPE_LABEL[row.submission_type as SubmissionType]}
                  </span>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-2">
                  {user && (
                    <AddAlertButton
                      companyId={row.company_id ?? null}
                      roleId={row.role_id ?? null}
                      city={row.city}
                    />
                  )}
                  <div className="text-right">
                    <p className="text-sm font-semibold text-neutral-900 tabular-nums">
                      <span className="text-neutral-400 font-normal mr-0.5">{row.currency}</span>{formatSalary(row.salary_amount)}
                    </p>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {row.years_experience != null ? `${formatYearsExp(row.years_experience)} exp` : ""}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {!hasAccess && rows.length > 0 && (
            <div className="relative">
              {[...Array(Math.min(lockedCount, 5))].map((_, i) => (
                <div key={i} className="grid grid-cols-12 gap-4 px-5 py-5 items-center border-t border-neutral-100 select-none pointer-events-none opacity-40">
                  <div className="col-span-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-neutral-100" />
                    <div className="space-y-1.5">
                      <div className="h-3 w-28 rounded bg-neutral-200" />
                      <div className="h-2.5 w-20 rounded bg-neutral-100" />
                    </div>
                  </div>
                  <div className="col-span-2"><div className="h-5 w-14 rounded bg-neutral-100" /></div>
                  <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
                  <div className="col-span-2"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
                  <div className="col-span-2 flex justify-end"><div className="h-3 w-20 rounded bg-neutral-100" /></div>
                </div>
              ))}

              <div className="bg-salary-glow absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4 text-center px-6 py-5 rounded-xl bg-white border border-neutral-200 shadow-sm max-w-xs">
                  <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-neutral-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      {lockedCount} {lockedCount === 1 ? "salary" : "salaries"} locked
                    </p>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                      Submit your salary to unlock everything for 1 year.
                    </p>
                  </div>
                  <Link
                    href="/submit"
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors"
                  >
                    Submit & unlock <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
          </div>
          </div>
        </div>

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
        <span className="font-semibold">Nectar Social, All3D, Neo Worlder and Turing</span> are paying in USD.
      </span>
      <Link
        href="/submit"
        className="inline-flex items-center gap-1 font-semibold bg-neutral-900 text-[#E4FF70] px-3 py-0.5 rounded-full text-xs hover:bg-neutral-700 transition-colors whitespace-nowrap"
      >
        Submit to unlock <ArrowRight className="w-3 h-3" />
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
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-neutral-900 leading-[1.08] mb-2">
            Know what you&apos;re worth.
          </h1>
          <p className="text-lg text-neutral-400 max-w-md leading-relaxed">
            Insights on companies, and salaries. <span className="text-black">All verified!</span>
          </p>
     
        </div>
      </section>

      <Suspense fallback={<LeaderboardSkeleton />}>
        <LeaderboardSection q={q} page={page} />
      </Suspense>

      <SiteFooter />
    </div>
  );
}
