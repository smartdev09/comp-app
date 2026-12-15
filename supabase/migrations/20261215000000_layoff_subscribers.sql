-- ============================================================
-- LAYOFF SUBSCRIBERS
-- Anonymous (no auth) email list for "new layoff added" notifications.
-- Double opt-in: only rows with confirmed_at set and unsubscribed_at null
-- receive notifications. `token` authorizes confirm/unsubscribe links.
-- Accessed only through the service-role client; RLS denies everything else.
-- ============================================================

create table layoff_subscribers (
  id                    uuid primary key default gen_random_uuid(),
  email                 text not null unique,
  token                 uuid not null unique default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  confirmation_sent_at  timestamptz,
  confirmed_at          timestamptz,
  unsubscribed_at       timestamptz
);

create index layoff_subscribers_active_idx on layoff_subscribers (confirmed_at)
  where unsubscribed_at is null;

-- One row per layoff entry that has been emailed out, so a double click
-- in the admin UI can't send the same notification twice.
create table layoff_notifications (
  layoff_key       text primary key,
  sent_at          timestamptz not null default now(),
  recipient_count  integer not null default 0
);

-- ============================================================
-- LAYOFF REPORTS
-- Public "know about a layoff we missed?" form. Reviewed by admin,
-- then added to lib/layoffs-data.ts by hand once verified.
-- ============================================================

create table layoff_reports (
  id           uuid primary key default gen_random_uuid(),
  company      text not null check (char_length(company) between 1 and 100),
  happened_at  text check (char_length(happened_at) <= 50),
  details      text not null check (char_length(details) between 1 and 1000),
  source_url       text check (char_length(source_url) <= 500),
  source_file_key  text,  -- R2 key of an uploaded screenshot/document (never public)
  created_at       timestamptz not null default now(),
  reviewed_at      timestamptz,

  -- Every report needs evidence: a link, an upload, or both.
  constraint layoff_reports_has_source check (
    source_url is not null or source_file_key is not null
  )
);

create index layoff_reports_pending_idx on layoff_reports (created_at desc)
  where reviewed_at is null;

alter table layoff_subscribers   enable row level security;
alter table layoff_notifications enable row level security;
alter table layoff_reports       enable row level security;
-- No policies: anon/authenticated clients get no access. Service role bypasses RLS.
