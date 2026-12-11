-- Migration 019: invoices for package orders (session 4.10, 2026-12-11).
--
-- Design: docs/research/2026-12-10-R12-factura-tva-efactura-P2.md §9.3. Runbook: docs/INVOICING_RUNBOOK.md.
-- Safe to run twice. Apply in Supabase → SQL Editor (MAIN, with Costin's OK). NOT applied by the session that wrote it.
-- Needs migration 018 (package_orders). Nothing changes in the app until INVOICING_ENABLED=1.
--
-- 1. package_billing: the buyer's billing data typed at checkout (only when INVOICING_ENABLED=1).
--    Kept apart from package_orders (018: "no personal data in package_orders").
--    B2C: name + billing address (no CNP: the invoice carries 13 zeros). B2B: company name, CUI, address.
--    consent_at / consent_version: the "immediate delivery, I lose the withdrawal right" tick (persons).
-- 2. package_invoices: one row per document asked from the invoicing tool (invoice or storno).
--    idempotency_key UNIQUE = the guard against double invoices:
--      invoice → the Stripe Checkout Session id; storno → 'refund-<charge id>-<cumulative refunded cents>'.
--    status: to_issue → issued → sent_spv → accepted (e-Factura), or error (retried later).
-- Accounting documents are kept for the legal period even if the account is deleted: user_id / order_id → on delete set null.

create table if not exists public.package_billing (
  order_id        uuid primary key references public.package_orders(id) on delete cascade,
  user_id         uuid references auth.users(id) on delete set null,
  buyer           jsonb not null,
  consent_at      timestamptz,
  consent_version text,
  created_at      timestamptz not null default now()
);

comment on table public.package_billing is
  'Billing data of a package order (4.10): name, billing address, CUI for companies, email. Personal data: an accounting record, kept for the legal period.';

create table if not exists public.package_invoices (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid references public.package_orders(id) on delete set null,
  user_id          uuid references auth.users(id) on delete set null,
  kind             text not null check (kind in ('invoice', 'storno')),
  idempotency_key  text not null unique,
  stripe_ref       text,
  status           text not null default 'to_issue' check (status in ('to_issue', 'issued', 'sent_spv', 'accepted', 'error')),
  provider         text,
  series           text,
  number           text,
  url              text,
  amount_cents     integer not null check (amount_cents >= 0),
  currency         text not null default 'EUR',
  exchange_rate    numeric(10, 4),
  rate_date        date,
  total_ron_cents  integer,
  livemode         boolean not null default false,
  attempts         integer not null default 0,
  error            text,
  spv_message      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  issued_at        timestamptz
);

create index if not exists package_invoices_order_idx on public.package_invoices(order_id, kind);
create index if not exists package_invoices_status_idx on public.package_invoices(status) where status in ('to_issue', 'error', 'issued', 'sent_spv');
-- One invoice per order (stornos may be several: one per partial refund).
create unique index if not exists package_invoices_one_invoice_per_order
  on public.package_invoices(order_id) where kind = 'invoice' and order_id is not null;

-- RLS: owners READ their own rows; every write goes through the service role (bypasses RLS).
alter table public.package_billing enable row level security;
alter table public.package_invoices enable row level security;

drop policy if exists "Users read own package billing" on public.package_billing;
create policy "Users read own package billing"
  on public.package_billing for select using (auth.uid() = user_id);

drop policy if exists "Users read own package invoices" on public.package_invoices;
create policy "Users read own package invoices"
  on public.package_invoices for select using (auth.uid() = user_id);

-- Checks after applying (expected: 2 tables with RLS on, 2 policies, 1 unique index on idempotency_key):
--   select relname, relrowsecurity from pg_class where relname in ('package_billing', 'package_invoices');
--   select tablename, policyname from pg_policies where tablename in ('package_billing', 'package_invoices');
--   select indexname from pg_indexes where tablename = 'package_invoices';
