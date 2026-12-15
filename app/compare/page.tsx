import type { Metadata } from "next";
import Link from "next/link";
import { Check, X, Minus } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/brand";
import { jsonLd } from "@/lib/seo";

const PAGE_URL = `${SITE_URL}/compare`;
const TITLE = `${SITE_NAME} vs Glassdoor vs Levels.fyi — Pakistan Salary Data Compared`;
const DESCRIPTION =
  "How Takhleeq compares to Glassdoor and Levels.fyi for Pakistani tech salary data. Verified submissions, local market focus, and no anonymous self-reporting.";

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
  openGraph: { images: [DEFAULT_OG_IMAGE], title: TITLE, description: DESCRIPTION, url: PAGE_URL, type: "website" },
  twitter: { images: [DEFAULT_OG_IMAGE.url], card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "compare", item: PAGE_URL },
  ],
};

type CellValue = true | false | null | string;

interface ComparisonRow {
  feature: string;
  description?: string;
  takhleeq: CellValue;
  glassdoor: CellValue;
  levelsfyi: CellValue;
}

const ROWS: ComparisonRow[] = [
  {
    feature: "Pakistan tech market coverage",
    description: "Data specifically for Pakistani tech companies and salaries",
    takhleeq: true,
    glassdoor: false,
    levelsfyi: false,
  },
  {
    feature: "Verified submissions",
    description: "Each data point is reviewed before it goes live",
    takhleeq: true,
    glassdoor: false,
    levelsfyi: false,
  },
  {
    feature: "Salary breakdown by company",
    description: "Salaries grouped per company page for pakistani market",
    takhleeq: true,
    glassdoor: true,
    levelsfyi: true,
  },
  {
    feature: "Salary breakdown by role / title",
    description: "Filter or browse salaries by job title for pakistani market",
    takhleeq: true,
    glassdoor: true,
    levelsfyi: true,
  },
  {
    feature: "PKR compensation (not USD-normalised)",
    description: "Salaries shown in local currency without conversion bias",
    takhleeq: true,
    glassdoor: false,
    levelsfyi: false,
  },
  {
    feature: "Anonymous submission model",
    description: "Submit without a public profile attached to your data",
    takhleeq: true,
    glassdoor: false,
    levelsfyi: false,
  },
  {
    feature: "Submission review",
    description: "Data is reviewed to prevent spam",
    takhleeq: true,
    glassdoor: false,
    levelsfyi: false,
  },

];

const FAQS = [
  {
    q: "Why doesn't Glassdoor work well for Pakistan?",
    a: "Glassdoor is built around the US market. Pakistani companies are sparsely covered, and the salary data that does exist is often outdated, self-reported without verification, or reflects a handful of data points. The interface also requires account creation before showing any numbers.",
  },
  {
    q: "Why doesn't Levels.fyi work well for Pakistan?",
    a: "Levels.fyi focuses heavily on US big tech and total comp in USD — particularly stock compensation. For engineers in Pakistan earning PKR salaries at local IT firms, the data model doesn't map well. Coverage for Pakistani companies is minimal.",
  },
  {
    q: "How does Takhleeq verify submissions?",
    a: "Every salary submission is reviewed by a human before it's published. We look for consistency with the stated company, role, and experience level, and reject submissions that appear fabricated or inconsistent with market data.",
  },
  {
    q: "Is Takhleeq free to use?",
    a: "The first three salary entries on any company or role page are free to view. Full access requires submitting your own verified salary data — which keeps the database accurate and reciprocal.",
  },
  {
    q: "How is data anonymised?",
    a: "Submissions are never shown with identifying information. When a segment has fewer than 3 data points, it is suppressed entirely to protect individual privacy.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

function Cell({ value }: { value: CellValue }) {
  if (value === true) {
    return (
      <td className="px-4 py-4 text-center">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100">
          <Check className="w-3.5 h-3.5 text-emerald-700" strokeWidth={2.5} />
        </span>
      </td>
    );
  }
  if (value === false) {
    return (
      <td className="px-4 py-4 text-center">
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100">
          <X className="w-3.5 h-3.5 text-neutral-400" strokeWidth={2.5} />
        </span>
      </td>
    );
  }
  if (value === null) {
    return (
      <td className="px-4 py-4 text-center">
        <span className="inline-flex items-center justify-center w-6 h-6">
          <Minus className="w-3.5 h-3.5 text-neutral-300" strokeWidth={2} />
        </span>
      </td>
    );
  }
  return (
    <td className="px-4 py-4 text-center">
      <span className="text-xs font-medium text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-full whitespace-nowrap">
        {value}
      </span>
    </td>
  );
}

export default function ComparePage() {
  return (
    <div className="min-h-screen bg-[#f5f4ed] text-neutral-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }}
      />

      <SiteHeader />

      {/* ── Hero ── */}
      <section className="w-full pt-12 pb-10">
        <div className="mx-auto max-w-5xl px-6">
          <nav className="flex items-center gap-1.5 text-xs text-neutral-400 mb-4">
            <Link href="/" className="hover:text-neutral-700 transition-colors">home</Link>
            <span>/</span>
            <span className="text-neutral-600">compare</span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 mb-3">
            {SITE_NAME} vs Glassdoor vs Levels.fyi
          </h1>
          <p className="text-neutral-500 text-base max-w-2xl leading-relaxed">
            There are platforms that show salary data. Then there&apos;s one built specifically for Pakistani tech
            engineers. Here&apos;s what makes them different.
          </p>
        </div>
      </section>

      {/* ── Comparison Table ── */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-10">
        <div className="rounded-xl border border-neutral-200 overflow-hidden bg-[#fcfcfa]/40">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-neutral-200">
                  <th className="px-4 py-4 text-left text-xs font-semibold text-neutral-500 tracking-wide w-[45%]">
                    Feature
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-semibold tracking-wide min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-[#E4FF70] text-neutral-900 font-bold text-xs">
                        Takhleeq
                      </span>
                      <span className="text-neutral-400 font-normal">Pakistan-focused</span>
                    </div>
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-neutral-500 tracking-wide min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-semibold text-neutral-700">Glassdoor</span>
                      <span className="text-neutral-400 font-normal">US-centric</span>
                    </div>
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-neutral-500 tracking-wide min-w-[120px]">
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-semibold text-neutral-700">Levels.fyi</span>
                      <span className="text-neutral-400 font-normal">Big tech focus</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-neutral-100 last:border-0 ${
                      i % 2 === 0 ? "bg-transparent" : "bg-[#fcfcfa]/50"
                    }`}
                  >
                    <td className="px-4 py-4">
                      <p className="font-medium text-neutral-900 text-sm leading-snug">{row.feature}</p>
                      {row.description && (
                        <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">{row.description}</p>
                      )}
                    </td>
                    <Cell value={row.takhleeq} />
                    <Cell value={row.glassdoor} />
                    <Cell value={row.levelsfyi} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      
      </section>

      {/* ── CTA ── */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-16">
        <div className="rounded-xl border border-neutral-200 bg-[#fcfcfa]/80 px-6 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <p className="font-semibold text-neutral-900 text-base">
              Browse verified salaries across 45+ Pakistani tech companies
            </p>
            <p className="text-sm text-neutral-500 mt-1">
              See what engineers at Arbisoft, Systems Limited, Netsol, and others actually earn.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <Link
              href="/companies"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-700 transition-colors whitespace-nowrap"
            >
              Browse by company
            </Link>
            <Link
              href="/roles"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-neutral-200 text-neutral-700 text-sm font-medium hover:border-neutral-300 hover:bg-neutral-50 transition-colors whitespace-nowrap"
            >
              Browse by role
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-20">
        <h2 className="text-xl font-bold text-neutral-900 mb-6">Frequently Asked Questions</h2>
        <div className="space-y-3">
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

      <SiteFooter />
    </div>
  );
}
