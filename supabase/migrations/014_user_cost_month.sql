-- Migration 014: per-user monthly AI cost cap (spec docs/MCA-SPEC-USER-COST-CAP.md, Chat 4, session 4.06).
--
-- One row per (subject, month). subject = 'user:<uuid>' (same key as usage_quota_counters, migration 012).
-- Money is stored in micro-EUR (bigint, 1 EUR = 1 000 000) so sums never drift like floats.
-- The cap itself (30% of the plan price: Premium EUR 6, Architect EUR 15, Constructor EUR 45) lives in
-- src/shared/server/costCap.ts, computed from ACCOUNT_TIERS. Past the cap the API only uses EUR 0 engines.
--
-- Only the service role can touch this: RLS on with no policies, EXECUTE revoked from anon/authenticated.
-- Safe to run twice (if not exists / create or replace).

create table if not exists public.user_cost_month (
  subject         text        not null,
  month           text        not null check (month ~ '^\d{4}-\d{2}$'),   -- 'YYYY-MM', UTC
  cost_micro_eur  bigint      not null default 0 check (cost_micro_eur >= 0),
  updated_at      timestamptz not null default now(),
  primary key (subject, month)
);

alter table public.user_cost_month enable row level security;
-- No policies: anon/authenticated see nothing; service role bypasses RLS.

-- Current spend for one subject + month (0 when no row).
create or replace function public.cost_cap_state(p_subject text, p_month text)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select c.cost_micro_eur from public.user_cost_month c where c.subject = p_subject and c.month = p_month),
    0
  )::bigint;
$$;

-- Add spend (upsert + add) under a per-subject advisory lock, like consume_quota. Returns the new total.
create or replace function public.add_cost(p_subject text, p_month text, p_micro_eur bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total bigint;
begin
  if p_micro_eur is null or p_micro_eur <= 0 then
    return public.cost_cap_state(p_subject, p_month);
  end if;

  perform pg_advisory_xact_lock(hashtext('cost|' || p_subject));

  insert into public.user_cost_month as c (subject, month, cost_micro_eur)
  values (p_subject, p_month, p_micro_eur)
  on conflict (subject, month)
  do update set cost_micro_eur = c.cost_micro_eur + excluded.cost_micro_eur, updated_at = now()
  returning c.cost_micro_eur into v_total;

  return v_total;
end;
$$;

revoke all on function public.cost_cap_state(text, text) from public, anon, authenticated;
revoke all on function public.add_cost(text, text, bigint) from public, anon, authenticated;
grant execute on function public.cost_cap_state(text, text) to service_role;
grant execute on function public.add_cost(text, text, bigint) to service_role;

-- Housekeeping (optional, any time): rows older than 13 months are never read again.
-- delete from public.user_cost_month where updated_at < now() - interval '13 months';
