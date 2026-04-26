-- Industries: many-to-many with companies.
-- A company can belong to multiple industries (e.g. "Technology" and "Financial Services").
-- This enables /industries/[slug] landing pages targeting industry-level salary queries.

CREATE TABLE industries (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,    -- "Financial Services"
  slug       text not null unique,    -- "financial-services"
  created_at timestamptz not null default now()
);

CREATE TABLE company_industries (
  company_id  uuid not null references companies(id) on delete cascade,
  industry_id uuid not null references industries(id) on delete cascade,
  primary key (company_id, industry_id)
);

CREATE INDEX company_industries_industry_id_idx ON company_industries (industry_id);

-- RLS: public read (industry data is not sensitive)
ALTER TABLE industries         ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_industries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "industries_public_read"
  ON industries FOR SELECT USING (true);

CREATE POLICY "company_industries_public_read"
  ON company_industries FOR SELECT USING (true);
