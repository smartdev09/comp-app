// ─── Types ───────────────────────────────────────────────────────────────────

export type SalaryTableVariant = "home" | "company" | "role";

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
  current_salary: "Current Salary",
  new_offer: "New Offer",
  salary_increase: "Salary Increase",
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
  company_id?: string | null;
  role_id?: string | null;
  company_raw?: string | null;
  companies?: RawCompanyJoin | RawCompanyJoin[];
};

export function processRawRow(
  row: RawRowWithCompany,
  r2PublicUrl: string,
): ProcessedRow {
  const company = Array.isArray(row.companies) ? row.companies[0] : row.companies;
  const companyName = company?.canonical_name ?? row.company_raw ?? "—";
  const logoUrl = company?.logo_r2_key
    ? `${r2PublicUrl}/${company.logo_r2_key}`
    : null;
  return {
    id: row.id,
    title: row.title,
    level: row.level,
    city: row.city,
    work_type: row.work_type,
    salary_amount: row.salary_amount,
    currency: row.currency,
    submission_type: row.submission_type,
    years_experience: row.years_experience,
    company_id: row.company_id,
    role_id: row.role_id,
    companyName,
    companySlug: company?.slug ?? null,
    logoUrl,
    initials: getInitials(companyName),
  };
}
