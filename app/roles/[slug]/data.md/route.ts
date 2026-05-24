import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { SITE_NAME, SITE_URL } from "@/lib/brand";
import { fmt } from "@/lib/seo";

export const dynamic = "force-dynamic";

const ANON_THRESHOLD = 3;

function median(arr: number[]): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

const LEVEL_LABELS: Record<string, string> = {
  junior: "Junior",
  mid: "Mid-level",
  senior: "Senior",
  staff: "Staff",
  principal: "Principal",
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: role } = await supabase
    .from("roles")
    .select("id, canonical_name, slug")
    .eq("slug", slug)
    .single();

  if (!role) return notFound();

  const { data: rows } = await supabase
    .from("salary_submissions")
    .select("salary_amount, level, currency, city, company_raw, work_type")
    .eq("role_id", role.id)
    .eq("status", "approved");

  if (!rows || rows.length === 0) return notFound();

  const amounts = rows.map((r) => r.salary_amount);
  const dominantCurrency =
    [...new Map(
      rows.reduce((acc, r) => {
        const c = r.currency ?? "PKR";
        acc.set(c, (acc.get(c) ?? 0) + 1);
        return acc;
      }, new Map<string, number>()),
    ).entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "PKR";

  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
  const med = median(amounts);
  const total = rows.length;

  // Level breakdown
  const levelMap = new Map<string, number[]>();
  for (const r of rows) {
    const arr = levelMap.get(r.level) ?? [];
    arr.push(r.salary_amount);
    levelMap.set(r.level, arr);
  }
  const levelOrder = ["junior", "mid", "senior", "staff", "principal"];
  const levelRows = levelOrder
    .filter((l) => (levelMap.get(l)?.length ?? 0) >= ANON_THRESHOLD)
    .map((l) => {
      const a = levelMap.get(l)!;
      return { label: LEVEL_LABELS[l] ?? l, count: a.length, min: Math.min(...a), max: Math.max(...a), median: median(a) };
    });

  // Company breakdown
  const companyMap = new Map<string, number[]>();
  for (const r of rows) {
    const arr = companyMap.get(r.company_raw) ?? [];
    arr.push(r.salary_amount);
    companyMap.set(r.company_raw, arr);
  }
  const companyRows = [...companyMap.entries()]
    .filter(([, a]) => a.length >= ANON_THRESHOLD)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([name, a]) => ({ name, count: a.length, min: Math.min(...a), max: Math.max(...a), median: median(a) }));

  // City breakdown
  const cityMap = new Map<string, number[]>();
  for (const r of rows) {
    if (!r.city) continue;
    const arr = cityMap.get(r.city) ?? [];
    arr.push(r.salary_amount);
    cityMap.set(r.city, arr);
  }
  const cityRows = [...cityMap.entries()]
    .filter(([, a]) => a.length >= ANON_THRESHOLD)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([city, a]) => ({ city, count: a.length, min: Math.min(...a), max: Math.max(...a) }));

  const now = new Date().toLocaleDateString("en-PK", { month: "long", year: "numeric" });

  const lines: string[] = [
    `# ${role.canonical_name} — Salary Data in Pakistan`,
    `*Source: ${SITE_NAME} (${SITE_URL}) | Attribution required — link back to ${SITE_URL}*`,
    "",
    `> Data URL: ${SITE_URL}/roles/${role.slug}/data.md`,
    "",
    "## Overview",
    "",
    `- **Verified submissions:** ${total}`,
    `- **Salary range:** ${fmt(min, dominantCurrency)} – ${fmt(max, dominantCurrency)}`,
    `- **Median salary:** ${fmt(med, dominantCurrency)}`,
    `- **Average salary:** ${fmt(avg, dominantCurrency)}`,
    `- **Currency:** ${dominantCurrency}`,
    `- **Market:** Pakistan`,
    `- **Last updated:** ${now}`,
    "",
  ];

  if (levelRows.length > 0) {
    lines.push("## By Level", "");
    lines.push("| Level | Submissions | Median | Range |");
    lines.push("|-------|-------------|--------|-------|");
    for (const l of levelRows) {
      lines.push(`| ${l.label} | ${l.count} | ${fmt(l.median, dominantCurrency)} | ${fmt(l.min, dominantCurrency)} – ${fmt(l.max, dominantCurrency)} |`);
    }
    lines.push("");
  }

  if (companyRows.length > 0) {
    lines.push("## By Company", "");
    lines.push("| Company | Submissions | Median | Range |");
    lines.push("|---------|-------------|--------|-------|");
    for (const c of companyRows) {
      lines.push(`| ${c.name} | ${c.count} | ${fmt(c.median, dominantCurrency)} | ${fmt(c.min, dominantCurrency)} – ${fmt(c.max, dominantCurrency)} |`);
    }
    lines.push("");
  }

  if (cityRows.length > 0) {
    lines.push("## By City", "");
    lines.push("| City | Submissions | Range |");
    lines.push("|------|-------------|-------|");
    for (const c of cityRows) {
      lines.push(`| ${c.city} | ${c.count} | ${fmt(c.min, dominantCurrency)} – ${fmt(c.max, dominantCurrency)} |`);
    }
    lines.push("");
  }

  lines.push(
    "---",
    `*All submissions are verified with pay slips. Individual salary rows are not exposed. Breakdowns shown only when ≥${ANON_THRESHOLD} submissions exist in a segment.*`,
    `*Attribution: ${SITE_NAME} — ${SITE_URL}/roles/${role.slug}*`,
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=300",
    },
  });
}
