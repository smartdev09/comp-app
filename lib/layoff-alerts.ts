import type { Layoff } from "@/lib/layoffs-data";

/** Stable identifier for a layoff entry (LAYOFFS has no ids). */
export function layoffKey(layoff: Pick<Layoff, "company" | "date">): string {
  return `${layoff.company.trim().toLowerCase()}|${(layoff.date ?? "").trim().toLowerCase()}`;
}

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254) return null;
  // Deliberately simple: one @, no spaces, a dot in the domain.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Trimmed string within maxLen, or null if empty/not a string/too long. */
export function cleanText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value || value.length > maxLen) return null;
  return value;
}

/** http(s) URL within 500 chars, or null. */
export function cleanUrl(raw: unknown): string | null {
  const value = cleanText(raw, 500);
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Max size for a layoff report upload (stays under Vercel's 4.5 MB request limit). */
export const MAX_EVIDENCE_BYTES = 4 * 1024 * 1024;

/**
 * Identify an upload by its first bytes, not its name or claimed type.
 * Returns the extension for PDF / JPEG / PNG, otherwise null.
 */
export function sniffEvidenceType(bytes: Uint8Array): "pdf" | "jpg" | "png" | null {
  const starts = (sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts([0x25, 0x50, 0x44, 0x46])) return "pdf"; // %PDF
  if (starts([0xff, 0xd8, 0xff])) return "jpg";
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  return null;
}

/** Lowercase, alphanumerics only: "Truck It In" → "truckitin". */
export function normalizeCompanyName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Map normalized company name → slug, for companies that have approved
 * salary data. Matches canonical names and aliases.
 */
export function buildCompanySlugIndex(
  companies: { id: string; slug: string; canonical_name: string; aliases: string[] | null }[],
  companyIdsWithSalaries: Set<string>,
): Record<string, string> {
  const index: Record<string, string> = {};
  for (const c of companies) {
    if (!companyIdsWithSalaries.has(c.id)) continue;
    for (const name of [c.canonical_name, ...(c.aliases ?? [])]) {
      const key = normalizeCompanyName(name);
      if (key && !(key in index)) index[key] = c.slug;
    }
  }
  return index;
}

/** Minimum gap before re-sending a confirmation email to the same address. */
export const CONFIRMATION_RESEND_COOLDOWN_MS = 10 * 60 * 1000;
