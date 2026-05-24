import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AnonymityModal } from "@/components/anonymity-modal";
import { CompanyAccordionList, type AccordionCompany } from "@/components/company-accordion";
import { createClient } from "@/lib/supabase/server";
import { checkUserAccess } from "@/lib/gate";

async function AccordionSection() {
  const [supabase, hasAccess] = await Promise.all([
    createClient(),
    checkUserAccess(),
  ]);

  const { data: rows } = await supabase
    .from("salary_submissions")
    .select(
      "id, company_id, title, level, city, work_type, salary_amount, currency, offer_date, years_experience, companies(id, canonical_name, slug, logo_r2_key)",
    )
    .eq("status", "approved")
    .not("company_id", "is", null)
    .order("created_at", { ascending: false });

  const r2 = process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "";

  // Group submissions by company, count totals, keep latest 2 per company
  const companyMap = new Map<
    string,
    { meta: AccordionCompany; count: number }
  >();

  for (const row of rows ?? []) {
    const companyRaw = Array.isArray(row.companies)
      ? row.companies[0]
      : row.companies;
    if (!companyRaw || !row.company_id) continue;

    if (!companyMap.has(row.company_id)) {
      companyMap.set(row.company_id, {
        meta: {
          id: row.company_id,
          canonical_name: companyRaw.canonical_name,
          slug: companyRaw.slug,
          logo_r2_key: companyRaw.logo_r2_key ?? null,
          logoUrl: companyRaw.logo_r2_key
            ? `${r2}/${companyRaw.logo_r2_key}`
            : null,
          submissions: [],
          totalCount: 0,
        },
        count: 0,
      });
    }

    const entry = companyMap.get(row.company_id)!;
    entry.count += 1;
    if (entry.meta.submissions.length < 2) {
      entry.meta.submissions.push({
        id: row.id,
        title: row.title,
        level: row.level,
        city: row.city,
        work_type: row.work_type,
        salary_amount: row.salary_amount,
        currency: row.currency,
        offer_date: row.offer_date ?? null,
        years_experience: row.years_experience ?? null,
      });
    }
  }

  // Finalise totalCount and sort: benefits companies first, then by submission count desc
  const benefitSlugs = new Set(["securiti", "devsinc", "zigron"]);
  const companies: AccordionCompany[] = [...companyMap.values()]
    .map(({ meta, count }) => ({ ...meta, totalCount: count }))
    .sort((a, b) => {
      const aBenefits = benefitSlugs.has(a.slug) ? 1 : 0;
      const bBenefits = benefitSlugs.has(b.slug) ? 1 : 0;
      if (bBenefits !== aBenefits) return bBenefits - aBenefits;
      return b.totalCount - a.totalCount;
    });

  // Status banner logic — check current user's submission status
  const { data: { user } } = await supabase.auth.getUser();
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
        const expired = latest.expires_at
          ? new Date(latest.expires_at) < new Date()
          : false;
        userStatus = expired ? "expired" : "approved";
      } else if (latest.status === "pending") {
        userStatus = "pending";
      } else {
        userStatus = "rejected";
        rejectionReason = latest.rejection_reason ?? null;
      }
    }
  }

  return (
    <>
      {userStatus === "pending" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
            Your submission is under review — you&apos;ll get full access once
            approved.
          </div>
        </div>
      )}
      {userStatus === "rejected" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-4">
            <span>
              Your submission was rejected
              {rejectionReason ? `: ${rejectionReason}` : ""}.
            </span>
            <Link
              href="/submit"
              className="font-semibold underline underline-offset-2 whitespace-nowrap"
            >
              Resubmit →
            </Link>
          </div>
        </div>
      )}
      {userStatus === "expired" && (
        <div className="mx-auto w-full max-w-5xl px-6 mb-4">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700 flex items-center justify-between gap-4">
            <span>Your 12-month access has expired.</span>
            <Link
              href="/submit"
              className="font-semibold underline underline-offset-2 whitespace-nowrap"
            >
              Resubmit to unlock →
            </Link>
          </div>
        </div>
      )}

      <section className="mx-auto w-full max-w-5xl px-6 pb-24 flex-1">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-neutral-900">Recent Submissions</p>
        </div>
        <CompanyAccordionList companies={companies} hasAccess={hasAccess} />
      </section>
    </>
  );
}

async function AnnouncementBanner() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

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
      const expired = latest.expires_at
        ? new Date(latest.expires_at) < new Date()
        : false;
      hasAccess = !expired;
    }
  }

  if (hasAccess) return null;

  return (
    <div className="w-full bg-[#E4FF70] px-4 py-2.5 flex items-center justify-center gap-3 text-sm text-neutral-900">
      <span>
        <span className="font-semibold">
          Nectar Social, ALL3D, Neo Worlder and Turing
        </span>{" "}
        are paying in usd.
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

function AccordionSkeleton() {
  return (
    <section className="mx-auto w-full max-w-5xl px-6 pb-24 flex-1">
      <div className="h-4 w-48 rounded bg-neutral-100 mb-4" />
      <div className="border border-neutral-200 rounded-xl overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-5 py-4 border-b border-neutral-100 last:border-0"
          >
            <div className="w-4 h-4 rounded bg-neutral-100 flex-shrink-0" />
            <div className="w-8 h-8 rounded-lg bg-neutral-100 flex-shrink-0" />
            <div className="flex-1">
              <div className="h-3 w-36 rounded bg-neutral-100" />
            </div>
            <div className="h-5 w-20 rounded-full bg-neutral-100" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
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
              Pakistan Layoffs Tracker
              <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-700 transition-colors" />
            </Link>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-neutral-900 leading-[1.08] mb-2">
            Insights on companies and salaries. All verified!
          </h1>
          <AnonymityModal />
        </div>
      </section>

      <Suspense fallback={<AccordionSkeleton />}>
        <AccordionSection />
      </Suspense>

      <SiteFooter />
    </div>
  );
}
