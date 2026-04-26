# SEO Strategy — Takhleeq

## Vision

Takhleeq is a verified salary database for the Pakistani tech market. The SEO goal is to own every salary-related search query in this space — branded company queries ("Arbisoft salaries"), role queries ("Software Engineer salary Pakistan"), and industry queries ("Fintech company salaries Pakistan") — before any competitor establishes a foothold.

The model is Glassdoor and Levels.fyi: they built SEO moats not through marketing spend but through **programmatic landing pages** — one page per company, one per role, one per location — each targeting a specific search query, each containing just enough real data to rank and just enough gating to drive signups.

The core tension we are solving: Google needs to see real salary data to rank us for salary queries. Users need an incentive to submit salary slips. The solution is a **public aggregate layer** (stats, ranges, level-by-level FAQs) that Google indexes freely, and a **gated individual rows layer** that requires a verified submission to unlock.

---

## The three-tier landing page structure

```
/industries/[slug]          ~10–15 pages
      |
      | (lists companies in this industry)
      ↓
/companies/[slug]           ~40 pages
      |
      | (links to roles found at this company)
      ↓
/roles/[slug]               4 pages
```

Each tier targets a different category of search intent:

| Tier | Example URL | Target queries |
|---|---|---|
| Industry | `/industries/financial-services` | "fintech salaries Pakistan", "best paying finance companies Pakistan" |
| Company | `/companies/arbisoft` | "Arbisoft salaries", "Arbisoft salary for software engineer" |
| Role | `/roles/software-engineer` | "Software Engineer salary Pakistan", "SE salary Lahore" |

Every page links to pages in the other tiers, creating a fully connected internal link graph. Google can discover all ~55 pages by crawling any single entry point.

---

## Content visibility model

Every landing page has three layers:

```
Layer 1 — Always public (Google indexes this)
  ├── Page headline + keyword-targeted meta title/description
  ├── Stats strip: total verified submissions, salary range (PKR min–max)
  ├── First 3 individual salary rows (level, city, work type, amount)
  └── FAQ section — conditional, data-driven (see below)

Layer 2 — Blurred preview (rendered in DOM, CSS-blurred)
  ├── Rows 4–N shown as blurred skeleton rows
  └── "X more salaries locked — submit yours to unlock"

Layer 3 — Fully gated (not server-rendered for unauthenticated users)
  ├── Full row details (years experience, education, submission type)
  ├── Filters and search
  └── Pagination beyond page 1
```

Layer 1 gives Google real, indexable content — actual salary figures, company names, role names, level names — enough to rank for the target queries.

Layer 2 signals to users that there is more data behind the gate, creating urgency without fabricating content.

Layer 3 is never sent to unauthenticated browsers, so it cannot be scraped or indexed.

---

## Conditional FAQ generation (Glassdoor-style)

FAQs are the highest-value indexable content on each page. They contain real salary numbers in natural language, which maps directly to how users phrase queries in Google. They also power FAQPage JSON-LD, which enables Google rich snippet previews directly in search results.

**Minimum threshold: 3 submissions** per segment before a FAQ is rendered. Below this, the question is silently omitted. This protects submitter anonymity (no salary range can be reverse-engineered from fewer than 3 data points) and prevents thin, inaccurate content from hurting rankings.

### FAQ pool — company pages

| Question | Condition |
|---|---|
| "What is the salary range at [Company]?" | ≥1 submission (always shown if page exists) |
| "What do Junior employees at [Company] earn?" | ≥3 submissions with `level = junior` |
| "What do Mid-level employees at [Company] earn?" | ≥3 with `level = mid` |
| "What do Senior employees at [Company] earn?" | ≥3 with `level = senior` |
| "What does [Company] pay [Role]s?" | ≥3 submissions for a given role at this company |
| "What do employees at [Company] earn in [City]?" | ≥3 submissions from a given city at this company |

### FAQ pool — role pages

| Question | Condition |
|---|---|
| "What is the [Role] salary range in Pakistan?" | ≥1 submission (always shown) |
| "What do Junior [Role]s earn in Pakistan?" | ≥3 with `level = junior` for this role |
| "What do Senior [Role]s earn in Pakistan?" | ≥3 with `level = senior` for this role |
| "What does [Company] pay [Role]s?" | ≥3 submissions for this role at a given company |
| "What is the [Role] salary in [City]?" | ≥3 submissions for this role in a given city |
| "What is the highest reported [Role] salary?" | ≥5 total submissions for this role |

### FAQ pool — industry pages

| Question | Condition |
|---|---|
| "What is the average salary in [Industry] in Pakistan?" | ≥1 submission from any company in industry |
| "What do Software Engineers earn in [Industry]?" | ≥3 submissions for this role across industry companies |
| "What do Senior employees earn in [Industry]?" | ≥3 submissions with `level = senior` across industry |
| "Which [Industry] company pays the most in Pakistan?" | ≥2 companies with ≥2 submissions each in industry |

Pages with no FAQs (too little data) still exist and still rank for branded queries — they just have less content. As submissions grow, FAQs appear automatically on the next ISR revalidation (every hour).

---

## Internal linking graph

```
Homepage  ──links to──▶  All company pages
Homepage  ──links to──▶  All role pages

Company page  ──links to──▶  Its industry pages (tag pills)
Company page  ──links to──▶  Top roles at this company (→ role pages)
Company page  ──links to──▶  Other companies to explore (→ other company pages)

Role page  ──links to──▶  Top companies for this role (→ company pages)
Role page  ──links to──▶  Other roles to explore (→ other role pages)

Industry page  ──links to──▶  All companies tagged with this industry
Industry page  ──links to──▶  All role pages
```

This means: if Google crawls `/companies/arbisoft` today, it will discover `/roles/software-engineer`, `/industries/technology`, and every other company page — all in one crawl. No page is an island.

---

## Database schema additions

### Industries (many-to-many with companies)

A company can belong to multiple industries. A fintech company is both Technology and Financial Services. A company like Careem is Technology, Mobility, and E-commerce.

```sql
-- New tables
CREATE TABLE industries (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,   -- "Financial Services"
  slug       text not null unique,   -- "financial-services"
  created_at timestamptz not null default now()
);

CREATE TABLE company_industries (
  company_id  uuid not null references companies(id) on delete cascade,
  industry_id uuid not null references industries(id) on delete cascade,
  primary key (company_id, industry_id)
);

-- Slug columns on existing tables
ALTER TABLE companies ADD COLUMN slug text NOT NULL UNIQUE;
ALTER TABLE roles     ADD COLUMN slug text NOT NULL UNIQUE;
```

Slugs for companies and roles are auto-derived from `canonical_name` in the migration, then manually editable in admin. Industries are seeded and managed manually.

### Suggested initial industry list

- Technology
- Financial Services
- E-commerce
- Logistics & Supply Chain
- Healthcare
- Media & Entertainment
- Education
- Telecommunications
- Gaming
- Consulting

---

## Pros and cons

### Pros

**Programmatic scale without content cost.** 55 landing pages are generated from existing DB data. No copywriting required. Each new company or role added to the admin automatically gets an SEO-ready page.

**Compounding data flywheel.** More submissions → richer FAQs → better rankings → more traffic → more submissions. This is the same flywheel Glassdoor runs on. Early mover advantage in the Pakistan market is significant.

**Zero-competition keywords right now.** Queries like "Arbisoft salaries", "Software Engineer salary Lahore", "Fintech company salaries Pakistan" have essentially no authoritative competition. These are easy wins at the current scale.

**FAQ rich snippets.** FAQPage JSON-LD enables Google to surface answers directly in search results (expandable Q&A below the title). These take up significantly more SERP real estate than a standard blue link and increase CTR substantially.

**Data freshness as a ranking signal.** ISR revalidation every hour means salary ranges and submission counts update automatically. "Based on 3 verified submissions" becoming "based on 12 verified submissions" is a content quality signal to Google.

**Gating drives high-quality backlinks.** Professionals sharing salary data with colleagues — "here are Arbisoft salaries" — link to specific company pages. These are editorial backlinks from professional networks, which carry high authority.

### Cons

**Thin pages early on.** A company with 1–2 submissions has minimal FAQ content. These pages exist and rank for branded queries, but they won't rank for competitive role/level queries until data grows. Mitigated by the threshold system — no false FAQ answers appear.

**ISR cache lag.** A new submission approved at 2:00 PM may not appear on the landing page until the next hourly revalidation. Not a user-visible problem (gated users see real-time data on the homepage), but worth knowing.

**Slug permanence.** Once a company or role page is indexed at `/companies/arbisoft`, changing that slug breaks all indexed URLs and requires 301 redirects. Slugs should be treated as permanent after the first crawl. The admin should warn before allowing slug edits.

**Industries require manual tagging.** Unlike slugs (auto-derived), industry tags must be applied manually to each company in the admin. The industry landing pages have no content until this work is done. Plan for ~30 minutes of tagging work after Phase 1 is deployed.

**Gating model limits indexable content.** The most valuable salary data (individual rows with level, city, years experience) is behind auth. Google sees aggregate stats and FAQs but not the richest data. This is a deliberate tradeoff — the gate drives the submission flywheel — but it means our pages are less content-dense than a fully open database.

**Auth wall must be maintained carefully.** The middleware in `lib/supabase/proxy.ts` currently blocks all non-homepage routes. As new public routes are added, they must be explicitly allowed. A missed allowlist entry means Google gets a 302 redirect to `/auth/login` for that page — invisible to developers but fatal for indexing.

---

## Implementation phases

### Phase 1 — Foundation
- DB migrations: slug columns + industries + company_industries
- `lib/brand.ts` — single source of truth for site name, URL, description
- Fix `metadataBase` in `app/layout.tsx` to use `NEXT_PUBLIC_SITE_URL`
- Add OG + Twitter card metadata to root layout
- `app/robots.ts` — crawl directives
- Update `lib/supabase/proxy.ts` — allow `/companies/*`, `/roles/*`, `/industries/*`
- `next.config.ts` — `images.remotePatterns` for R2 host
- Admin: slug fields (editable) on companies + roles pages
- Admin: new industries page with company multi-select tagging

### Phase 2 — Company and role pages
- `app/companies/[slug]/page.tsx` — aggregate stats, 3-row preview, blurred rows, conditional FAQs, internal linking sections, industry tag pills, FAQPage JSON-LD, `generateMetadata`, `generateStaticParams`
- `app/roles/[slug]/page.tsx` — same structure filtered by role

### Phase 3 — Industry pages (requires tagging work first)
- Seed industry list in admin
- Tag all 40 companies with industries
- `app/industries/[slug]/page.tsx` — company listing, role breakdown, conditional FAQs, FAQPage JSON-LD
- `app/sitemap.ts` — all company + role + industry URLs

---

## Files involved

| File | Status | Purpose |
|---|---|---|
| `supabase/migrations/[date]_add_slugs.sql` | New | Slug columns |
| `supabase/migrations/[date]_add_industries.sql` | New | Industries + junction table |
| `lib/brand.ts` | New | Brand/site constants |
| `app/robots.ts` | New | Crawl directives |
| `app/sitemap.ts` | New | All public URLs |
| `app/companies/[slug]/page.tsx` | New | Company landing pages |
| `app/roles/[slug]/page.tsx` | New | Role landing pages |
| `app/industries/[slug]/page.tsx` | New | Industry landing pages |
| `app/admin/industries/page.tsx` | New | Manage industries in admin |
| `app/layout.tsx` | Modified | Fix metadataBase, add OG/Twitter |
| `lib/supabase/proxy.ts` | Modified | Allow new public routes |
| `next.config.ts` | Modified | R2 remote image patterns |
| `app/admin/companies/page.tsx` | Modified | Slug field + industry tagging |
| `app/admin/roles/page.tsx` | Modified | Slug field |
