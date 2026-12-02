-- Migration 016: BUG-B2-04 — "sent" markers for the beta promo expiry emails (Chat 4, session 4.06).
--
-- The daily cron /api/cron/promo-expiry emails invited free users 7 days before the 3-month promo ends
-- ('7d') and on the day it ends ('0d'). One row per (user, kind) = that email was sent once, never again.
-- A separate table (not columns on profiles) so the browser can never write it: RLS on, no policies,
-- only the service role (the cron route) reads/writes. Needs migration 013 (profiles.beta_invited_at).
-- Safe to run twice.

create table if not exists public.promo_expiry_emails (
  user_id     uuid        not null references auth.users(id) on delete cascade,
  kind        text        not null check (kind in ('7d', '0d')),
  -- the promo anchor the email was about; if an admin ever re-anchors a user, old markers stay as history
  invited_at  timestamptz,
  sent_at     timestamptz not null default now(),
  primary key (user_id, kind)
);

alter table public.promo_expiry_emails enable row level security;
-- No policies: anon/authenticated see nothing; service role bypasses RLS.
revoke all on table public.promo_expiry_emails from anon, authenticated;
