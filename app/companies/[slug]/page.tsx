import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock, CheckCircle2 } from "lucide-react";
import { createClient, createStaticClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import Script from "next/script";
import { FaqAccordion } from "@/components/faq-accordion";
import { checkUserAccess } from "@/lib/gate";
import { SITE_NAME, SITE_URL } from "@/lib/brand";
import {
  computeAggregates,
  computeLevelBreakdown,
  computeNamedBreakdown,
  generateCompanyFaqs,
  buildFaqJsonLd,
  buildDatasetJsonLd,
  buildBreadcrumbJsonLd,
  fmt,
} from "@/lib/seo";

const SUPPRESSION_FLOOR = 5;

const getCompanySubmissions = unstable_cache(
  async (companyId: string) => {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("salary_submissions")
      .select("id, salary_amount, level, city, work_type, currency, created_at, title, role_id, roles(canonical_name, slug)")
      .eq("company_id", companyId)
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    return data ?? [];
  },
  ["company-submissions"],
  { revalidate: 3600, tags: ["submissions"] },
);

// No page-level revalidate — data caching handled per-query via unstable_cache

const LEVEL_LABEL: Record<string, string> = {
  junior: "Junior", mid: "Mid", senior: "Senior", staff: "Staff", principal: "Principal",
};
const WORK_TYPE_LABEL: Record<string, string> = {
  remote: "Remote", hybrid: "Hybrid", on_site: "On-site",
};

function getInitials(name: string) {
  return name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export async function generateStaticParams() {
  const supabase = createStaticClient();
  const { data } = await supabase.from("companies").select("slug");
  return (data ?? []).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: company } = await supabase
    .from("companies")
    .select("id, canonical_name")
    .eq("slug", slug)
    .single();

  if (!company) return { title: "Company not found" };

  const { data: stats } = await supabase
    .from("salary_submissions")
    .select("salary_amount")
    .eq("status", "approved")
    .eq("company_id", company.id);

  const amounts = (stats ?? []).map((s) => s.salary_amount);
  const count = amounts.length;
  const min = count ? Math.min(...amounts) : 0;
  const max = count ? Math.max(...amounts) : 0;
  const year = new Date().getFullYear();

  const title = `${company.canonical_name} Salaries ${year}`;
  const description = count
    ? `${count} verified ${count === 1 ? "salary" : "salaries"} at ${company.canonical_name}. Salary range ${fmt(min)}–${fmt(max)}.`
    : `View salaries and compensation data at ${company.canonical_name} on ${SITE_NAME}.`;

  const robotsDirective = count < SUPPRESSION_FLOOR
    ? { index: false, follow: true }
    : { index: true, follow: true, noarchive: true, "max-snippet": 160, "max-image-preview": "large" as const };

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/companies/${slug}` },
    openGraph: { title, description, url: `${SITE_URL}/companies/${slug}` },
    robots: robotsDirective,
  };
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: company } = await supabase
    .from("companies")
    .select("id, canonical_name, logo_r2_key, slug")
    .eq("slug", slug)
    .single();

  if (!company) notFound();

  const [
    submissionsRaw,
    { data: industryRows },
    { data: allSubCompanyIds },
    hasAccess,
  ] = await Promise.all([
    getCompanySubmissions(company.id),
    supabase
      .from("company_industries")
      .select("industries(id, name, slug)")
      .eq("company_id", company.id),
    supabase
      .from("salary_submissions")
      .select("company_id")
      .eq("status", "approved")
      .not("company_id", "is", null),
    checkUserAccess(),
  ]);

  const submissions = submissionsRaw ?? [];

  // Suppression floor — don't render thin pages
  if (submissions.length === 0) notFound();

  // Aggregate stats
  const agg = computeAggregates(submissions);
  const levelBreakdown = computeLevelBreakdown(submissions);
  const roleBreakdown = computeNamedBreakdown(
    submissions.map((s) => {
      const role = Array.isArray(s.roles) ? s.roles[0] : s.roles;
      return { ...s, name: role?.canonical_name ?? s.title };
    }),
  );
  const cityBreakdown = computeNamedBreakdown(
    submissions.map((s) => ({ ...s, name: s.city })),
  );
  const faqs = agg
    ? generateCompanyFaqs(
        company.canonical_name,
        agg.count,
        agg.min,
        agg.max,
        levelBreakdown,
        roleBreakdown,
        cityBreakdown,
        agg.currency,
      )
    : [];

  const industries = (industryRows ?? [])
    .map((r) => (Array.isArray(r.industries) ? r.industries[0] : r.industries))
    .filter(Boolean) as { id: string; name: string; slug: string }[];

  // Top roles at this company (for internal linking)
  const topRoles = roleBreakdown.slice(0, 4).map((r) => {
    const sub = submissions.find((s) => {
      const role = Array.isArray(s.roles) ? s.roles[0] : s.roles;
      return role?.canonical_name === r.name;
    });
    const role = sub ? (Array.isArray(sub.roles) ? sub.roles[0] : sub.roles) : null;
    return { name: r.name, slug: role?.slug ?? null, min: r.min, max: r.max, count: r.count };
  });

  // Other companies sorted by submission count (top 6)
  const countMap = new Map<string, number>();
  for (const s of allSubCompanyIds ?? []) {
    if (s.company_id) countMap.set(s.company_id, (countMap.get(s.company_id) ?? 0) + 1);
  }
  const otherIds = [...countMap.entries()]
    .filter(([id]) => id !== company.id)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id]) => id);

  const { data: otherCompanies } = otherIds.length
    ? await supabase.from("companies").select("id, canonical_name, slug, logo_r2_key").in("id", otherIds)
    : { data: [] };

  const sortedOtherCompanies = otherIds
    .map((id) => otherCompanies?.find((c) => c.id === id))
    .filter(Boolean) as { id: string; canonical_name: string; slug: string; logo_r2_key: string | null }[];

  // Gate decision is server-side — contributors see all rows
  const visibleRows = hasAccess ? submissions : submissions.slice(0, 3);
  const lockedRows = hasAccess ? [] : submissions.slice(3);
  const lockedCount = lockedRows.length;

  const logoUrl = company.logo_r2_key
    ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${company.logo_r2_key}`
    : null;

  const year = new Date().getFullYear();
  const faqJsonLd = faqs.length ? buildFaqJsonLd(faqs) : null;
  const datasetJsonLd = agg ? buildDatasetJsonLd({
    name: `${company.canonical_name} Salaries ${year}`,
    description: `Verified salary data for ${company.canonical_name} based on ${agg.count} submissions.`,
    url: `${SITE_URL}/companies/${company.slug}`,
    minValue: agg.min,
    maxValue: agg.max,
    count: agg.count,
    lastUpdated: submissions[0]?.created_at ?? undefined,
    creatorName: SITE_NAME,
  }) : null;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Companies", url: `${SITE_URL}/companies` },
    { name: company.canonical_name },
  ]);

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {datasetJsonLd && (
        <Script id="dataset-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }} />
      )}
      {faqJsonLd && (
        <Script
          id="faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <SiteHeader />

      {/* Hero */}
      <section className="w-full pt-12 pb-10">
        <div className="mx-auto max-w-5xl px-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-xl bg-neutral-100 flex items-center justify-center text-sm font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
              {logoUrl ? (
                <Image src={logoUrl} alt={company.canonical_name} width={64} height={64} className="w-full h-full object-contain p-1.5" />
              ) : (
                getInitials(company.canonical_name)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-4xl font-bold tracking-tight text-neutral-900 leading-tight">
                {company.canonical_name} Salaries {year}
              </h1>
              {agg ? (
                <p className="text-neutral-400 mt-1.5">
                  {agg.count} verified {agg.count === 1 ? "salary" : "salaries"} · {fmt(agg.min, agg.currency)} – {fmt(agg.max, agg.currency)}
                </p>
              ) : (
                <p className="text-neutral-400 mt-1.5">No verified salaries yet.</p>
              )}

              {/* Industry tags */}
              {industries.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {industries.map((ind) => (
                    <Link
                      key={ind.id}
                      href={`/industries/${ind.slug}`}
                      className="text-xs px-2.5 py-1 rounded-full border border-neutral-200 text-neutral-500 hover:border-neutral-400 hover:text-neutral-700 transition-colors"
                    >
                      {ind.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Salary table */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-10 flex-1">
        {submissions.length === 0 ? (
          <div className="border border-neutral-200 rounded-xl px-6 py-12 text-center">
            <p className="text-sm text-neutral-400">No approved submissions yet for {company.canonical_name}.</p>
            <Link href="/submit" className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors">
              Submit yours <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-neutral-900 mb-4">Verified salaries</p>
            <div className="border border-neutral-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <div className="min-w-[640px]">
                  <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[#c8e83a]/60 bg-[#E4FF70]/80">
                    {[
                      { label: "Role & Level", span: "col-span-4" },
                      { label: "Location", span: "col-span-3" },
                      { label: "Work type", span: "col-span-2" },
                      { label: "Monthly", span: "col-span-3 text-right" },
                    ].map(({ label, span }) => (
                      <div key={label} className={`${span} text-[11px] font-medium text-neutral-500 uppercase tracking-wider`}>
                        {label}
                      </div>
                    ))}
                  </div>

                  {visibleRows.map((row, i) => (
                    <div
                      key={row.id}
                      className={`grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-neutral-50/60 transition-colors ${i < visibleRows.length - 1 || lockedCount > 0 ? "border-b border-neutral-100" : ""}`}
                    >
                      <div className="col-span-4">
                        <p className="text-sm font-medium text-neutral-900">{row.title}</p>
                        <span className="text-xs px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium mt-1 inline-block">
                          {LEVEL_LABEL[row.level] ?? row.level}
                        </span>
                      </div>
                      <div className="col-span-3">
                        <p className="text-sm text-neutral-700">{row.city}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
                      </div>
                      <div className="col-span-3 text-right">
                        <p className="text-sm font-semibold text-neutral-900 tabular-nums">
                          <span className="text-neutral-400 font-normal mr-0.5">{row.currency}</span>{row.salary_amount.toLocaleString("en-PK", { maximumFractionDigits: 0 })}
                        </p>
                      </div>
                    </div>
                  ))}

                  {/* {hasAccess && lockedRows.length === 0 && (
                    <div className="flex items-center gap-2 px-5 py-3 bg-[#E4FF70]/60 border-t border-[#c8e83a]/60 rounded-b-xl">
                      <CheckCircle2 className="w-4 h-4 text-neutral-700 shrink-0" />
                      <p className="text-xs font-medium text-neutral-700">Full access — thank you for your contribution</p>
                    </div>
                  )} */}

                  {lockedCount > 0 && (
                    <div className="gated-rows relative">
                      {Array.from({ length: Math.min(lockedCount, 5) }).map((_, i) => (
                        <div
                          key={i}
                          data-nosnippet
                          className={`grid grid-cols-12 gap-4 px-5 py-4 items-center select-none pointer-events-none opacity-30 ${i < Math.min(lockedCount, 5) - 1 ? "border-b border-neutral-100" : ""}`}
                        >
                          <div className="col-span-4 space-y-1.5">
                            <div className="h-3 w-28 rounded bg-neutral-200" />
                            <div className="h-2.5 w-16 rounded bg-neutral-100" />
                          </div>
                          <div className="col-span-3"><div className="h-3 w-20 rounded bg-neutral-200" /></div>
                          <div className="col-span-2"><div className="h-3 w-12 rounded bg-neutral-100" /></div>
                          <div className="col-span-3 flex flex-col items-end gap-1">
                            <div className="h-3 w-16 rounded bg-neutral-200" />
                            <div className="h-2.5 w-10 rounded bg-neutral-100" />
                          </div>
                        </div>
                      ))}
                      <div
                        className="absolute inset-0 flex items-center justify-center rounded-b-xl"
                        style={{ background: "linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.92) 40%, white 100%)" }}
                      >
                        <div className="flex flex-col items-center gap-4 text-center px-6 py-6 rounded-xl bg-white border border-neutral-200 shadow-sm max-w-xs">
                          <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-neutral-600" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-neutral-900">
                              {lockedCount} {lockedCount === 1 ? "salary" : "salaries"} locked
                            </p>
                            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                              Submit your salary once to unlock everything for 1 year.
                            </p>
                          </div>
                          <Link
                            href="/submit"
                            className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900 bg-[#E4FF70] px-4 py-2 rounded-lg hover:bg-[#d4ef50] transition-colors"
                          >
                            Submit &amp; unlock <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* FAQ section */}
      {faqs.length > 0 && (
        <FaqAccordion
          faqs={faqs}
          entityName={`${company.canonical_name}`}
          totalCount={agg?.count}
        />
      )}

      {/* Top roles at this company */}
      {topRoles.length > 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pt-12 pb-4">
          <h2 className="text-base font-semibold text-neutral-900 mb-1">
            Top roles at {company.canonical_name}
          </h2>
          <p className="text-sm text-neutral-400 mb-5">Sorted by number of verified submissions</p>
          <div className="space-y-3">
            {topRoles.map((role) => {
              const inner = (
                <>
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{role.name}</p>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {role.count} verified {role.count === 1 ? "salary" : "salaries"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm font-semibold text-neutral-900 bg-[#E4FF70] px-3 py-1 rounded-full tabular-nums whitespace-nowrap">
                      {fmt(role.min, agg?.currency)} – {fmt(role.max, agg?.currency)}
                    </span>
                    <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-700 transition-colors flex-shrink-0" />
                  </div>
                </>
              );
              return role.slug ? (
                <Link
                  key={role.slug}
                  href={`/roles/${role.slug}`}
                  className="group flex items-center justify-between px-5 py-4 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 transition-all"
                >
                  {inner}
                </Link>
              ) : (
                <div key={role.name} className="flex items-center justify-between px-5 py-4 rounded-xl border border-neutral-200 bg-white">
                  {inner}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Other companies to explore */}
      {sortedOtherCompanies.length > 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pt-10 pb-16">
          <h2 className="text-base font-semibold text-neutral-900 mb-1">Other companies to explore</h2>
          <p className="text-sm text-neutral-400 mb-5">Companies with the most verified salary data</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sortedOtherCompanies.map((c) => {
              const cLogoUrl = c.logo_r2_key
                ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${c.logo_r2_key}`
                : null;
              return (
                <Link
                  key={c.id}
                  href={`/companies/${c.slug}`}
                  className="group flex items-center gap-3 px-4 py-3.5 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 transition-all"
                >
                  <div className="w-8 h-8 rounded-md bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
                    {cLogoUrl ? (
                      <Image src={cLogoUrl} alt={c.canonical_name} width={32} height={32} className="w-full h-full object-contain p-0.5" />
                    ) : (
                      getInitials(c.canonical_name)
                    )}
                  </div>
                  <span className="text-sm font-medium text-neutral-800 group-hover:text-neutral-900 truncate flex-1">
                    {c.canonical_name}
                  </span>
                  <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-600 transition-colors flex-shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  );
}
