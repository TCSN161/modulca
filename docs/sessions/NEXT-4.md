# NEXT-4 — proposed next Chat 4 Billing session

**Session:** `4.09.Billing_Addon-Prices-Stripe-Test_2026MMDD` (date = day MAIN starts it)
**Written by:** 4.08 (2026-12-10) · **Model:** Opus (code)

## What 4.08 shipped — add-on price structure, no amounts
- Doc: `docs/research/2026-12-10-addon-price-structure.md` — catalogue (P0–P5 packages, partner signature, E1 build options, render credits, PDF/DWG unlocks, recurring slot), Stripe mapping (Product per add-on, Price by `lookup_key` `addon_<id>[_<variant>]_<cur>`, server-computed `price_data.product` for P2-style prices, metadata, Invoice for quotes), downgrade / lock / refund / dispute / EU withdrawal table, VAT notes (packages = immovable-property service → RO VAT where the plot is; subscriptions/credits = ESS → OSS above €10k; e-Factura), 11 decisions in §9.
- Code: `src/features/billing/addons.ts` (typed catalogue, `tierAccess`, `lookupKey`, `addonMetadata`; **no prices, not used by any route yet**) + `addons.test.ts`.
- Private fill-in sheet: `modulca-private/4-venituri/R11-ADDON-PRETURI-DE-COMPLETAT-2026-12-10.md`.
- No Stripe object, env var, flag or migration changed.

## Prompt for 4.09
You are Chat 4 Billing, session `4.09`. Read this file and the 4.08 doc first.
0. §9 decisions: all 11 approved by Costin on 2026-12-10 as recommended (one discount for all paid tiers, E1 = cost estimate only, full P2→P3 credit, partner bills the signature, render packs yes, credits never expire, refund before download, packages not a referral reward, VAT status → accountant, prices VAT-inclusive B2C, P4 per stage). Check whether the private sheet R11 has amounts. Without amounts, do only steps 3–4.
1. Script (TEST keys only, idempotent, dry-run by default) that creates one Product per sold add-on + Prices by `lookup_key` from `ADDONS`; amounts read from a private/env source, never committed.
2. P2 checkout: `price_data.product` (Product of `pkg-p2`) instead of inline `product_data`; metadata through `addonMetadata` (keeps `kind=doc-package`, so the webhook is unchanged); `invoice_creation` **off** (R12, 10 Dec 2026: the invoice comes from a Romanian invoicing tool sent to e-Factura, not from Stripe). Behind the existing `PACKAGE_SALES_ENABLED`.
3. Generic `quotePackage(level, group, tier)` next to `quoteP2` (P1, P3), using `tierAccess` for the discount rule; upgrade credit P2 → P3 if Q3 approved.
4. Withdrawal-consent field on `package_orders` (migration 019, MAIN applies) + server refuses checkout without it; text from Chat 2, checkbox by Chat 5.
5. VAT: only after the accountant answers Q9 — `automatic_tax` + `tax_id_collection` behind a new flag, off.
Finish: vitest + tsc + build, commit with explicit paths, PR, next NEXT-4.

---

# (history) 4.07 → 4.08

## What 4.07 shipped (master) — server side of referral + non-destructive downgrade
Spec: `docs/research/2026-12-03-referral-downgrade-spec.md` (§8 decisions approved by Costin).

| Area | Change |
|---|---|
| Migration `017_referrals_downgrade.sql` (**not applied**) | profiles: `referral_code`, `referred_by`, `bonus_premium_until`, `last_active_swap_at`, `email_normalized_hash`, `payment_failed_at`, `plan_max_projects`, `last_active_at` (all guarded by `protect_profile_billing_columns`). projects: `locked_at`, `active_pick_at`; trigger `protect_locked_projects` (browser cannot edit a locked project, cannot change lock columns, insert refused at `plan_max_projects`, restore-while-full comes back locked); trigger keeping `updated_at` on lock/delete; Storage insert policy refuses renders into a locked project. Tables `referrals` (RLS, no policies; view `my_referrals` without referee id), `reward_ledger` (select own; unique per referral+kind), `inactivity_notices` (markers, unused yet). RPCs (service role only): `apply_project_locks`, `grant_referral_reward` (atomic, cap 6/calendar year, stacks after promo), `purge_referral_ip_hashes`, `inactivity_candidates`. Apply + checks: `docs/MCA-SQL-017-APPLY.sql`. |
| Deviation from spec §6 | `apply_plan_limits(user, max)` became `apply_project_locks(user, lock[], unlock[], max, pick[], swap)`: the ranking lives in tested TS (`src/features/plan-limits/locks.ts`), SQL only applies it atomically. Extra columns: `plan_max_projects` (lets the DB refuse inserts without tier logic in SQL), `payment_failed_at`, `last_active_at`, `projects.active_pick_at`. |
| Effective plan | `getEffectiveTier(tier, promoAnchor, bonusUntil?)` (types.ts); server `effectiveTierOf` / `maxProjectsOf` / `paymentGraceUntil` / `decideSubscriptionUpdate` in `src/app/api/stripe/billing.ts`. Checkout guard still ignores the bonus, so a trial friend can buy Premium. |
| Downgrade | Default active set = most recently updated, user choice first; fill only when the limit goes up; deleting an active project frees a slot (no auto-fill); swap once / 30 days; unlimited unlocks all. `syncPlanLimits` (webhook, cron, lazy on GET). Flag **`PLAN_LIMITS_ENFORCE=1`** (off). |
| Grace | `invoice.payment_failed` stamps `payment_failed_at`; `subscription.updated` past_due/unpaid keeps the tier 14 days; cron downgrades after; active/cancel clears. |
| Referral | `/register?ref=CODE` → localStorage 30 days → `POST /api/beta/claim` attaches (new account ≤ 7 days, new normalized email, not self, ≤ 10 pending, disposable → rejected, bursts → review). On verified email: beta period → `beta_invited_at` (3-month promo), after beta → `bonus_premium_until` +30 d. Rewards in cron: activation (≥1 module within 30 d, 7-d hold, referrer on free) and paid (`invoice.paid` subscription_create, 14-d hold, `charge.refunded` cancels, same card fingerprint → none; free → month, paying → Stripe balance credit −€19.99, **TEST keys only**). Flags **`REFERRAL_ENABLED=1`**, **`REFERRAL_REWARDS_ENABLED=1`**, optional `BETA_PERIOD_ENDS=YYYY-MM-DD` (unset = beta). |
| Routes | `GET /api/plan/projects`, `POST /api/plan/active`, `GET /api/referral`, `GET /api/cron/billing-daily` (vercel.json 08:30, `?dry=1` = no writes), ai-render 423 `project_locked` when `projectId` sent. |
| Inactivity | `src/features/plan-limits/inactivity.ts` (24 months, 90/30/7) + dry-run report in the cron. **No email, no deletion, no markers written.** |
| Store (minimal) | `bonusPremiumUntil`, `lockedProjectCount`, `canCreateProject` counts active only, `?ref=` capture. |

Tests: `locks.test.ts`, `inactivity.test.ts`, `referral/rules.test.ts`, `billing.grace.test.ts`, `plan/plan.route.test.ts`, 2 store cases. Full suite + tsc + next build green at commit time.
Not verified live: no SQL applied, no Stripe test-mode event run, no signed-in browser run, cron never executed on Vercel.

## Costin / MAIN
1. ✅ Done 2026-12-03: 017 is on prod; PASUL 0 + PASUL 2 (14 checks) all true; trigger test (self-rolled-back) passed: locked edit refused, unlock refused, soft-delete allowed, insert over limit refused, updated_at kept. 0 locked projects after.
2. ✅ Done 2026-12-03: Stripe TEST destination `engaging-bliss` now listens to 6 events (+ `invoice.paid`, `charge.refunded`). Sandbox `stripe trigger` for customer.subscription.updated, invoice.paid, charge.refunded → all delivered to www.modulca.eu, 200 OK (fixtures have no ModulCA user, so no DB change). Cron `billing-daily` run once from the Vercel dashboard → 200, no warnings.
3. Leave flags unset until Chat 5 ships the UI. Then, in this order: `REFERRAL_ENABLED=1` → `PLAN_LIMITS_ENFORCE=1` → (after a test-mode run) `REFERRAL_REWARDS_ENABLED=1`.
4. Dry run any time: `curl -H "Authorization: Bearer $CRON_SECRET" "https://www.modulca.eu/api/cron/billing-daily?dry=1"`.

## Prompt for 4.08 (as written by 4.07; 4.08 was used for the add-on structure instead, these items stay open)
You are Chat 4 Billing, session `4.08`. Read this file first.
0. Check with MAIN: 017 applied (PASUL 2 all true), webhook events added.
1. ✅ Done 2026-12-03 (4.07, Costin approved test accounts on prod): `src/__e2e__/billing408.e2e.ts` (opt-in, `npx vitest run --config src/__e2e__/e2e.config.ts`; flags ON only in that process, no email, 2 test users + Stripe TEST objects deleted in afterAll). 9/9 passed twice: code+link; self-referral refused; friend → 30 days Premium + referral verified; activation (+1 module) → +1 month after the 7-day hold (time simulated by back-dating rows); friend's first invoice (signed `invoice.paid`) → 14 days → paying referrer gets a Stripe credit −€19.99 (`cbtxn_…`, balance −1999 EUR); counts-only stats (2 months this year); real Stripe refund + `charge.refunded` → no paid reward; payment failure → grace keeps Premium → after 14 days free, oldest project locked, swap ok then 429 cooldown, claim shows 1 locked, active again → all unlocked; cron dry run 200. DB after: 0 test users / referrals / ledger / locked. Not covered: `checkout.session.completed` path, beta-invite branch of the friend grant (unit-tested only), a real browser session (route auth was mocked).
2. Account deletion must remove Storage objects (5.11 gap) before inactivity deletion is built; then inactivity emails (texts approved by Costin) + deletion behind their own flags.
3. Programme terms page text (UCPD art. 7) with Chat 2/legal; privacy policy retention lines (24 months, IP hash 30 days).
4. Still open from 4.06: invite-code field on register, prod smoke test, promo email texts approval.
Finish: vitest + tsc + build, commit with explicit paths, push, next NEXT-4.

## Open, owned elsewhere
- Chat 5: all UI (see `docs/sessions/NEXT-5.md` → "For Chat 5 (UI)").
- BUG-B2-01 (`useRenderEngine` raw tier): Chat 3, mostly moot.
- ST18 (Google consent shows supabase.co): MAIN.
