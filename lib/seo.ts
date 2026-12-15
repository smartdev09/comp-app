import { SITE_NAME, SITE_URL } from "@/lib/brand";
import { toPKR } from "@/lib/exchange-rates";

export type FaqItem = { question: string; answer: string };

/**
 * Serialize JSON-LD for a server-rendered <script type="application/ld+json">.
 * Escapes "<" so user-supplied text (company/role names) can't close the
 * script tag and inject HTML. JSON parsers read < back as "<".
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

type LevelBreakdown = { level: string; count: number; min: number; max: number; median: number };
type NamedBreakdown = { name: string; count: number; min: number; max: number; median: number };

const MIN_THRESHOLD = 3;
const HIGH_THRESHOLD = 5;

const LEVEL_LABELS: Record<string, string> = {
  junior: "Junior",
  mid: "Mid-level",
  senior: "Senior",
  staff: "Staff",
  principal: "Principal",
};

export function fmt(amount: number, currency = "PKR"): string {
  return `${currency} ${Math.round(amount).toLocaleString("en-PK")}`;
}

function submissionWord(n: number) {
  return `${n} verified ${n === 1 ? "submission" : "submissions"}`;
}

export function generateCompanyFaqs(
  companyName: string,
  totalCount: number,
  minSalary: number,
  maxSalary: number,
  levelBreakdown: LevelBreakdown[],
  roleBreakdown: NamedBreakdown[],
  cityBreakdown: NamedBreakdown[],
  currency = "PKR",
): FaqItem[] {
  const faqs: FaqItem[] = [];

  faqs.push({
    question: `What is the salary range at ${companyName}?`,
    answer: `Employees at ${companyName} earn between ${fmt(minSalary, currency)} and ${fmt(maxSalary, currency)}, based on ${submissionWord(totalCount)}.`,
  });

  for (const l of levelBreakdown) {
    if (l.count < MIN_THRESHOLD) continue;
    const label = LEVEL_LABELS[l.level] ?? l.level;
    faqs.push({
      question: `What do ${label} employees at ${companyName} earn?`,
      answer: `${label} employees at ${companyName} earn between ${fmt(l.min, currency)} and ${fmt(l.max, currency)}, based on ${submissionWord(l.count)}.`,
    });
  }

  for (const r of roleBreakdown) {
    if (r.count < MIN_THRESHOLD) continue;
    faqs.push({
      question: `What does ${companyName} pay ${r.name}s?`,
      answer: `${r.name}s at ${companyName} earn between ${fmt(r.min, currency)} and ${fmt(r.max, currency)}, based on ${submissionWord(r.count)}.`,
    });
  }

  for (const c of cityBreakdown) {
    if (c.count < MIN_THRESHOLD) continue;
    faqs.push({
      question: `What do employees at ${companyName} earn in ${c.name}?`,
      answer: `Employees at ${companyName} in ${c.name} earn between ${fmt(c.min, currency)} and ${fmt(c.max, currency)}, based on ${submissionWord(c.count)}.`,
    });
  }

  return faqs;
}

export function generateRoleFaqs(
  roleName: string,
  totalCount: number,
  minSalary: number,
  maxSalary: number,
  levelBreakdown: LevelBreakdown[],
  companyBreakdown: NamedBreakdown[],
  cityBreakdown: NamedBreakdown[],
  currency = "PKR",
): FaqItem[] {
  const faqs: FaqItem[] = [];

  faqs.push({
    question: `What is the ${roleName} salary range in Pakistan?`,
    answer: `${roleName}s in Pakistan earn between ${fmt(minSalary, currency)} and ${fmt(maxSalary, currency)}, based on ${submissionWord(totalCount)}.`,
  });

  for (const l of levelBreakdown) {
    if (l.count < MIN_THRESHOLD) continue;
    const label = LEVEL_LABELS[l.level] ?? l.level;
    faqs.push({
      question: `What do ${label} ${roleName}s earn in Pakistan?`,
      answer: `${label} ${roleName}s in Pakistan earn between ${fmt(l.min, currency)} and ${fmt(l.max, currency)}, based on ${submissionWord(l.count)}.`,
    });
  }

  for (const c of companyBreakdown) {
    if (c.count < MIN_THRESHOLD) continue;
    faqs.push({
      question: `What does ${c.name} pay ${roleName}s?`,
      answer: `${roleName}s at ${c.name} earn between ${fmt(c.min, currency)} and ${fmt(c.max, currency)}, based on ${submissionWord(c.count)}.`,
    });
  }

  for (const city of cityBreakdown) {
    if (city.count < MIN_THRESHOLD) continue;
    faqs.push({
      question: `What is the ${roleName} salary in ${city.name}?`,
      answer: `${roleName}s in ${city.name} earn between ${fmt(city.min, currency)} and ${fmt(city.max, currency)}, based on ${submissionWord(city.count)}.`,
    });
  }

  if (totalCount >= HIGH_THRESHOLD) {
    faqs.push({
      question: `What is the highest reported ${roleName} salary in Pakistan?`,
      answer: `The highest verified ${roleName} salary on ${SITE_NAME} is ${fmt(maxSalary, currency)}, based on ${submissionWord(totalCount)}.`,
    });
  }

  return faqs;
}

export function generateIndustryFaqs(
  industryName: string,
  totalCount: number,
  minSalary: number,
  maxSalary: number,
  levelBreakdown: LevelBreakdown[],
  roleBreakdown: NamedBreakdown[],
  companyBreakdown: NamedBreakdown[],
  currency = "PKR",
): FaqItem[] {
  const faqs: FaqItem[] = [];

  faqs.push({
    question: `What is the average salary in ${industryName} in Pakistan?`,
    answer: `Employees in ${industryName} companies in Pakistan earn between ${fmt(minSalary, currency)} and ${fmt(maxSalary, currency)}, based on ${submissionWord(totalCount)}.`,
  });

  for (const r of roleBreakdown) {
    if (r.count < MIN_THRESHOLD) continue;
    faqs.push({
      question: `What do ${r.name}s earn in ${industryName} in Pakistan?`,
      answer: `${r.name}s in ${industryName} companies earn between ${fmt(r.min, currency)} and ${fmt(r.max, currency)}, based on ${submissionWord(r.count)}.`,
    });
  }

  for (const l of levelBreakdown) {
    if (l.count < MIN_THRESHOLD) continue;
    const label = LEVEL_LABELS[l.level] ?? l.level;
    faqs.push({
      question: `What do ${label} employees earn in ${industryName} in Pakistan?`,
      answer: `${label} employees in ${industryName} companies earn between ${fmt(l.min, currency)} and ${fmt(l.max, currency)}, based on ${submissionWord(l.count)}.`,
    });
  }

  if (companyBreakdown.length >= 2) {
    const top = [...companyBreakdown].sort((a, b) => b.max - a.max)[0];
    if (top) {
      faqs.push({
        question: `Which ${industryName} company pays the most in Pakistan?`,
        answer: `Among verified submissions, ${top.name} reports the highest salaries in ${industryName}, with a range of ${fmt(top.min, currency)}–${fmt(top.max, currency)}.`,
      });
    }
  }

  return faqs;
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Breadcrumb trail; give crumbs from the homepage down, each with an absolute URL. */
export function buildBreadcrumbJsonLd(crumbs: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  };
}

/**
 * Dataset markup for a salary landing page. When `gated` is true the rows in
 * `.gated-rows` are marked as not free, so Google treats the lock as a paywall
 * rather than cloaking.
 */
export function buildDatasetJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  keywords: string[];
  gated: boolean;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    keywords: opts.keywords,
    creator: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    spatialCoverage: { "@type": "Place", name: "Pakistan" },
    isAccessibleForFree: !opts.gated,
    ...(opts.gated && {
      hasPart: {
        "@type": "WebPageElement",
        isAccessibleForFree: false,
        cssSelector: ".gated-rows",
      },
    }),
  };
}

// Aggregate helpers
type SubRow = { salary_amount: number; level: string; currency?: string };

function medianOf(sorted: number[]): number {
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

/**
 * All amounts are normalised to PKR before computing stats so that mixed-
 * currency submissions (PKR / USD / EUR) produce correct aggregates.
 * `hasConversion` is true when at least one submission was not in PKR.
 */
export function computeAggregates(submissions: SubRow[]) {
  if (submissions.length === 0) return null;
  const normalized = submissions.map((s) => toPKR(s.salary_amount, s.currency ?? "PKR"));
  const sorted = [...normalized].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const avg = normalized.reduce((a, b) => a + b, 0) / normalized.length;
  const median = medianOf(sorted);
  const hasConversion = submissions.some((s) => s.currency && s.currency !== "PKR");

  return { count: submissions.length, min, max, avg, median, currency: "PKR", hasConversion };
}

export function computeLevelBreakdown(submissions: SubRow[]): LevelBreakdown[] {
  const map = new Map<string, number[]>();
  for (const s of submissions) {
    const norm = toPKR(s.salary_amount, s.currency ?? "PKR");
    const arr = map.get(s.level) ?? [];
    arr.push(norm);
    map.set(s.level, arr);
  }
  const order = ["junior", "mid", "senior", "staff", "principal"];
  return order
    .filter((l) => map.has(l))
    .map((l) => {
      const sorted = [...map.get(l)!].sort((a, b) => a - b);
      return {
        level: l,
        count: sorted.length,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        median: medianOf(sorted),
      };
    });
}

export function computeNamedBreakdown(
  submissions: (SubRow & { name: string })[],
): NamedBreakdown[] {
  const map = new Map<string, number[]>();
  for (const s of submissions) {
    const norm = toPKR(s.salary_amount, s.currency ?? "PKR");
    const arr = map.get(s.name) ?? [];
    arr.push(norm);
    map.set(s.name, arr);
  }
  return [...map.entries()]
    .map(([name, amounts]) => {
      const sorted = [...amounts].sort((a, b) => a - b);
      return {
        name,
        count: sorted.length,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        median: medianOf(sorted),
      };
    })
    .sort((a, b) => b.count - a.count);
}
