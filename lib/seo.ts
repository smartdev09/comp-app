export type FaqItem = { question: string; answer: string };

type LevelBreakdown = { level: string; count: number; min: number; max: number };
type NamedBreakdown = { name: string; count: number; min: number; max: number };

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
      answer: `The highest verified ${roleName} salary on Takhleeq is ${fmt(maxSalary, currency)}, based on ${submissionWord(totalCount)}.`,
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

export function buildDatasetJsonLd({
  name,
  description,
  url,
  minValue,
  maxValue,
  count,
  lastUpdated,
  creatorName,
}: {
  name: string;
  description: string;
  url: string;
  minValue: number;
  maxValue: number;
  count: number;
  lastUpdated?: string;
  creatorName: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": ["Dataset", "WebPage"],
    name,
    description,
    url,
    isAccessibleForFree: false,
    hasPart: {
      "@type": "WebPageElement",
      isAccessibleForFree: false,
      cssSelector: ".gated-rows",
    },
    variableMeasured: [
      {
        "@type": "PropertyValue",
        name: "Monthly salary (PKR)",
        minValue,
        maxValue,
        unitText: "PKR",
        measurementTechnique: `Based on ${count} verified salary submissions`,
      },
    ],
    ...(lastUpdated ? { dateModified: lastUpdated } : {}),
    creator: { "@type": "Organization", name: creatorName },
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; url?: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

// Aggregate helpers
type SubRow = { salary_amount: number; level: string; currency?: string };

export function computeAggregates(submissions: SubRow[]) {
  if (submissions.length === 0) return null;
  const amounts = submissions.map((s) => s.salary_amount);
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;

  // Pick the most frequently occurring currency; fall back to PKR
  const currencyCount = new Map<string, number>();
  for (const s of submissions) {
    const c = s.currency ?? "PKR";
    currencyCount.set(c, (currencyCount.get(c) ?? 0) + 1);
  }
  const currency = [...currencyCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "PKR";

  return { count: submissions.length, min, max, avg, currency };
}

export function computeLevelBreakdown(submissions: SubRow[]): LevelBreakdown[] {
  const map = new Map<string, number[]>();
  for (const s of submissions) {
    const arr = map.get(s.level) ?? [];
    arr.push(s.salary_amount);
    map.set(s.level, arr);
  }
  const order = ["junior", "mid", "senior", "staff", "principal"];
  return order
    .filter((l) => map.has(l))
    .map((l) => {
      const amounts = map.get(l)!;
      return {
        level: l,
        count: amounts.length,
        min: Math.min(...amounts),
        max: Math.max(...amounts),
      };
    });
}

export function computeNamedBreakdown(
  submissions: (SubRow & { name: string })[],
): NamedBreakdown[] {
  const map = new Map<string, number[]>();
  for (const s of submissions) {
    const arr = map.get(s.name) ?? [];
    arr.push(s.salary_amount);
    map.set(s.name, arr);
  }
  return [...map.entries()]
    .map(([name, amounts]) => ({
      name,
      count: amounts.length,
      min: Math.min(...amounts),
      max: Math.max(...amounts),
    }))
    .sort((a, b) => b.count - a.count);
}
