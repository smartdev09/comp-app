set search_path to public, extensions;

-- ============================================================
-- ENUMS
-- ============================================================
create extension if not exists pg_trgm schema extensions;
create type submission_status as enum ('pending', 'approved', 'rejected');
create type job_level as enum ('junior', 'mid', 'senior', 'staff', 'principal');
create type work_type as enum ('remote', 'hybrid', 'on_site');
create type submission_type as enum ('current_salary', 'new_offer', 'salary_increase');
create type salary_currency as enum ('PKR', 'USD', 'EUR');

-- ============================================================
-- COMPANIES
-- ============================================================

create table companies (
  id               uuid primary key default gen_random_uuid(),
  canonical_name   text not null unique,
  aliases          text[] not null default '{}',
  logo_r2_key      text,
  logo_updated_at  timestamptz,
  created_at       timestamptz not null default now()
);

create index companies_canonical_name_trgm_idx on companies
  using gin (canonical_name extensions.gin_trgm_ops);

-- ============================================================
-- ROLES
-- ============================================================

create table roles (
  id              uuid primary key default gen_random_uuid(),
  canonical_name  text not null unique,
  aliases         text[] not null default '{}',
  created_at      timestamptz not null default now()
);

create index roles_canonical_name_trgm_idx on roles
  using gin (canonical_name extensions.gin_trgm_ops);

-- ============================================================
-- SALARY SUBMISSIONS
-- ============================================================

create table salary_submissions (
  id                       uuid primary key default gen_random_uuid(),
  user_id                  uuid not null references auth.users (id) on delete cascade,

  -- status
  status                   submission_status not null default 'pending',
  rejection_reason         text,

  -- company & role (raw input + resolved FK set on match/approval)
  company_id               uuid references companies (id) on delete set null,
  company_raw              text not null,
  role_id                  uuid references roles (id) on delete set null,
  role_raw                 text not null,

  -- job details
  title                    text not null,
  level                    job_level not null,
  city                     text not null,
  work_type                work_type not null,
  submission_type          submission_type not null,

  -- compensation
  salary_amount            numeric(14, 2) not null,
  currency                 salary_currency not null default 'PKR',

  -- background
  years_experience         numeric(4, 1),
  education                text,

  -- slip
  slip_r2_key              text not null,

  -- offer-specific
  offer_date               date,
  negotiated               boolean,
  how_found                text,

  -- access window
  approved_at              timestamptz,
  expires_at               timestamptz,
  expiry_reminder_sent_at  timestamptz,

  created_at               timestamptz not null default now(),

  constraint approved_fields_check check (
    status <> 'approved' or (approved_at is not null and expires_at is not null)
  )
);

create index salary_submissions_user_id_idx      on salary_submissions (user_id);
create index salary_submissions_status_idx       on salary_submissions (status);
create index salary_submissions_company_id_idx   on salary_submissions (company_id);
create index salary_submissions_role_id_idx      on salary_submissions (role_id);
create index salary_submissions_city_trgm_idx    on salary_submissions using gin (city extensions.gin_trgm_ops);
create index salary_submissions_expires_at_idx   on salary_submissions (expires_at)
  where status = 'approved';

-- ============================================================
-- EMAIL SUBSCRIPTIONS (weekly digest)
-- ============================================================

create table email_subscriptions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  email           text not null unique,
  subscribed_at   timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create index email_subscriptions_user_id_idx on email_subscriptions (user_id);

-- ============================================================
-- SALARY ALERTS
-- ============================================================

create table salary_alerts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  company_id  uuid references companies (id) on delete cascade,
  role_id     uuid references roles (id) on delete cascade,
  city        text,
  created_at  timestamptz not null default now(),

  constraint at_least_one_filter check (
    company_id is not null or role_id is not null or city is not null
  )
);

create index salary_alerts_user_id_idx on salary_alerts (user_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table companies           enable row level security;
alter table roles               enable row level security;
alter table salary_submissions  enable row level security;
alter table email_subscriptions enable row level security;
alter table salary_alerts       enable row level security;

-- companies: public read, no direct writes (admin API uses service role)
create policy "companies_public_read" on companies
  for select using (true);

-- roles: public read
create policy "roles_public_read" on roles
  for select using (true);

-- salary_submissions: approved rows are public; own rows always visible
create policy "submissions_public_approved" on salary_submissions
  for select using (status = 'approved');

create policy "submissions_own_read" on salary_submissions
  for select using (auth.uid() = user_id);

create policy "submissions_own_insert" on salary_submissions
  for insert with check (auth.uid() = user_id);

-- email_subscriptions: own rows only
create policy "subscriptions_own" on email_subscriptions
  for all using (auth.uid() = user_id);

-- salary_alerts: own rows only
create policy "alerts_own" on salary_alerts
  for all using (auth.uid() = user_id);

-- ============================================================
-- TRIGRAM EXTENSION (needed for fuzzy search indexes)
-- ============================================================

