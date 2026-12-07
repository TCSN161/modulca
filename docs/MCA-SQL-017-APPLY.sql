-- ════════════════════════════════════════════════════════════════════════════
-- MCA-SQL-017-APPLY — referral + non-destructive downgrade (session 4.07, 2026-12-03)
-- For MAIN, in Supabase → SQL Editor. NOT applied by 4.07.
-- ════════════════════════════════════════════════════════════════════════════
--
-- PASUL 0 — prerequisites (each must return true)
select
  exists (select 1 from information_schema.columns where table_schema='public' and table_name='projects' and column_name='thumbnail')  as has_008_thumbnail,
  exists (select 1 from information_schema.columns where table_schema='public' and table_name='projects' and column_name='deleted_at') as has_008_deleted_at,
  exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='beta_invited_at') as has_013,
  exists (select 1 from storage.buckets where id = 'project-renders') as has_015_bucket;

-- PASUL 1 — paste the whole file supabase/migrations/017_referrals_downgrade.sql and Run.
--           (Safe to run twice. Nothing gets locked: locks are written only when the app runs with
--           PLAN_LIMITS_ENFORCE=1. No email, no deletion.)

-- PASUL 2 — checks (all true)
select
  (select count(*) = 8 from information_schema.columns where table_schema='public' and table_name='profiles'
     and column_name in ('referral_code','referred_by','bonus_premium_until','last_active_swap_at',
                         'email_normalized_hash','payment_failed_at','plan_max_projects','last_active_at')) as profiles_cols,
  (select count(*) = 2 from information_schema.columns where table_schema='public' and table_name='projects'
     and column_name in ('locked_at','active_pick_at')) as projects_cols,
  to_regclass('public.referrals') is not null       as referrals_table,
  to_regclass('public.reward_ledger') is not null   as ledger_table,
  to_regclass('public.inactivity_notices') is not null as inactivity_table,
  (select bool_and(relrowsecurity) from pg_class where oid in
     ('public.referrals'::regclass,'public.reward_ledger'::regclass,'public.inactivity_notices'::regclass)) as rls_on,
  (select count(*) = 4 from pg_proc where proname in
     ('apply_project_locks','grant_referral_reward','purge_referral_ip_hashes','inactivity_candidates')) as rpcs,
  exists (select 1 from pg_trigger where tgname = 'trg_projects_protect_locked')     as lock_trigger,
  exists (select 1 from pg_trigger where tgname = 'trg_projects_zz_keep_updated_at') as keep_updated_trigger,
  not has_function_privilege('authenticated', 'public.apply_project_locks(uuid,uuid[],uuid[],integer,uuid[],boolean)', 'execute') as rpc_not_for_users,
  (select count(*) = 0 from public.projects where locked_at is not null) as nothing_locked_yet;

-- PASUL 3 (optional, read-only) — inactivity dry run straight from SQL: accounts within 90 days of the
-- 24-month deletion date. Returns emails: do not paste the output anywhere public.
-- select user_id, last_active from public.inactivity_candidates(now() + interval '90 days' - interval '24 months', 20);

-- ROLLBACK of the lock behaviour only (keeps data): unlock everything and stop enforcing.
-- update public.projects set locked_at = null where locked_at is not null;
-- update public.profiles set plan_max_projects = null where plan_max_projects is not null;
