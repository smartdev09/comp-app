import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { createClient, createStaticClient } from "@/lib/supabase/server";
import { checkUserAccess } from "@/lib/gate";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FaqAccordion } from "@/components/faq-accordion";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import {
  computeAggregates,
  computeLevelBreakdown,
  computeNamedBreakdown,
  generateIndustryFaqs,
  buildFaqJsonLd,
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  fmt,
  jsonLd,
} from "@/lib/seo";

const LEVEL_LABEL: Record<string, string> = {
  junior: "junior", mid: "mid", senior: "senior", staff: "staff", principal: "principal",
};
const WORK_TYPE_LABEL: Record<string, string> = {
  remote: "remote", hybrid: "hybrid", on_site: "on-site",
};

function getInitials(name: string) {
  return name.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export async function generateStaticParams() {
  const supabase = createStaticClient();
  const { data } = await supabase.from("industries").select("slug");
  return (data ?? []).map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: industry } = await supabase
    .from("industries")
    .select("id, name")
    .eq("slug", slug)
    .single();

  if (!industry) return { title: "Industry Not Found" };

  const { data: cis } = await supabase
    .from("company_industries")
    .select("company_id")
    .eq("industry_id", industry.id);

  const companyIds = (cis ?? []).map((c) => c.company_id);
  let count = 0;
  let min = 0;
  let max = 0;

  if (companyIds.length > 0) {
    const { data: stats } = await supabase
      .from("salary_submissions")
      .select("salary_amount")
      .eq("status", "approved")
      .in("company_id", companyIds);
    const amounts = (stats ?? []).map((s) => s.salary_amount);
    count = amounts.length;
    if (count) { min = Math.min(...amounts); max = Math.max(...amounts); }
  }

  const year = new Date().getFullYear();
  const title = `${industry.name} Salaries in Pakistan ${year}`;
  const description = count
    ? `${count} verified salaries across ${companyIds.length} ${industry.name} ${companyIds.length === 1 ? "company" : "companies"} in Pakistan. Range: ${fmt(min)}–${fmt(max)}.`
    : `View salary data for ${industry.name} companies in Pakistan on ${SITE_NAME}.`;

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/industries/${slug}` },
    openGraph: { images: [DEFAULT_OG_IMAGE], title, description, url: `${SITE_URL}/industries/${slug}` },
  };
}

export default async function IndustryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [supabase, hasAccess] = await Promise.all([
    createClient(),
    checkUserAccess(),
  ]);

  const { data: industry } = await supabase
    .from("industries")
    .select("id, name, slug")
    .eq("slug", slug)
    .single();

  if (!industry) notFound();

  // Companies in this industry
  const { data: ciRows } = await supabase
    .from("company_industries")
    .select("companies(id, canonical_name, slug, logo_r2_key)")
    .eq("industry_id", industry.id);

  const companies = (ciRows ?? [])
    .map((r) => (Array.isArray(r.companies) ? r.companies[0] : r.companies))
    .filter(Boolean) as { id: string; canonical_name: string; slug: string; logo_r2_key: string | null }[];

  const companyIds = companies.map((c) => c.id);

  // All approved submissions for these companies
  const { data: submissionsRaw } = companyIds.length
    ? await supabase
        .from("salary_submissions")
        .select("id, salary_amount, level, city, work_type, currency, created_at, title, company_id, role_id, companies(canonical_name, slug, logo_r2_key), roles(canonical_name, slug)")
        .eq("status", "approved")
        .in("company_id", companyIds)
        .order("created_at", { ascending: false })
    : { data: [] };

  const submissions = submissionsRaw ?? [];

  // Roles that appear in submissions for this industry (for the internal-linking section)
  const industryRoleIds = [...new Set(submissions.map((s) => s.role_id).filter(Boolean))] as string[];
  const { data: industryRoles } = industryRoleIds.length
    ? await supabase
        .from("roles")
        .select("id, canonical_name, slug")
        .in("id", industryRoleIds)
        .order("canonical_name")
    : { data: [] };

  // Aggregates
  const agg = computeAggregates(submissions);
  const levelBreakdown = computeLevelBreakdown(submissions);
  const roleBreakdown = computeNamedBreakdown(
    submissions.map((s) => {
      const role = Array.isArray(s.roles) ? s.roles[0] : s.roles;
      return { ...s, name: role?.canonical_name ?? s.title };
    }),
  );
  const companyBreakdown = computeNamedBreakdown(
    submissions.map((s) => {
      const co = Array.isArray(s.companies) ? s.companies[0] : s.companies;
      return { ...s, name: co?.canonical_name ?? "unknown" };
    }),
  );

  const faqs = agg
    ? generateIndustryFaqs(
        industry.name,
        agg.count,
        agg.min,
        agg.max,
        levelBreakdown,
        roleBreakdown,
        companyBreakdown,
        agg.currency,
      )
    : [];

  const visibleRows = hasAccess ? submissions : submissions.slice(0, 1);
  const lockedCount = hasAccess ? 0 : Math.max(0, submissions.length - 1);
  const year = new Date().getFullYear();
  const faqJsonLd = faqs.length ? buildFaqJsonLd(faqs) : null;
  const seoName = industry.name.trim();
  const pageUrl = `${SITE_URL}/industries/${industry.slug}`;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: `${seoName} salaries`, url: pageUrl },
  ]);
  const datasetJsonLd = agg
    ? buildDatasetJsonLd({
        name: `${seoName} salaries in Pakistan ${year}`,
        description: `${agg.count} verified ${agg.count === 1 ? "salary" : "salaries"} at ${seoName} companies in Pakistan, ranging from ${fmt(agg.min, agg.currency)} to ${fmt(agg.max, agg.currency)}, broken down by company, role and level.`,
        url: pageUrl,
        keywords: [
          `${seoName} salaries pakistan`,
          `${seoName} jobs pakistan`,
          "pakistan tech salaries",
        ],
        gated: submissions.length > 1,
      })
    : null;

  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }}
      />
      {datasetJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(datasetJsonLd) }}
        />
      )}
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }}
        />
      )}

      <SiteHeader />

      {/* Hero */}
      <section className="w-full pt-12 pb-10">
        <div className="mx-auto max-w-5xl px-6">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 leading-tight">
            {industry.name} salaries in pakistan {year}
          </h1>
          {agg ? (
            <p className="text-neutral-400 mt-2">
              {agg.count} verified {agg.count === 1 ? "salary" : "salaries"} · {fmt(agg.min, agg.currency)} – {fmt(agg.max, agg.currency)} · {companies.length} {companies.length === 1 ? "company" : "companies"}
            </p>
          ) : (
            <p className="text-neutral-400 mt-2">No verified salaries yet in this industry.</p>
          )}  
        </div>
      </section>

      {/* Companies in this industry */}
      {companies.length > 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pb-10">
          <h2 className="text-sm font-semibold text-neutral-900 mb-4">
            {industry.name} companies on {SITE_NAME}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {companies.map((co) => {
              const logoUrl = co.logo_r2_key
                ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${co.logo_r2_key}`
                : null;
              const subCount = submissions.filter((s) => s.company_id === co.id).length;
              return (
                <Link
                  key={co.id}
                  href={`/companies/${co.slug}`}
                  className="flex flex-col items-center gap-2.5 px-4 py-4 rounded-xl border border-neutral-100 hover:border-neutral-200 hover:bg-neutral-50 transition-colors group text-center"
                >
                  <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 overflow-hidden flex-shrink-0">
                    {logoUrl ? (
                      <Image src={logoUrl} alt={co.canonical_name} width={40} height={40} className="w-full h-full object-contain p-1" />
                    ) : (
                      getInitials(co.canonical_name)
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-800 group-hover:text-neutral-900 leading-tight">{co.canonical_name}</p>
                    {subCount > 0 && (
                      <p className="text-[11px] text-neutral-400 mt-0.5">{subCount} {subCount === 1 ? "salary" : "salaries"}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Salary table — recent submissions */}
      {submissions.length === 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pb-10">
          <div className="border border-neutral-200 rounded-xl px-6 py-12 text-center">
            <p className="text-sm text-neutral-400">no approved submissions yet for {industry.name} companies.</p>
            <Link href="/submit" className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors">
              submit yours <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}
      {submissions.length > 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pb-10 flex-1">
          <p className="text-sm font-medium text-neutral-900 mb-4">recent salaries</p>
          <div className="border border-neutral-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[#c8e83a]/60 bg-[#E4FF70]/80">
                  {[
                    { label: "company & role", span: "col-span-4" },
                    { label: "level", span: "col-span-2" },
                    { label: "location", span: "col-span-2" },
                    { label: "work type", span: "col-span-2" },
                    { label: "monthly", span: "col-span-2 text-right" },
                  ].map(({ label, span }) => (
                    <div key={label} className={`${span} text-[11px] font-medium text-neutral-500 tracking-wider`}>
                      {label}
                    </div>
                  ))}
                </div>

                {visibleRows.map((row, i) => {
                  const co = Array.isArray(row.companies) ? row.companies[0] : row.companies;
                  const logoUrl = co?.logo_r2_key
                    ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${co.logo_r2_key}`
                    : null;
                  return (
                    <div
                      key={row.id}
                      className={`grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-neutral-50/60 transition-colors ${i < visibleRows.length - 1 || lockedCount > 0 ? "border-b border-neutral-100" : ""}`}
                    >
                      <div className="col-span-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
                          {logoUrl ? (
                            <Image src={logoUrl} alt={co?.canonical_name ?? ""} width={32} height={32} className="w-full h-full object-contain p-0.5" />
                          ) : (
                            getInitials(co?.canonical_name ?? "?")
                          )}
                        </div>
                        <div>
                          {co?.slug ? (
                            <Link href={`/companies/${co.slug}`} className="text-sm font-medium text-neutral-900 hover:underline leading-none">
                              {co.canonical_name}
                            </Link>
                          ) : (
                            <p className="text-sm font-medium text-neutral-900 leading-none">{co?.canonical_name ?? "—"}</p>
                          )}
                          <p className="text-xs text-neutral-400 mt-0.5">{row.title}</p>
                        </div>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 font-medium">
                          {LEVEL_LABEL[row.level] ?? row.level}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <p className="text-sm text-neutral-700">{row.city}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-neutral-500">{WORK_TYPE_LABEL[row.work_type] ?? row.work_type}</p>
                      </div>
                      <div className="col-span-2 text-right">
                        <p className="text-sm font-semibold text-neutral-900 tabular-nums">
                          {row.salary_amount.toLocaleString("en-PK", { maximumFractionDigits: 0 })}
                        </p>
                        <p className="text-xs text-neutral-400">{row.currency}</p>
                      </div>
                    </div>
                  );
                })}

                {lockedCount > 0 && (
                  <div className="gated-rows relative" data-nosnippet>
                    {[...Array(Math.min(lockedCount, 5))].map((_, i) => (
                      <div key={i} className="grid grid-cols-12 gap-4 px-5 py-5 items-center border-t border-neutral-100 select-none pointer-events-none opacity-40">
                        <div className="col-span-4 flex gap-3 items-center">
                          <div className="w-8 h-8 rounded-md bg-neutral-100 flex-shrink-0" />
                          <div className="space-y-1.5">
                            <div className="h-3 w-24 rounded bg-neutral-200" />
                            <div className="h-2.5 w-16 rounded bg-neutral-100" />
                          </div>
                        </div>
                        <div className="col-span-2"><div className="h-5 w-12 rounded bg-neutral-100" /></div>
                        <div className="col-span-2"><div className="h-3 w-16 rounded bg-neutral-100" /></div>
                        <div className="col-span-2"><div className="h-3 w-14 rounded bg-neutral-100" /></div>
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
                            submit your salary to unlock everything for 1 year.
                          </p>
                        </div>
                        <Link
                          href="/submit"
                          className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors"
                        >
                          submit & unlock <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FAQ section */}
      {faqs.length > 0 && (
        <FaqAccordion
          faqs={faqs}
          entityName={`${industry.name} salaries in Pakistan`}
          totalCount={agg?.count}
        />
      )}

      {/* Internal linking — roles found in this industry */}
      {(industryRoles ?? []).length > 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pt-12 pb-16">
          <h2 className="text-base font-semibold text-neutral-900 mb-1">roles in {industry.name}</h2>
          <p className="text-sm text-neutral-400 mb-5">browse salary data by role within this industry</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(industryRoles ?? []).map((r) => (
              <Link
                key={r.id}
                href={`/roles/${r.slug}`}
                className="group flex items-center justify-between px-4 py-3.5 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 transition-all"
              >
                <span className="text-sm font-medium text-neutral-800 group-hover:text-neutral-900 truncate pr-2">
                  {r.canonical_name}
                </span>
                <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-600 transition-colors flex-shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  );
}
