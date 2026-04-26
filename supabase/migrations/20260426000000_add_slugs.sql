-- Add URL-friendly slug columns to companies and roles
-- Slugs are auto-derived from canonical_name, then manually editable in admin.
-- Once a page is indexed at /companies/[slug], the slug should be treated as permanent.

ALTER TABLE companies ADD COLUMN slug text UNIQUE;
ALTER TABLE roles     ADD COLUMN slug text UNIQUE;

-- Auto-populate from canonical_name (lowercase, replace non-alphanumeric with hyphens, trim leading/trailing hyphens)
UPDATE companies
SET slug = trim(both '-' from lower(regexp_replace(canonical_name, '[^a-zA-Z0-9]+', '-', 'g')));

UPDATE roles
SET slug = trim(both '-' from lower(regexp_replace(canonical_name, '[^a-zA-Z0-9]+', '-', 'g')));

ALTER TABLE companies ALTER COLUMN slug SET NOT NULL;
ALTER TABLE roles     ALTER COLUMN slug SET NOT NULL;

-- Index for fast slug lookups (used by generateStaticParams and page loads)
CREATE INDEX companies_slug_idx ON companies (slug);
CREATE INDEX roles_slug_idx     ON roles     (slug);
