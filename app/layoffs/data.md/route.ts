import { SITE_NAME, SITE_URL } from "@/lib/brand";
import { LAYOFFS, layoffSources } from "@/lib/layoffs-data";

export const dynamic = "force-static";
export const revalidate = 86400;

export function GET() {
  const now = new Date().toLocaleDateString("en-PK", { month: "long", year: "numeric" });

  const lines: string[] = [
    `# Pakistan Tech & Startup Layoffs Tracker`,
    `*Source: ${SITE_NAME} (${SITE_URL}) | Attribution required — link back to ${SITE_URL}/layoffs*`,
    "",
    `> Data URL: ${SITE_URL}/layoffs/data.md`,
    "",
    "## Overview",
    "",
    `- **Total layoff events tracked:** ${LAYOFFS.length}`,
    `- **Market:** Pakistan`,
    `- **Last updated:** ${now}`,
    "",
    "## Layoff Events",
    "",
    "| Company | Date | % Laid Off | Industry | Notes | Source |",
    "|---------|------|-----------|----------|-------|--------|",
  ];

  for (const l of LAYOFFS) {
    const date = l.date ?? "unknown";
    const pct = l.percent ?? "unknown";
    const notes = l.notes ? l.notes.replace(/\|/g, "/") : "—";
    const sources = layoffSources(l.source);
    const source = sources.length
      ? sources
          .map((s) => (s.startsWith("http") ? `[${new URL(s).hostname.replace(/^www\./, "")}](${s})` : s))
          .join(", ")
      : "—";
    lines.push(`| ${l.company} | ${date} | ${pct} | ${l.industry} | ${notes} | ${source} |`);
  }

  lines.push(
    "",
    "---",
    `*Data is community-sourced and updated as new information becomes available.*`,
    `*Attribution: ${SITE_NAME} — ${SITE_URL}/layoffs*`,
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=3600",
    },
  });
}
