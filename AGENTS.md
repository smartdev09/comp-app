# Takhleeq — Agent Guide

Takhleeq is a verified salary database for the Pakistani tech market (Next.js App Router + Supabase). The full SEO strategy is in `SEO.md`. This file captures the architectural decisions and patterns every agent must preserve.

---

## Tech stack

- **Framework:** Next.js App Router (TypeScript)
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **Styling:** Tailwind CSS
- **Image CDN:** Cloudflare R2 (`NEXT_PUBLIC_R2_PUBLIC_URL`)
- **Middleware:** `lib/supabase/proxy.ts` (NOT `middleware.ts` — that convention is deprecated in this project)

---

## SEO architecture — three-tier landing pages

```
/industries/[slug]   ←→   /companies/[slug]   ←→   /roles/[slug]
```

Each tier links to the other two, forming a fully connected internal link graph. Every public page must be reachable without auth and included in `app/sitemap.ts`.

Key files:
- `lib/seo.ts` — all SEO helpers: `computeAggregates`, `buildFaqJsonLd`, `buildDatasetJsonLd`, `buildBreadcrumbJsonLd`, `fmt`, FAQ generators
- `lib/brand.ts` — `SITE_NAME`, `SITE_URL`, `SITE_DESCRIPTION`
- `app/sitemap.ts` — dynamic sitemap, revalidates every hour
- `app/robots.ts` — crawler rules

---

## Content gating — server-side cookie approach

Gate decisions are **server-side only** via `lib/gate.ts → checkUserAccess()`. This reads the Supabase session cookie and checks for an approved submission. Google always crawls without cookies and gets the public view — no SEO impact.

### Pattern for all three landing pages

```ts
// unstable_cache wraps the heavy Supabase query (revalidate: 3600)
const getCachedSubmissions = unstable_cache(
  async (id: string) => { /* createAdminClient() query */ },
  ["cache-key"],
  { revalidate: 3600, tags: ["submissions"] },
);

// In the page Server Component:
const [submissions, hasAccess] = await Promise.all([
  getCachedSubmissions(entity.id),
  checkUserAccess(),
]);

const visibleRows = hasAccess ? submissions : submissions.slice(0, 3);
const lockedRows  = hasAccess ? [] : submissions.slice(3);
```

**Do NOT add `export const revalidate` to these pages** — it conflicts with `cookies()`. Caching is handled per-query by `unstable_cache`.

---

## Suppression floor

| Submission count | Behavior |
|---|---|
| 0 | `notFound()` — 404, page removed from sitemap on next revalidation |
| 1–4 | Rendered but `robots: { index: false, follow: true }` |
| ≥5 | Fully indexed: `noarchive: true, max-snippet: 160, max-image-preview: "large"` |

---

## JSON-LD — required on every landing page

Render JSON-LD as a plain, server-rendered `<script type="application/ld+json">` and serialize it with `jsonLd()` from `lib/seo.ts`. **Never use `next/script` for JSON-LD**: it injects the tag on the client, so it is missing from the server HTML and crawlers that don't run JavaScript (Bing, AI crawlers, social previews) never see it. `jsonLd()` escapes `<` so user-supplied names can't break out of the tag.

```tsx
import { jsonLd } from "@/lib/seo";

<script type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }} />
{datasetJsonLd && (
  <script type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: jsonLd(datasetJsonLd) }} />
)}
{faqJsonLd && (
  <script type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
)}
```

`next/script` is still right for actual third-party JavaScript (e.g. `components/google-analytics.tsx`).

The `Dataset` JSON-LD must include `cssSelector: ".gated-rows"` — this tells Google which DOM section is gated. The locked overlay div must carry `className="gated-rows"`. Skeleton placeholder rows inside it must have `data-nosnippet`.

---

## FAQ generation

FAQs are generated from real data via `lib/seo.ts` helpers (`generateCompanyFaqs`, `generateRoleFaqs`, `generateIndustryFaqs`). A question is only included when its segment has ≥3 submissions, protecting anonymity and preventing thin content. Rendered with `components/faq-accordion.tsx`.

---

## Public path list

`lib/supabase/proxy.ts` must always include these as public (no auth redirect):

```
/companies/*   /roles/*   /industries/*   /submit
/sitemap.xml   /robots.txt
```

---

## Slug rules

- `slug` column is `NOT NULL` on both `companies` and `roles`.
- Auto-created companies/roles in `app/api/submissions/route.ts` must use the `toSlug()` helper on insert.
- Admin can edit slugs via `components/admin/slug-editor.tsx`.

---

## Common mistakes to avoid

| Mistake | Correct approach |
|---|---|
| Using `cookies()` inside `generateStaticParams` | Use `createAdminClient()` (service role, no cookies) |
| `next/script` for JSON-LD (missing from server HTML) | Plain `<script type="application/ld+json">` with `jsonLd()` |
| `JSON.stringify()` straight into a JSON-LD tag | `jsonLd()` — escapes `<` so names can't inject HTML |
| Passing functions as props to Client Components | Use a `variant` prop and handle logic inside the client component |
| Creating `middleware.ts` | Edit `lib/supabase/proxy.ts` instead |
| `export const revalidate` on pages that call `cookies()` | Remove it; use `unstable_cache` for data queries |
