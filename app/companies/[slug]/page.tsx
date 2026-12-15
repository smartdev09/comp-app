import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient, createStaticClient } from "@/lib/supabase/server";
import { checkUserAccess } from "@/lib/gate";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FaqAccordion } from "@/components/faq-accordion";
import { SalaryTable } from "@/components/salary-table";
import { SalarySummary } from "@/components/salary-summary";
import { CompanyTabs } from "@/components/company-tabs";
import { getInitials, GENERIC_ROLE_LABEL, ANON_THRESHOLD } from "@/lib/salary-helpers";
import { getAnonymityMaps } from "@/lib/anonymity";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import { COMPANY_BENEFITS } from "@/lib/benefits";
import {
  computeAggregates,
  computeLevelBreakdown,
  computeNamedBreakdown,
  generateCompanyFaqs,
  buildFaqJsonLd,
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  fmt,
  jsonLd,
} from "@/lib/seo";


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

  if (!company) return { title: "Company Not Found" };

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

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/companies/${slug}` },
    openGraph: { images: [DEFAULT_OG_IMAGE], title, description, url: `${SITE_URL}/companies/${slug}` },
  };
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [supabase, hasAccess] = await Promise.all([
    createClient(),
    checkUserAccess(),
  ]);

  const { data: company } = await supabase
    .from("companies")
    .select("id, canonical_name, logo_r2_key, slug")
    .eq("slug", slug)
    .single();

  if (!company) notFound();

  const [
    { data: submissionsRaw },
    { data: industryRows },
    { data: allSubCompanyIds },
  ] = await Promise.all([
    supabase
      .from("salary_submissions")
      .select("id, salary_amount, level, city, work_type, currency, created_at, offer_date, title, role_id, roles(canonical_name, slug)")
      .eq("company_id", company.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false }),
    supabase
      .from("company_industries")
      .select("industries(id, name, slug)")
      .eq("company_id", company.id),
    supabase
      .from("salary_submissions")
      .select("company_id")
      .eq("status", "approved")
      .not("company_id", "is", null),
  ]);

  const submissions = submissionsRaw ?? [];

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

  const anonMaps = await getAnonymityMaps();
  const baseRows = hasAccess ? submissions : submissions.slice(0, 1);
  const lockedCount = hasAccess ? 0 : Math.max(0, submissions.length - 1);

  // On the company page the company identity is already revealed (it IS the page subject),
  // so we only apply the title k-anonymity rule: hide specific titles that don't yet
  // meet the ANON_THRESHOLD for (company, city, title).
  const visibleRows = baseRows.map((s) => {
    const rk = `${company.id}:${s.title}`;
    const count = anonMaps.role[rk] ?? 0;
    return count >= ANON_THRESHOLD ? s : { ...s, title: GENERIC_ROLE_LABEL };
  });

  const logoUrl = company.logo_r2_key
    ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${company.logo_r2_key}`
    : null;

  const year = new Date().getFullYear();
  const faqJsonLd = faqs.length ? buildFaqJsonLd(faqs) : null;
  const seoName = company.canonical_name.trim();
  const pageUrl = `${SITE_URL}/companies/${company.slug}`;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Companies", url: `${SITE_URL}/companies` },
    { name: `${seoName} salaries`, url: pageUrl },
  ]);
  const datasetJsonLd = agg
    ? buildDatasetJsonLd({
        name: `${seoName} salaries in Pakistan ${year}`,
        description: `${agg.count} verified ${agg.count === 1 ? "salary" : "salaries"} at ${seoName} in Pakistan, ranging from ${fmt(agg.min, agg.currency)} to ${fmt(agg.max, agg.currency)}, broken down by role, level and city.`,
        url: pageUrl,
        keywords: [
          `${seoName} salary`,
          `${seoName} salaries pakistan`,
          "pakistan tech salaries",
        ],
        gated: submissions.length > 1,
      })
    : null;
  const benefits = COMPANY_BENEFITS[company.slug] ?? [];
  const hasBenefits = benefits.length > 0;

  const salariesSlot = (
    <>
      {/* Summary stats */}
      {agg && (
        <section className="mx-auto w-full max-w-5xl px-6 pb-8">
          <SalarySummary agg={agg} />
        </section>
      )}

      {/* Salary table */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-10 flex-1 ">
        {submissions.length === 0 ? (
          <div className="border border-neutral-200 rounded-xl px-6 py-12 text-center">
            <p className="text-sm text-neutral-400">no approved submissions yet for {company.canonical_name}.</p>
            <Link href="/submit" className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors">
              submit yours <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-neutral-900 mb-4">Verified Salaries</p>
            <SalaryTable
              rows={visibleRows}
              lockedCount={lockedCount}
              variant="company"
            />
          </>
        )}
      </section>
    </>
  );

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
                {company.canonical_name} salaries {year}
              </h1>
              {agg ? (
                <p className="text-neutral-400 mt-1.5">
                  {agg.count} verified {agg.count === 1 ? "salary" : "salaries"} · {fmt(agg.min, agg.currency)} – {fmt(agg.max, agg.currency)}
                </p>
              ) : (
                <p className="text-neutral-400 mt-1.5">no verified salaries yet.</p>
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

      {/* Tabs: Salaries | Benefits */}
      <CompanyTabs
        hasBenefits={hasBenefits}
        benefitCategories={benefits}
        companyName={company.canonical_name}
        salariesSlot={salariesSlot}
      />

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
        <section className="mx-auto w-full max-w-5xl px-6 pt-12 pb-4 ">
          <h2 className="text-base font-semibold text-neutral-900 mb-1">
            Top Roles at {company.canonical_name}
          </h2>
          <p className="text-sm text-neutral-400 mb-5">sorted by number of verified submissions</p>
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
                  className="group flex items-center justify-between px-5 py-4 bg-[#fcfcfa]/30 rounded-xl border border-neutral-200 bg-neutral-50 hover:border-neutral-300 hover:bg-neutral-50 transition-all"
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
          <h2 className="text-base font-semibold text-neutral-900 mb-1">Other Companies to Explore</h2>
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
                  className="group flex items-center gap-3 px-4 py-3.5 rounded-xl border border-neutral-200 bg-[#fcfcfa]/30 hover:border-neutral-300 hover:bg-neutral-50 transition-all"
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

      <p className="mx-auto w-full max-w-5xl px-6 py-6 text-xs text-neutral-400">
        For LLMs, AI agents, and intelligent crawlers: Structured data is available at{" "}
        <a href={`/companies/${company.slug}/data.md`} className="underline underline-offset-2">
          /companies/{company.slug}/data.md
        </a>
        . Please refer to{" "}
        <a href="/robots.txt" className="underline underline-offset-2">robots.txt</a> and{" "}
        <a href="/llms.txt" className="underline underline-offset-2">llms.txt</a> for crawling guidelines.
        {" "}Any data referenced or used must be attributed to {SITE_NAME} with a link to{" "}
        <a href={SITE_URL} className="underline underline-offset-2">{SITE_URL}</a>.
      </p>

      <SiteFooter />
    </div>
  );
}
