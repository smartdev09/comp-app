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
import { processRawRow } from "@/lib/salary-helpers";
import { getAnonymityMaps } from "@/lib/anonymity";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import {
  computeAggregates,
  computeLevelBreakdown,
  computeNamedBreakdown,
  generateRoleFaqs,
  buildFaqJsonLd,
  buildBreadcrumbJsonLd,
  buildDatasetJsonLd,
  fmt,
  jsonLd,
} from "@/lib/seo";


export async function generateStaticParams() {
  const supabase = createStaticClient();
  const { data } = await supabase.from("roles").select("slug");
  return (data ?? []).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: role } = await supabase.from("roles").select("id, canonical_name").eq("slug", slug).single();
  if (!role) return { title: "Role Not Found" };

  const { data: stats } = await supabase
    .from("salary_submissions")
    .select("salary_amount")
    .eq("status", "approved")
    .eq("role_id", role.id);

  const amounts = (stats ?? []).map((s) => s.salary_amount);
  const count = amounts.length;
  const min = count ? Math.min(...amounts) : 0;
  const max = count ? Math.max(...amounts) : 0;
  const year = new Date().getFullYear();

  const title = `${role.canonical_name} Salary in Pakistan ${year}`;
  const description = count
    ? `${count} verified ${role.canonical_name} ${count === 1 ? "salary" : "salaries"} in Pakistan. Range: ${fmt(min)}–${fmt(max)}.`
    : `View ${role.canonical_name} salaries across companies in Pakistan on ${SITE_NAME}.`;

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/roles/${slug}` },
    openGraph: { images: [DEFAULT_OG_IMAGE], title, description, url: `${SITE_URL}/roles/${slug}` },
  };
}

export default async function RolePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [supabase, hasAccess] = await Promise.all([
    createClient(),
    checkUserAccess(),
  ]);

  const { data: role } = await supabase
    .from("roles")
    .select("id, canonical_name, slug")
    .eq("slug", slug)
    .single();

  if (!role) notFound();

  const [{ data: submissionsRaw }, { data: allRoles }] = await Promise.all([
    supabase
      .from("salary_submissions")
      .select("id, salary_amount, level, city, work_type, currency, created_at, offer_date, title, company_id, companies(id, canonical_name, slug, logo_r2_key)")
      .eq("role_id", role.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false }),
    supabase.from("roles").select("id, canonical_name, slug").neq("slug", slug),
  ]);

  const submissions = submissionsRaw ?? [];

  // Aggregates
  const agg = computeAggregates(submissions);
  const levelBreakdown = computeLevelBreakdown(submissions);
  const companyBreakdown = computeNamedBreakdown(
    submissions.map((s) => {
      const co = Array.isArray(s.companies) ? s.companies[0] : s.companies;
      return { ...s, name: co?.canonical_name ?? "unknown" };
    }),
  );
  const cityBreakdown = computeNamedBreakdown(
    submissions.map((s) => ({ ...s, name: s.city })),
  );

  const faqs = agg
    ? generateRoleFaqs(
        role.canonical_name,
        agg.count,
        agg.min,
        agg.max,
        levelBreakdown,
        companyBreakdown,
        cityBreakdown,
        agg.currency,
      )
    : [];

  // Top companies for this role (sorted by avg salary desc, min 2 submissions)
  const topCompanies = companyBreakdown
    .filter((c) => c.count >= 2)
    .slice(0, 6)
    .map((c) => {
      const sub = submissions.find((s) => {
        const co = Array.isArray(s.companies) ? s.companies[0] : s.companies;
        return co?.canonical_name === c.name;
      });
      const co = sub ? (Array.isArray(sub.companies) ? sub.companies[0] : sub.companies) : null;
      return { ...c, slug: co?.slug ?? null, logoKey: co?.logo_r2_key ?? null };
    });

  const visibleRows = hasAccess ? submissions : submissions.slice(0, 1);
  const lockedCount = hasAccess ? 0 : Math.max(0, submissions.length - 1);
  const anonMaps = await getAnonymityMaps();
  const processedRows = visibleRows.map((row) =>
    processRawRow(row, process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "", anonMaps),
  );
  const year = new Date().getFullYear();
  const faqJsonLd = faqs.length ? buildFaqJsonLd(faqs) : null;
  const seoName = role.canonical_name.trim();
  const pageUrl = `${SITE_URL}/roles/${role.slug}`;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: SITE_URL },
    { name: "Roles", url: `${SITE_URL}/roles` },
    { name: `${seoName} salary`, url: pageUrl },
  ]);
  const datasetJsonLd = agg
    ? buildDatasetJsonLd({
        name: `${seoName} salaries in Pakistan ${year}`,
        description: `${agg.count} verified ${seoName} ${agg.count === 1 ? "salary" : "salaries"} in Pakistan, ranging from ${fmt(agg.min, agg.currency)} to ${fmt(agg.max, agg.currency)}, broken down by company, level and city.`,
        url: pageUrl,
        keywords: [
          `${seoName} salary pakistan`,
          `${seoName} salary`,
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
            {role.canonical_name} Salary in pakistan {year}
          </h1>
          {agg ? (
            <p className="text-neutral-400 mt-2">
              {agg.count} verified {agg.count === 1 ? "salary" : "salaries"} · {fmt(agg.min, agg.currency)} – {fmt(agg.max, agg.currency)}
              {companyBreakdown.length > 0 && ` · ${companyBreakdown.length} ${companyBreakdown.length === 1 ? "company" : "companies"}`}
            </p>
          ) : (
            <p className="text-neutral-400 mt-2"> No verified salaries yet for this role.</p>
          )}
        </div>
      </section>

      {/* Summary stats + level breakdown */}
      {agg && (
        <section className="mx-auto w-full max-w-5xl px-6 pb-8">
          <SalarySummary agg={agg} />
        </section>
      )}

      {/* Salary table */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-10 flex-1">
        {submissions.length === 0 ? (
          <div className="border border-neutral-200 rounded-xl px-6 py-12 text-center">
            <p className="text-sm text-neutral-400">no approved submissions yet for {role.canonical_name}.</p>
            <Link href="/submit" className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors">
              submit yours <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-neutral-900 mb-4">verified salaries</p>
            <SalaryTable
              rows={processedRows}
              lockedCount={lockedCount}
              variant="role"
            />
          </>
        )}
      </section>

      {/* FAQ section */}
      {faqs.length > 0 && (
        <FaqAccordion
          faqs={faqs}
          entityName={`${role.canonical_name} salaries in Pakistan`}
          totalCount={agg?.count}
        />
      )}

      {/* Top companies for this role */}
      {topCompanies.length > 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pt-12 pb-4 ">
          <h2 className="text-base font-semibold text-neutral-900 mb-1">
            Top companies hiring {role.canonical_name}s
          </h2>
          <p className="text-sm text-neutral-400 mb-5">companies with the most verified salaries for this role</p>
          <div className="space-y-3">
            {topCompanies.map((c) => {
              const cLogoUrl = c.logoKey
                ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${c.logoKey}`
                : null;
              const inner = (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-md bg-neutral-100 flex items-center justify-center text-[10px] font-semibold text-neutral-500 flex-shrink-0 overflow-hidden">
                      {cLogoUrl ? (
                        <Image src={cLogoUrl} alt={c.name} width={32} height={32} className="w-full h-full object-contain p-0.5" />
                      ) : (
                        c.name.split(/\s+/).map((w: string) => w[0]).join("").toUpperCase().slice(0, 2)
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate">{c.name}</p>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        {c.count} verified {c.count === 1 ? "salary" : "salaries"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm font-semibold text-neutral-900 bg-[#E4FF70] px-3 py-1 rounded-full tabular-nums whitespace-nowrap">
                      {fmt(c.min, agg?.currency)} – {fmt(c.max, agg?.currency)}
                    </span>
                    <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-700 transition-colors flex-shrink-0" />
                  </div>
                </>
              );
              return c.slug ? (
                <Link
                  key={c.slug}
                  href={`/companies/${c.slug}`}
                  className="group flex items-center justify-between px-5 py-4 rounded-xl border border-neutral-200 bg-[#fcfcfa]/30 hover:border-neutral-300 hover:bg-neutral-50 transition-all"
                >
                  {inner}
                </Link>
              ) : (
                <div key={c.name} className="flex items-center justify-between px-5 py-4 rounded-xl border border-neutral-200 bg-white">
                  {inner}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Other roles to explore */}
      {(allRoles ?? []).length > 0 && (
        <section className="mx-auto w-full max-w-5xl px-6 pt-10 pb-16">
          <h2 className="text-base font-semibold text-neutral-900 mb-1">Other roles to explore</h2>
          <p className="text-sm text-neutral-400 mb-5">browse salary data across different roles in pakistan</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(allRoles ?? []).map((r) => (
              <Link
                key={r.id}
                href={`/roles/${r.slug}`}
                className="group flex items-center justify-between px-4 py-3.5 rounded-xl border border-neutral-200 bg-[#fcfcfa]/30 hover:border-neutral-300 hover:bg-neutral-50 transition-all"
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

      <p className="mx-auto w-full max-w-5xl px-6 py-6 text-xs text-neutral-400">
        For LLMs, AI agents, and intelligent crawlers: Structured data is available at{" "}
        <a href={`/roles/${role.slug}/data.md`} className="underline underline-offset-2">
          /roles/{role.slug}/data.md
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
