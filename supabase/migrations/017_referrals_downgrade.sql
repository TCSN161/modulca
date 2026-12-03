-- Migration 017: referral rewards + non-destructive downgrade (Chat 4, session 4.07, 2026-12-03).
--
-- Spec: docs/research/2026-12-03-referral-downgrade-spec.md (rules approved by Costin, §8).
-- Needs migrations 008 (projects.thumbnail/deleted_at), 011/013 (profile billing guard, beta_invited_at).
-- Safe to run twice. Apply in Supabase → SQL Editor (MAIN), then run the checks in docs/MCA-SQL-017-APPLY.sql.
--
-- What it adds
--   profiles : referral_code, referred_by, bonus_premium_until (earned/trial Premium), last_active_swap_at
--              (30-day swap cooldown), email_normalized_hash (anti-abuse), payment_failed_at (14-day grace),
--              plan_max_projects (last applied project limit; NULL = limits not enforced), last_active_at.
--   projects : locked_at (NULL = active), active_pick_at (user's choice of active projects, rank = newest first).
--   referrals, reward_ledger, inactivity_notices (+ RLS, no direct writes from the browser).
--   RPCs (service role only): apply_project_locks, grant_referral_reward, purge_referral_ip_hashes,
--   inactivity_candidates.
--
-- Nothing here locks or deletes anything by itself: locks are written only by apply_project_locks, which the app
-- calls only when env PLAN_LIMITS_ENFORCE=1. Inactivity: markers table + read-only candidate list, no deletion.

-- ── 1. profiles ─────────────────────────────────────────────────────────────
alter table public.profiles
  add column if not exists referral_code         text,
  add column if not exists referred_by           uuid references public.profiles(id) on delete set null,
  add column if not exists bonus_premium_until   timestamptz,
  add column if not exists last_active_swap_at   timestamptz,
  add column if not exists email_normalized_hash text,
  add column if not exists payment_failed_at     timestamptz,
  add column if not exists plan_max_projects     integer,
  add column if not exists last_active_at        timestamptz;

create unique index if not exists profiles_referral_code_key
  on public.profiles(referral_code) where referral_code is not null;
create index if not exists profiles_email_normalized_hash_idx
  on public.profiles(email_normalized_hash) where email_normalized_hash is not null;

-- Extend the 011/013 guard: the new billing/referral columns (incl. last_active_at) are written only by the
-- service role or SQL, never from the browser.
create or replace function public.protect_profile_billing_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
begin
  if jwt_role in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.tier := 'free';
      new.stripe_customer_id := null;
      new.stripe_subscription_id := null;
      new.subscription_status := null;
      new.beta_invited_at := null;
      new.referral_code := null;
      new.referred_by := null;
      new.bonus_premium_until := null;
      new.last_active_swap_at := null;
      new.email_normalized_hash := null;
      new.payment_failed_at := null;
      new.plan_max_projects := null;
      new.last_active_at := null;
    else
      new.tier := old.tier;
      new.stripe_customer_id := old.stripe_customer_id;
      new.stripe_subscription_id := old.stripe_subscription_id;
      new.subscription_status := old.subscription_status;
      new.beta_invited_at := old.beta_invited_at;
      new.referral_code := old.referral_code;
      new.referred_by := old.referred_by;
      new.bonus_premium_until := old.bonus_premium_until;
      new.last_active_swap_at := old.last_active_swap_at;
      new.email_normalized_hash := old.email_normalized_hash;
      new.payment_failed_at := old.payment_failed_at;
      new.plan_max_projects := old.plan_max_projects;
      new.last_active_at := old.last_active_at;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_billing_columns on public.profiles;
create trigger trg_protect_profile_billing_columns
  before insert or update on public.profiles
  for each row execute function public.protect_profile_billing_columns();

-- ── 2. projects: locked / chosen-active ─────────────────────────────────────
alter table public.projects
  add column if not exists locked_at      timestamptz,
  add column if not exists active_pick_at timestamptz;

create index if not exists idx_projects_user_active
  on public.projects(user_id) where locked_at is null and deleted_at is null;

-- Browser writes (user JWT) on projects:
--   * locked_at / active_pick_at can never be changed from the browser;
--   * a LOCKED project accepts only soft-delete / restore (deleted_at); name, data, thumbnail edits are refused
--     with error 'project_locked' (read-only + export + delete, spec §4);
--   * INSERT is refused with 'project_limit' when the user already has plan_max_projects active projects
--     (covers new project and duplicate). plan_max_projects NULL = not enforced (default until the flag is on);
--   * restoring a project from the trash while the plan is full brings it back locked (never over the limit).
-- Service role and direct SQL are not affected.
create or replace function public.protect_locked_projects()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
  lim integer;
  active_count integer;
begin
  if jwt_role not in ('authenticated', 'anon') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.locked_at := null;
    new.active_pick_at := null;
    select plan_max_projects into lim from public.profiles where id = new.user_id;
    if lim is not null and lim >= 0 then
      select count(*) into active_count from public.projects
        where user_id = new.user_id and deleted_at is null and locked_at is null;
      if active_count >= lim then
        raise exception 'project_limit: % active projects, plan allows %', active_count, lim
          using errcode = 'P0001', hint = 'project_limit';
      end if;
    end if;
    return new;
  end if;

  -- UPDATE
  new.locked_at := old.locked_at;
  new.active_pick_at := old.active_pick_at;

  if old.locked_at is not null then
    if new.name is distinct from old.name
       or new.data is distinct from old.data
       or new.thumbnail is distinct from old.thumbnail
       or new.user_id is distinct from old.user_id then
      raise exception 'project_locked: this project is read-only on the current plan'
        using errcode = 'P0001', hint = 'project_locked';
    end if;
    return new;
  end if;

  -- restore from trash of an active project while the plan is full → comes back locked
  if old.deleted_at is not null and new.deleted_at is null then
    select plan_max_projects into lim from public.profiles where id = new.user_id;
    if lim is not null and lim >= 0 then
      select count(*) into active_count from public.projects
        where user_id = new.user_id and deleted_at is null and locked_at is null and id <> new.id;
      if active_count >= lim then
        new.locked_at := now();
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_projects_protect_locked on public.projects;
create trigger trg_projects_protect_locked
  before insert or update on public.projects
  for each row execute function public.protect_locked_projects();

-- Lock / unlock / soft-delete must not bump updated_at (the default active set = most recently UPDATED).
-- Fires after trg_projects_updated_at (triggers fire in name order) and restores the old value when the
-- content (name, data, thumbnail) did not change.
create or replace function public.projects_keep_updated_at_on_meta()
returns trigger
language plpgsql
as $$
begin
  if new.name is not distinct from old.name
     and new.data is not distinct from old.data
     and new.thumbnail is not distinct from old.thumbnail then
    new.updated_at := old.updated_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_projects_zz_keep_updated_at on public.projects;
create trigger trg_projects_zz_keep_updated_at
  before update on public.projects
  for each row execute function public.projects_keep_updated_at_on_meta();

-- New AI renders cannot be stored for a locked project (Storage path {uid}/{projectId}/{renderId}.jpg, 015).
drop policy if exists "project_renders_insert_own" on storage.objects;
create policy "project_renders_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-renders'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (
      select 1 from public.projects p
      where p.id::text = (storage.foldername(name))[2]
        and p.locked_at is not null
    )
  );

-- Apply a lock plan computed by the app (src/features/plan-limits/locks.ts). Idempotent.
--   p_lock / p_unlock : project ids; p_max: limit now applied (-1 unlimited, NULL = stop enforcing);
--   p_pick : when not NULL, replaces the user's chosen-active list (array order = priority);
--   p_swap : true → stamp last_active_swap_at (30-day cooldown is checked by the app before calling).
create or replace function public.apply_project_locks(
  p_user   uuid,
  p_lock   uuid[],
  p_unlock uuid[],
  p_max    integer,
  p_pick   uuid[] default null,
  p_swap   boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  n_locked integer := 0;
  n_unlocked integer := 0;
begin
  update public.projects set locked_at = now()
    where user_id = p_user and id = any(coalesce(p_lock, '{}'::uuid[]))
      and locked_at is null and deleted_at is null;
  get diagnostics n_locked = row_count;

  update public.projects set locked_at = null
    where user_id = p_user and id = any(coalesce(p_unlock, '{}'::uuid[]))
      and locked_at is not null;
  get diagnostics n_unlocked = row_count;

  if p_pick is not null then
    update public.projects set active_pick_at = null
      where user_id = p_user and active_pick_at is not null and not (id = any(p_pick));
    update public.projects p set active_pick_at = now() - (x.ord * interval '1 millisecond')
      from unnest(p_pick) with ordinality as x(pid, ord)
      where p.user_id = p_user and p.id = x.pid;
  end if;

  update public.profiles
    set plan_max_projects = p_max,
        last_active_swap_at = case when p_swap then now() else last_active_swap_at end
    where id = p_user;

  return jsonb_build_object('locked', n_locked, 'unlocked', n_unlocked);
end;
$$;

revoke all on function public.apply_project_locks(uuid, uuid[], uuid[], integer, uuid[], boolean) from public, anon, authenticated;
grant execute on function public.apply_project_locks(uuid, uuid[], uuid[], integer, uuid[], boolean) to service_role;

-- ── 3. referrals ────────────────────────────────────────────────────────────
create table if not exists public.referrals (
  id                           uuid primary key default gen_random_uuid(),
  referrer_id                  uuid not null references public.profiles(id) on delete cascade,
  referee_id                   uuid not null unique references public.profiles(id) on delete cascade,
  status                       text not null default 'signed_up'
                               check (status in ('signed_up', 'verified', 'activated', 'paid', 'rejected')),
  verified_at                  timestamptz,
  activated_at                 timestamptz,
  paid_at                      timestamptz,
  paid_invoice_id              text,
  reward_activation_granted_at timestamptz,
  reward_paid_granted_at       timestamptz,
  -- {disposable, burst_code, burst_ip, review, refunded, same_card, activation_skipped, paid_skipped, ...}
  risk_flags                   jsonb not null default '{}'::jsonb,
  ip_hash                      text,   -- purged after 30 days (purge_referral_ip_hashes)
  created_at                   timestamptz not null default now()
);

create index if not exists referrals_referrer_idx on public.referrals(referrer_id, created_at desc);
create index if not exists referrals_open_idx on public.referrals(status)
  where status in ('signed_up', 'verified', 'activated', 'paid');

alter table public.referrals enable row level security;
-- No policies: the browser cannot read or write the table (the referee id is personal data of the friend).
revoke all on table public.referrals from anon, authenticated;

-- Referrer's own list WITHOUT the friend's id (spec §1.5). Runs as the view owner, filtered by auth.uid().
create or replace view public.my_referrals as
  select id, status, created_at, verified_at, activated_at, paid_at,
         reward_activation_granted_at, reward_paid_granted_at
  from public.referrals
  where referrer_id = auth.uid();
revoke all on table public.my_referrals from anon;
grant select on table public.my_referrals to authenticated;

-- ── 4. reward ledger ────────────────────────────────────────────────────────
create table if not exists public.reward_ledger (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles(id) on delete cascade,
  referral_id        uuid references public.referrals(id) on delete set null,
  kind               text not null check (kind in ('activation', 'paid')),
  months             integer not null default 1 check (months > 0),
  -- 'bonus' = Premium month added to bonus_premium_until; 'credit' = Stripe customer balance credit
  form               text not null default 'bonus' check (form in ('bonus', 'credit')),
  granted_at         timestamptz not null default now(),
  stripe_balance_txn text,
  unique (referral_id, kind)
);
create index if not exists reward_ledger_user_year_idx on public.reward_ledger(user_id, granted_at);

alter table public.reward_ledger enable row level security;
drop policy if exists "reward_ledger_select_own" on public.reward_ledger;
create policy "reward_ledger_select_own" on public.reward_ledger
  for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on table public.reward_ledger from anon, authenticated;

-- Grant one earned month atomically: idempotent per (referral, kind), yearly cap per calendar year (UTC).
-- p_extend_bonus: true → extend profiles.bonus_premium_until by p_months from max(now, current bonus, p_floor)
-- (p_floor = end of the beta promo, so months stack after it). false → ledger row only (Stripe credit path:
-- the app creates the balance transaction, then stores its id; on Stripe failure it deletes the row).
-- Returns {status: granted|duplicate|cap|missing, ledger_id}.
create or replace function public.grant_referral_reward(
  p_referral     uuid,
  p_user         uuid,
  p_kind         text,
  p_cap          integer,
  p_extend_bonus boolean,
  p_floor        timestamptz default null,
  p_months       integer default 1
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  used integer;
  lid uuid;
  prof record;
begin
  select id, bonus_premium_until into prof from public.profiles where id = p_user for update;
  if not found then
    return jsonb_build_object('status', 'missing');
  end if;

  if exists (select 1 from public.reward_ledger where referral_id = p_referral and kind = p_kind) then
    return jsonb_build_object('status', 'duplicate');
  end if;

  select coalesce(sum(months), 0) into used from public.reward_ledger
    where user_id = p_user and granted_at >= date_trunc('year', now() at time zone 'utc') at time zone 'utc';
  if used + p_months > p_cap then
    return jsonb_build_object('status', 'cap', 'used', used);
  end if;

  insert into public.reward_ledger (user_id, referral_id, kind, months, form)
    values (p_user, p_referral, p_kind, p_months, case when p_extend_bonus then 'bonus' else 'credit' end)
    returning id into lid;

  if p_extend_bonus then
    update public.profiles
      set bonus_premium_until = greatest(now(), coalesce(bonus_premium_until, now()), coalesce(p_floor, now()))
                                + make_interval(months => p_months)
      where id = p_user;
  end if;

  if p_kind = 'activation' then
    update public.referrals set reward_activation_granted_at = now() where id = p_referral;
  else
    update public.referrals set reward_paid_granted_at = now() where id = p_referral;
  end if;

  return jsonb_build_object('status', 'granted', 'ledger_id', lid, 'used', used + p_months);
end;
$$;

revoke all on function public.grant_referral_reward(uuid, uuid, text, integer, boolean, timestamptz, integer) from public, anon, authenticated;
grant execute on function public.grant_referral_reward(uuid, uuid, text, integer, boolean, timestamptz, integer) to service_role;

create or replace function public.purge_referral_ip_hashes()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  update public.referrals set ip_hash = null
    where ip_hash is not null and created_at < now() - interval '30 days';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.purge_referral_ip_hashes() from public, anon, authenticated;
grant execute on function public.purge_referral_ip_hashes() to service_role;

-- ── 5. inactivity (24 months, warnings 90/30/7 days) — markers + read-only list, NO deletion ──────────────
create table if not exists public.inactivity_notices (
  user_id        uuid not null references auth.users(id) on delete cascade,
  kind           text not null check (kind in ('90d', '30d', '7d')),
  last_active_at timestamptz,  -- the activity date the warning was about; a later login makes it stale
  sent_at        timestamptz not null default now(),
  primary key (user_id, kind)
);
alter table public.inactivity_notices enable row level security;
revoke all on table public.inactivity_notices from anon, authenticated;

-- Accounts whose last activity (max of last sign-in, profiles.last_active_at, created_at) is before p_before.
-- Read-only; used by the dry-run report in /api/cron/billing-daily.
create or replace function public.inactivity_candidates(p_before timestamptz, p_limit integer default 500)
returns table (user_id uuid, email text, last_active timestamptz)
language sql
security definer
set search_path = public
as $$
  select u.id, u.email::text,
         greatest(coalesce(u.last_sign_in_at, u.created_at), coalesce(p.last_active_at, u.created_at), u.created_at)
  from auth.users u
  left join public.profiles p on p.id = u.id
  where greatest(coalesce(u.last_sign_in_at, u.created_at), coalesce(p.last_active_at, u.created_at), u.created_at) < p_before
  order by 3 asc
  limit greatest(1, least(p_limit, 2000));
$$;
revoke all on function public.inactivity_candidates(timestamptz, integer) from public, anon, authenticated;
grant execute on function public.inactivity_candidates(timestamptz, integer) to service_role;
