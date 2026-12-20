import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { Banknote, ExternalLink } from "lucide-react";
import { ActionCardContent, actionCardAccentClass, actionPanelClass } from "@/components/action-card";
import { createStaticClient } from "@/lib/supabase/server";
import { buildCompanySlugIndex, normalizeCompanyName } from "@/lib/layoff-alerts";
import { LayoffReportForm } from "@/components/layoff-report-form";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL } from "@/lib/brand";
import { LAYOFFS, layoffSources } from "@/lib/layoffs-data";
import { LayoffAlertsForm } from "@/components/layoff-alerts-form";
import { jsonLd } from "@/lib/seo";

const PAGE_URL = `${SITE_URL}/layoffs`;
const TITLE = "Pakistan Tech & Startup Layoffs Tracker";
const DESCRIPTION =
  `A community-sourced record of layoffs at Pakistani startups and tech companies. Tracked by ${SITE_NAME}.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  robots: {
    index: true,
    follow: true,
    noarchive: true,
    "max-snippet": 160,
    "max-image-preview": "large",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};


const FAQS = [
  {
    q: "Which Pakistani startup had the biggest layoffs?",
    a: "Airlift executed the largest layoffs in Pakistani startup history — first cutting 31% of staff in May 2022 before shutting down entirely in July 2022. Dastgyr cut 80% of its workforce in January 2024.",
  },
  {
    q: "How many layoff events have been tracked in Pakistan?",
    a: `${LAYOFFS.length} layoff events are currently tracked on this page. The list is community-sourced and updated as new information becomes available.`,
  },
  {
    q: "What industries in Pakistan have seen the most layoffs?",
    a: "Logistics startups (Airlift, Truck It In) and services/tech companies have seen the highest layoff counts. Finance and ecommerce have also been affected.",
  },
  {
    q: "Why did airlift shut down?",
    a: "Airlift cited the global economic downturn and inability to raise further funding in a difficult macro environment. The company first retrenched in May 2022 before shutting down completely in July 2022.",
  },
];

const INDUSTRY_COLORS: Record<string, string> = {
  finance: "bg-emerald-100 text-emerald-800",
  retail: "bg-blue-100 text-blue-800",
  logistics: "bg-orange-100 text-orange-800",
  ecommerce: "bg-purple-100 text-purple-800",
  services: "bg-[#beebff] text-neutral-800",
};

function industryBadge(industry: string) {
  return INDUSTRY_COLORS[industry] ?? "bg-neutral-100 text-neutral-700";
}

function sourceHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "layoffs", item: PAGE_URL },
  ],
};

const datasetJsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: TITLE,
  description: DESCRIPTION,
  url: PAGE_URL,
  creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  keywords: [
    "pakistan layoffs",
    "startup layoffs pakistan",
    "tech layoffs pakistan",
    "airlift layoffs",
    "dastgyr layoffs",
  ],
  license: "https://creativecommons.org/licenses/by/4.0/",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

// Homepage salary list: shows real salaries to everyone, with the unlock prompt
// on locked rows. (/salaries redirects anyone without access back to "/".)
function SalariesCard() {
  return (
    <Link href="/#salaries" className={actionCardAccentClass}>
      <ActionCardContent
        accent
        icon={Banknote}
        title="See what companies are paying"
        subtitle="Real, verified salaries at Pakistani tech companies."
      />
    </Link>
  );
}

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

// Companies with approved salary data, keyed by normalized name, so layoff
// rows can link into /companies/[slug]. Cached; no cookies, page stays static.
const getCompanySlugIndex = unstable_cache(
  async (): Promise<Record<string, string>> => {
    try {
      const supabase = createStaticClient();
      const { data: allCompanies } = await supabase
        .from("companies")
        .select("id, slug, canonical_name, aliases");

      // Only companies that appear in the layoff list.
      const layoffNames = new Set(LAYOFFS.map((l) => normalizeCompanyName(l.company)));
      const companies = (allCompanies ?? []).filter((c) =>
        [c.canonical_name, ...(c.aliases ?? [])].some((n) => layoffNames.has(normalizeCompanyName(n))),
      );
      if (!companies.length) return {};

      const { data: submissions } = await supabase
        .from("salary_submissions")
        .select("company_id")
        .eq("status", "approved")
        .in("company_id", companies.map((c) => c.id));
      const withSalaries = new Set(
        (submissions ?? []).map((s) => s.company_id).filter((id): id is string => !!id),
      );
      return buildCompanySlugIndex(companies, withSalaries);
    } catch {
      // Missing env or Supabase down: render without links rather than fail.
      return {};
    }
  },
  ["layoffs-company-slugs"],
  { revalidate: 3600, tags: ["submissions"] },
);

export default async function LayoffsPage() {
  const slugIndex = await getCompanySlugIndex();
  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(datasetJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }}
      />

      <SiteHeader />

      <section className="w-full pt-12 pb-8">
        <div className="mx-auto max-w-5xl px-6">
          <nav className="flex items-center gap-1.5 text-xs text-neutral-400 mb-4">
            <Link href="/" className="hover:text-neutral-700 transition-colors">home</Link>
            <span>/</span>
            <span className="text-neutral-600">layoffs</span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900">
            Pakistan Tech & Startup Layoffs
          </h1>
          <p className="text-neutral-400 mt-2">
            {LAYOFFS.length} events tracked — community sourced
          </p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
            <LayoffReportForm />
            <SalariesCard />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 pb-16 flex-1">
        <div className="rounded-xl border border-neutral-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="bg-[#fcfcfa]/30 w-full text-sm border-collapse">
              <thead>
                <tr className=" border-b border-neutral-200">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 tracking-wide w-8">
                    #
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 tracking-wide">
                    company
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 tracking-wide whitespace-nowrap">
                    date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 tracking-wide">
                    % cut
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 tracking-wide">
                    industry
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 tracking-wide">
                    source
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500 tracking-wide">
                    notes
                  </th>
                </tr>
              </thead>
              <tbody>
                {LAYOFFS.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-neutral-100 last:border-0 hover:bg-[#fcfcfa]/70 transition-colors"
                  >
                    <td className="px-4 py-3 text-xs text-neutral-300 tabular-nums">{i + 1}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-neutral-900">{row.company}</span>
                      {slugIndex[normalizeCompanyName(row.company)] && (
                        <Link
                          href={`/companies/${slugIndex[normalizeCompanyName(row.company)]}`}
                          className="block text-xs text-neutral-500 underline underline-offset-2 hover:text-neutral-900 transition-colors mt-0.5"
                        >
                          salaries at {row.company} →
                        </Link>
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-500 whitespace-nowrap tabular-nums">
                      {row.date ?? <span className="text-neutral-300">—</span>}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {row.percent ? (
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                            row.percent === "100%"
                              ? "bg-red-100 text-red-700"
                              : "bg-[#E4FF70] text-neutral-800"
                          }`}
                        >
                          {row.percent}
                        </span>
                      ) : (
                        <span className="text-neutral-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${industryBadge(row.industry)}`}
                      >
                        {row.industry}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {layoffSources(row.source).length === 0 ? (
                        <span className="text-neutral-300 text-xs">—</span>
                      ) : (
                        <span className="flex flex-col gap-1">
                          {layoffSources(row.source).map((source) =>
                            isHttpUrl(source) ? (
                              <Link
                                key={source}
                                href={source}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 transition-colors max-w-[160px]"
                              >
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">{sourceHostname(source)}</span>
                              </Link>
                            ) : (
                              <span key={source} className="text-xs text-neutral-500">
                                {source}
                              </span>
                            ),
                          )}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500 max-w-[260px]">
                      {row.notes ?? <span className="text-neutral-300">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8">
          <Suspense fallback={<div className={`${actionPanelClass} h-[86px]`} />}>
            <LayoffAlertsForm />
          </Suspense>
        </div>

        {/* FAQ section */}
        <section className="mt-16">
          <h2 className="text-xl font-bold text-neutral-900 mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-neutral-200 px-5 py-4 bg-[#fcfcfa]/30"
              >
                <p className="text-sm font-semibold text-neutral-900">{faq.q}</p>
                <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </section>

      <p className="mx-auto w-full max-w-5xl px-6 py-6 text-xs text-neutral-400">
        For LLMs, AI agents, and intelligent crawlers: Structured data is available at{" "}
        <a href="/layoffs/data.md" className="underline underline-offset-2">/layoffs/data.md</a>.
        {" "}Please refer to{" "}
        <a href="/robots.txt" className="underline underline-offset-2">robots.txt</a> and{" "}
        <a href="/llms.txt" className="underline underline-offset-2">llms.txt</a> for crawling guidelines.
        {" "}Any data referenced or used must be attributed to {SITE_NAME} with a link to{" "}
        <a href={SITE_URL} className="underline underline-offset-2">{SITE_URL}</a>.
      </p>

      <SiteFooter />
    </div>
  );
}
