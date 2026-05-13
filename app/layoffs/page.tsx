import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL } from "@/lib/brand";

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

type Layoff = {
  company: string;
  date: string | null;
  percent: string | null;
  industry: string;
  source: string | null;
  notes: string | null;
};

const LAYOFFS: Layoff[] = [
  {
    company: "TX Dynamics",
    date: "May, 2026",
    percent: "30-40%",
    industry: "services",
    source: "https://www.linkedin.com/posts/yahya10shoaib_𝗦𝗮𝗱-𝗻𝗲𝘄𝘀-𝗳𝗿𝗼𝗺-𝗮-𝗽𝗹𝗮𝗰𝗲-𝗜-activity-7458557861145513984-imWQ/?utm_source=share&utm_medium=member_ios&rcm=ACoAAB-RScMBLfcyF0bkYOZlZGz2kpc8PIdtXdI",
    notes: "",
  },

  {
    company: "careem",
    date: "may, 2026",
    percent: null,
    industry: "logistics",
    source: "https://en.dailypakistan.com.pk/05-May-2026/careem-layoffs-intensify-after-exit-from-ride-hailing-services-in-pakistan",
    notes: "",
  },
  {
    company: "eworx international",
    date: "feb 27, 2026",
    percent: "40%",
    industry: "services",
    source: "anonymous and verified",
    notes: "due of losing key projects, resulting in lack of funds to sustain employees.",
  },
  {
    company: "sadapay",
    date: "jul 12, 2024",
    percent: "30%",
    industry: "finance",
    source:
      "https://www.crowdfundinsider.com/2024/07/227287-fintech-sadapay-has-reportedly-announced-layoffs-while-citing-cost-cutting-measures-after-acquisition-equity-injection/",
    notes: null,
  },
  {
    company: "dastgyr",
    date: "jan 12, 2024",
    percent: "80%",
    industry: "retail",
    source: "https://wetalkstartups.com/2024/01/dastgyr-has-reportedly-laid-off-80-workforce/",
    notes: null,
  },
  {
    company: "airlift",
    date: "jul 12, 2022",
    percent: "100%",
    industry: "logistics",
    source: "https://techcrunch.com/2022/07/12/airlift-shutdown/",
    notes: "full shutdown",
  },
  {
    company: "truck it in",
    date: "jun 1, 2022",
    percent: "30%",
    industry: "logistics",
    source:
      "https://techx.pk/truck-it-in-follows-the-airlift-and-swvl-path-laying-off-around-30-of-its-workforce/",
    notes: null,
  },
  {
    company: "airlift",
    date: "may 25, 2022",
    percent: "31%",
    industry: "logistics",
    source:
      "https://profit.pakistantoday.com.pk/2022/05/25/airlift-closes-down-operations-in-south-africa-smaller-cities-in-pakistan-amidst-global-downturn/",
    notes: "closed south africa & smaller city operations",
  },
  {
    company: "daraz",
    date: "feb 6, 2022",
    percent: "11%",
    industry: "ecommerce",
    source:
      "https://propakistani.pk/2023/02/06/daraz-to-layoff-11-workforce-due-to-extremely-difficult-market-conditions/",
    notes: null,
  },
  {
    company: "arbisoft",
    date: null,
    percent: null,
    industry: "services",
    source: null,
    notes: "~500 employees laid off; source is anonymous. a year and half ago, they were at 1200 employees. currently, at ~700.",
  },
  {
    company: "affinitii",
    date: "2024",
    percent: null,
    industry: "services",
    source: null,
    notes: "~660 employees laid off globally; exact count not disclosed by company",
  },
  {
    company: "vartana",
    date: "2024",
    percent: "100%",
    industry: "services",
    source: null,
    notes: "acquired by capchase; entire staff laid off",
  },
  {
    company: "slashnext",
    date: "2024",
    percent: "100%",
    industry: "services",
    source: null,
    notes: "acquired by varonis; entire staff laid off",
  },
];

const FAQS = [
  {
    q: "which pakistani startup had the biggest layoffs?",
    a: "airlift executed the largest layoffs in pakistani startup history — first cutting 31% of staff in may 2022 before shutting down entirely in july 2022. dastgyr cut 80% of its workforce in january 2024.",
  },
  {
    q: "how many layoff events have been tracked in pakistan?",
    a: `${LAYOFFS.length} layoff events are currently tracked on this page. the list is community-sourced and updated as new information becomes available.`,
  },
  {
    q: "what industries in pakistan have seen the most layoffs?",
    a: "logistics startups (airlift, truck it in) and services/tech companies have seen the highest layoff counts. finance and ecommerce have also been affected.",
  },
  {
    q: "why did airlift shut down?",
    a: "airlift cited the global economic downturn and inability to raise further funding in a difficult macro environment. the company first retrenched in may 2022 before shutting down completely in july 2022.",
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

export default function LayoffsPage() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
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
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 pb-16 flex-1">
        <div className="rounded-xl border border-neutral-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200">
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
                    className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-xs text-neutral-300 tabular-nums">{i + 1}</td>
                    <td className="px-4 py-3 font-semibold text-neutral-900 whitespace-nowrap">
                      {row.company}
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
                      {row.source ? (
                        <Link
                          href={row.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 transition-colors max-w-[160px]"
                        >
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{sourceHostname(row.source)}</span>
                        </Link>
                      ) : (
                        <span className="text-neutral-300 text-xs">—</span>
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

        <p className="mt-4 text-xs text-neutral-400">
          know of a layoff not listed here?{" "}
          <Link
            href="/submit"
            className="underline underline-offset-2 hover:text-neutral-700 transition-colors"
          >
            submit anonymously
          </Link>
        </p>

        {/* FAQ section */}
        <section className="mt-16">
          <h2 className="text-xl font-bold text-neutral-900 mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-neutral-200 px-5 py-4"
              >
                <p className="text-sm font-semibold text-neutral-900">{faq.q}</p>
                <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </section>

      <SiteFooter />
    </div>
  );
}
