// ─── Types ───────────────────────────────────────────────────────────────────

export type SalaryTableVariant = "home" | "company" | "role";

// k-anonymity thresholds
export const ANON_THRESHOLD = 3;
export const GENERIC_COMPANY_LABEL = "mid tier company";
export const GENERIC_ROLE_LABEL = "software engineer";

/**
 * Pre-computed count maps used to apply k-anonymity masking in processRawRow.
 * Plain Records (not Map) so they survive unstable_cache serialization.
 */
export type AnonymityMaps = {
  /** key: `${company_id}` → count of approved submissions */
  company: Record<string, number>;
  /** key: `${company_id}:${title}` → count of approved submissions */
  role: Record<string, number>;
};

export function buildAnonymityMaps(
  rows: Array<{ company_id?: string | null; title: string }>,
): AnonymityMaps {
  const company: Record<string, number> = {};
  const role: Record<string, number> = {};
  for (const row of rows) {
    if (!row.company_id) continue;
    company[row.company_id] = (company[row.company_id] ?? 0) + 1;
    const rk = `${row.company_id}:${row.title}`;
    role[rk] = (role[rk] ?? 0) + 1;
  }
  return { company, role };
}

export type ProcessedRow = {
  id: string;
  title: string;
  level: string;
  city: string;
  work_type: string;
  salary_amount: number;
  currency: string;
  // optional — not present in all page queries
  submission_type?: string;
  years_experience?: number | null;
  offer_date?: string | null;
  company_id?: string | null;
  role_id?: string | null;
  // pre-processed company info (home / role variants)
  companyName?: string;
  companySlug?: string | null;
  logoUrl?: string | null;
  initials?: string;
};

// ─── Labels ──────────────────────────────────────────────────────────────────

export const LEVEL_LABEL: Record<string, string> = {
  junior: "Junior",
  mid: "Mid",
  senior: "Senior",
  staff: "Staff",
  principal: "Principal",
};

export const WORK_TYPE_LABEL: Record<string, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-site",
};

export const SUBMISSION_TYPE_LABEL: Record<string, string> = {
  current_salary: "Current salary",
  new_offer: "New offer",
  salary_increase: "Salary increase",
};

export const TYPE_BADGE: Record<string, string> = {
  current_salary: "bg-neutral-100 text-neutral-500",
  new_offer: "bg-[#E4FF70] text-neutral-800",
  salary_increase: "bg-emerald-100 text-emerald-700",
};

export const TYPE_STYLES: Record<string, string> = {
  current_salary: "text-neutral-400",
  new_offer: "text-neutral-900 font-semibold",
  salary_increase: "text-neutral-900 font-semibold",
};

// ─── Formatters ───────────────────────────────────────────────────────────────

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatSalary(amount: number): string {
  return amount.toLocaleString("en-PK", { maximumFractionDigits: 0 });
}

export function formatOfferDate(date: string | null | undefined): string | null {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-PK", { month: "short", year: "numeric" });
}

export function formatYearsExp(years: number): string {
  const totalMonths = Math.round(years * 12);
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  if (y === 0) return `${m}mo`;
  if (m === 0) return `${y}yr`;
  return `${y}yr ${m}mo`;
}

// ─── Row preprocessor ────────────────────────────────────────────────────────

type RawCompanyJoin = {
  canonical_name?: string;
  logo_r2_key?: string | null;
  slug?: string | null;
} | null;

type RawRowWithCompany = {
  id: string;
  title: string;
  level: string;
  city: string;
  work_type: string;
  salary_amount: number;
  currency: string;
  submission_type?: string;
  years_experience?: number | null;
  offer_date?: string | null;
  company_id?: string | null;
  role_id?: string | null;
  company_raw?: string | null;
  companies?: RawCompanyJoin | RawCompanyJoin[];
};

export function processRawRow(
  row: RawRowWithCompany,
  r2PublicUrl: string,
  anonMaps?: AnonymityMaps,
): ProcessedRow {
  const company = Array.isArray(row.companies) ? row.companies[0] : row.companies;
  const rawCompanyName = company?.canonical_name ?? row.company_raw ?? "—";
  const rawLogoUrl = company?.logo_r2_key
    ? `${r2PublicUrl}/${company.logo_r2_key}`
    : null;

  // k-anonymity: hide company identity until ≥ ANON_THRESHOLD submissions share the same company
  const companyCount = row.company_id && anonMaps ? (anonMaps.company[row.company_id] ?? 0) : Infinity;
  const showCompany = companyCount >= ANON_THRESHOLD;

  // k-anonymity: hide specific title until ≥ ANON_THRESHOLD submissions share company + title
  const rk = row.company_id ? `${row.company_id}:${row.title}` : null;
  const roleCount = rk && anonMaps ? (anonMaps.role[rk] ?? 0) : Infinity;
  const showTitle = roleCount >= ANON_THRESHOLD;

  const companyName = showCompany ? rawCompanyName : GENERIC_COMPANY_LABEL;
  const title = showTitle ? row.title : GENERIC_ROLE_LABEL;

  return {
    id: row.id,
    title,
    level: row.level,
    city: row.city,
    work_type: row.work_type,
    salary_amount: row.salary_amount,
    currency: row.currency,
    submission_type: row.submission_type,
    years_experience: row.years_experience,
    offer_date: row.offer_date,
    company_id: row.company_id,
    role_id: row.role_id,
    companyName,
    companySlug: showCompany ? (company?.slug ?? null) : null,
    logoUrl: showCompany ? rawLogoUrl : null,
    initials: getInitials(companyName),
  };
}
