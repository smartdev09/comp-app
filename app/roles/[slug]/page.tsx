import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { createClient, createStaticClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FaqAccordion } from "@/components/faq-accordion";
import { SITE_NAME, SITE_URL } from "@/lib/brand";
import {
  computeAggregates,
  computeLevelBreakdown,
  computeNamedBreakdown,
  generateRoleFaqs,
  buildFaqJsonLd,
  fmt,
} from "@/lib/seo";

export const revalidate = 3600;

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
  if (!role) return { title: "Role not found" };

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
    openGraph: { title, description, url: `${SITE_URL}/roles/${slug}` },
  };
}

export default async function RolePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: role } = await supabase
    .from("roles")
    .select("id, canonical_name, slug")
    .eq("slug", slug)
    .single();

  if (!role) notFound();

  const [{ data: submissionsRaw }, { data: allRoles }] = await Promise.all([
    supabase
      .from("salary_submissions")
      .select("id, salary_amount, level, city, work_type, currency, created_at, title, company_id, companies(id, canonical_name, slug, logo_r2_key)")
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
      return { ...s, name: co?.canonical_name ?? "Unknown" };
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

  const visibleRows = submissions.slice(0, 1);
  const lockedCount = Math.max(0, submissions.length - 1);
  const year = new Date().getFullYear();
  const faqJsonLd = faqs.length ? buildFaqJsonLd(faqs) : null;

  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <SiteHeader />

      {/* Hero */}
      <section className="w-full pt-12 pb-10">
        <div className="mx-auto max-w-5xl px-6">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 leading-tight">
            {role.canonical_name} Salary in Pakistan {year}
          </h1>
          {agg ? (
            <p className="text-neutral-400 mt-2">
              {agg.count} verified {agg.count === 1 ? "salary" : "salaries"} · {fmt(agg.min, agg.currency)} – {fmt(agg.max, agg.currency)}
              {companyBreakdown.length > 0 && ` · ${companyBreakdown.length} ${companyBreakdown.length === 1 ? "company" : "companies"}`}
            </p>
          ) : (
            <p className="text-neutral-400 mt-2">No verified salaries yet for this role.</p>
          )}
        </div>
      </section>

      {/* Salary table */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-10 flex-1">
        {submissions.length === 0 ? (
          <div className="border border-neutral-200 rounded-xl px-6 py-12 text-center">
            <p className="text-sm text-neutral-400">No approved submissions yet for {role.canonical_name}.</p>
            <Link href="/submit" className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 transition-colors">
              Submit yours <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-neutral-900 mb-4">Verified salaries</p>
            <div className="border border-neutral-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <div className="min-w-[680px]">
                  <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[#c8e83a]/60 bg-[#E4FF70]/80">
                    {[
                      { label: "Company", span: "col-span-4" },
                      { label: "Level", span: "col-span-2" },
                      { label: "Location", span: "col-span-2" },
                      { label: "Work type", span: "col-span-2" },
                      { label: "Monthly", span: "col-span-2 text-right" },
                    ].map(({ label, span }) => (
                      <div key={label} className={`${span} text-[11px] font-medium text-neutral-500 uppercase tracking-wider`}>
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
                              <Link href={`/companies/${co.slug}`} className="text-sm font-medium text-neutral-900 hover:underline">
                                {co.canonical_name}
                              </Link>
                            ) : (
                              <p className="text-sm font-medium text-neutral-900">{co?.canonical_name ?? "—"}</p>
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
                    <div className="relative">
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
        <section className="mx-auto w-full max-w-5xl px-6 pt-12 pb-4">
          <h2 className="text-base font-semibold text-neutral-900 mb-1">
            Top companies hiring {role.canonical_name}s
          </h2>
          <p className="text-sm text-neutral-400 mb-5">Companies with the most verified salaries for this role</p>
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
                  className="group flex items-center justify-between px-5 py-4 rounded-xl border border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 transition-all"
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
          <p className="text-sm text-neutral-400 mb-5">Browse salary data across different roles in Pakistan</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(allRoles ?? []).map((r) => (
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
