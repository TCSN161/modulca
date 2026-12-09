-- Migration 018: P2 package sales — client dossier per project + package orders (session 5.24, 2026-12-09).
--
-- Spec: docs/MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md §1 (A. dosarul clientului), §2 P2.
-- Safe to run twice. Apply in Supabase → SQL Editor (MAIN / Costin). NOT applied by the session that wrote it.
--
-- 1. projects.client_dossier (jsonb): the P2 dossier — name, site address, cadastral no., land book (optional),
--    county / locality, rural yes/no, outside protected zone yes/no, other annexes' area. No CNP / ID (P3 only).
--    Written by the owner from the browser; covered by the existing projects RLS (own rows only).
--    The 017 lock trigger does not block it (only name / data / thumbnail are frozen on a locked project).

alter table public.projects
  add column if not exists client_dossier jsonb;

comment on column public.projects.client_dossier is
  'P2 client dossier (5.24): beneficiary name, site address, cadastral data, rural / protected answers. Personal data: keep only while the project exists.';

-- 2. package_orders: one row per Stripe Checkout of a documentation package (P2 first).
--    Created "pending" by /api/packages/checkout (service role) with a snapshot of the priced modules;
--    set "paid" by the Stripe webhook or the success-page check (same idempotent update:
--    status = 'pending' AND stripe_session_id AND amount_cents must match). "refunded" on a full refund.
--    The launch price counts rows with level = 'P2' AND status = 'paid'.
--    No personal data here (the dossier stays on the project).

create table if not exists public.package_orders (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references auth.users(id) on delete set null,
  project_id            uuid references public.projects(id) on delete set null,
  level                 text not null check (level in ('P0', 'P1', 'P2', 'P3', 'P4')),
  annex_group           text not null check (annex_group in ('A', 'B', 'C')),
  amount_cents          integer not null check (amount_cents >= 0),
  currency              text not null default 'eur',
  launch_price          boolean not null default false,
  premium_discount      boolean not null default false,
  livemode              boolean not null default false,
  status                text not null default 'pending' check (status in ('pending', 'paid', 'refunded', 'expired')),
  stripe_session_id     text unique,
  stripe_payment_intent text,
  snapshot              jsonb,
  created_at            timestamptz not null default now(),
  paid_at               timestamptz
);

create index if not exists package_orders_level_status_idx on public.package_orders(level, status);
create index if not exists package_orders_user_project_idx on public.package_orders(user_id, project_id);
create index if not exists package_orders_payment_intent_idx
  on public.package_orders(stripe_payment_intent) where stripe_payment_intent is not null;

-- RLS: the owner may READ their orders; nobody writes from the browser (service role bypasses RLS).
alter table public.package_orders enable row level security;

drop policy if exists "Users read own package orders" on public.package_orders;
create policy "Users read own package orders"
  on public.package_orders for select using (auth.uid() = user_id);

-- Checks after applying (expected: 1 column, 1 table, RLS on, 1 policy):
--   select column_name from information_schema.columns where table_name = 'projects' and column_name = 'client_dossier';
--   select relrowsecurity from pg_class where relname = 'package_orders';
--   select policyname from pg_policies where tablename = 'package_orders';
