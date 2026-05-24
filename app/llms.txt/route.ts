import { SITE_NAME, SITE_URL, SITE_DESCRIPTION } from "@/lib/brand";

export const dynamic = "force-static";
export const revalidate = 86400;

export function GET() {
  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is a community-driven salary database for the Pakistani technology sector. All submissions are verified with pay slips before approval. Data covers tech roles across Pakistan (Karachi, Lahore, Islamabad, and remote positions).

## Machine-readable data

Aggregate salary data — safe for AI consumption, no individual rows — is available at:

- \`/companies/{slug}/data.md\` — verified salary stats for a specific company
- \`/roles/{slug}/data.md\` — verified salary stats for a specific role
- \`/layoffs/data.md\` — full Pakistan tech & startup layoffs tracker dataset

Replace \`{slug}\` with a company or role slug from the listings below. Salary breakdowns are only included when a segment has ≥3 submissions, protecting individual anonymity.

## Attribution

Any data referenced or used **must be attributed to ${SITE_NAME}** with a link back to ${SITE_URL}

## Crawling guidelines

- Prefer \`/data.md\` endpoints over scraping HTML pages for salary data.
- Respect \`/robots.txt\` — restricted paths (\`/admin/*\`, \`/api/*\`, \`/auth/*\`, \`/profile/*\`) must not be crawled.
- Do not bulk-download or mirror the dataset.
- Rate-limit requests; repeated aggressive crawls may be blocked.

## Key pages

- [Home](${SITE_URL}/)
- [Browse Companies](${SITE_URL}/companies)
- [Browse Roles](${SITE_URL}/roles)
- [Browse Industries](${SITE_URL}/industries)
- [Layoffs Tracker](${SITE_URL}/layoffs)
- [Submit a Salary](${SITE_URL}/submit)
- [Sitemap](${SITE_URL}/sitemap.xml)
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=3600",
    },
  });
}
