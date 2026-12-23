-- Migration 023: online statements of withdrawal from a contract (OUG 34/2014 art. 11^1), 2026-12-24.
--
-- Safe to run twice. Apply in Supabase → SQL Editor (MAIN, after Costin's OK). NOT applied by the session that wrote it.
-- Before it is applied the form still works: the statement goes by email to the contact@ inbox, and that email is the only copy.
--
-- One row per statement, as evidence of what was declared and when. Personal data (name, email, details):
-- kept 3 years (general limitation period, to be confirmed by a lawyer); /api/withdrawal deletes older rows
-- each time a new one is stored. Deleting the account keeps the row and only clears user_id.
--
-- Browsers can neither read nor write this table: RLS on, no policies, grants revoked. Only the service role.

create table if not exists public.withdrawal_requests (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique check (char_length(reference) <= 40),
  received_at     timestamptz not null default now(),   -- when the consumer pressed the confirm button
  acknowledged_at timestamptz,                          -- when the acknowledgement email left; null = send it by hand
  status          text not null default 'new' check (status in ('new', 'accepted', 'rejected', 'refunded')),
  locale          text not null default 'ro' check (locale in ('ro', 'en', 'nl')),
  name            text not null check (char_length(name) <= 120),
  email           text not null check (char_length(email) <= 254),
  contract        text not null check (contract in ('subscription', 'package', 'other')),
  details         text check (char_length(details) <= 1000),
  user_id         uuid references auth.users(id) on delete set null
);

comment on table public.withdrawal_requests is
  'Online statements of withdrawal (OUG 34/2014 art. 11^1). Status is set by hand: nothing here refunds or cancels anything.';

create index if not exists withdrawal_requests_received_idx on public.withdrawal_requests(received_at);
create index if not exists withdrawal_requests_user_idx on public.withdrawal_requests(user_id) where user_id is not null;

alter table public.withdrawal_requests enable row level security;
revoke all on table public.withdrawal_requests from anon, authenticated;
grant all on table public.withdrawal_requests to service_role;

-- Checks after applying (expected: RLS true, 0 policies):
--   select relname, relrowsecurity from pg_class where relname = 'withdrawal_requests';
--   select count(*) from pg_policies where tablename = 'withdrawal_requests';
