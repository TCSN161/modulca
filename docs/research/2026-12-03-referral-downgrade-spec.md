# Referral rewards and non-destructive downgrade: spec (10.04, 2026-12-03)

Status: **rules approved by Costin on 2026-12-03 (all 8 decisions in §8 as recommended)**; implementation next (Chat 4 backend, then Chat 5 UI). Business numbers (prices, margins, cost model) live in the private plan, not here.
Owners after approval: Chat 4 (DB, billing, entitlements), Chat 5 (UI). Migrations are applied by MAIN.

## 1. Principles
1. **Nothing is deleted when a plan ends.** Projects over the plan limit become *locked*, never removed.
2. **Locked = visible, exportable, deletable, not editable.** Paying again unlocks everything at once.
3. **Rewards follow real events**, not clicks: a verified, active friend; a paying friend after the withdrawal period.
4. **Users share their own link.** ModulCA does not email people who have no account.
5. **Minimal data**: the referrer never sees the friend's email.

## 2. Benchmarks (summary)
| Product | Downgrade behaviour | Referral |
|---|---|---|
| Miro | 3 most recently created boards stay editable, others view-only ([help](https://help.miro.com/hc/en-us/articles/360017731453-The-board-is-locked)) | none found |
| Figma | team over Starter limits is locked for editing, files stay viewable ([help](https://help.figma.com/hc/en-us/articles/360046216313)) | none found |
| Dropbox | over quota: no sync, view/download only; files may be removed after notice if it stays over quota ([help](https://help.dropbox.com/accounts-billing/space-storage/over-storage-limit)) | extra space for both sides after the friend installs the app and verifies email, capped ([help](https://help.dropbox.com/storage-space/earn-space-referring-friends)) |
| Google One | over quota for 2 years → content may be deleted, at least 3 months' notice ([help](https://support.google.com/drive/answer/9312312)) | — |
| SketchUp / Trimble Connect | Pro features lost; over free storage → read-only, data kept ([help](https://help.sketchup.com/en/admin/refunds-and-cancellations)) | — |
| Canva | designs kept; Pro elements watermarked ([help](https://www.canva.com/help/about-canva-teams/)) | credits (terms unclear) |
| Claude | moves to Free limits at period end; data kept | guest pass: short Pro trial for a friend ([help](https://support.claude.com/en/articles/13456702-claude-code-claude-cowork-and-claude-design-guest-passes)) |
| Notion | downgrade at end of billing period ([help](https://Notion.com/help/upgrade-or-downgrade-your-plan)) | affiliate reward clawed back on early downgrade/refund ([affiliates](https://www.notion.com/affiliates)) |
| Floorplanner | basic projects kept indefinitely ([pricing](https://floorplanner.com/pricing)) | — |

## 3. Referral rules
Parameters (values set in config, decided privately): `REFERRAL_FRIEND_TRIAL_DAYS`, `REFERRAL_ACTIVATION_HOLD_DAYS`, `REFERRAL_PAID_HOLD_DAYS` (≥ the 14-day withdrawal period), `REFERRAL_MAX_MONTHS_PER_YEAR`, `REFERRAL_MAX_PENDING`, `REFERRAL_MONTH_EXPIRY_MONTHS`.

| Event | Friend | Referrer |
|---|---|---|
| Signs up with the link and verifies email | Premium trial, **no card**, no auto-renewal (during beta the link also counts as a beta invite) | pending |
| Activated: saves a project with ≥1 module within 30 days | — | +1 Premium month, **only if on Explorer**, after the activation hold |
| Pays first invoice, no refund during the hold | — | +1 month for everyone: Explorer → Premium month; paying user → account credit equal to one Premium month (never a month of a higher tier) |

Eligibility: the friend is a new account (normalized email never seen); disposable domains get no reward; same card fingerprint as the referrer → no paid reward; bursts on one code or one IP → manual review. Rewards stack and are consumed in order; no cash value; not transferable.

## 4. Downgrade rules
- **Triggers**: subscription cancelled (at period end); payment failed (features kept while Stripe retries, then downgrade); beta promo or referral months end.
- **Active set**: up to the plan's `maxProjects` (from `ACCOUNT_TIERS`). Default = most recently updated. The user can pick before and after the downgrade; one free swap per cooldown period; deleting an active project frees a slot immediately.
- **Locked project**: shown with thumbnail, name, date and a lock badge; read-only summary view; **export** (renders + JSON/PDF summary) and delete always allowed; no editing, no new renders, no duplicate.
- **New projects**: allowed only while active projects < `maxProjects`.
- **Renders**: kept in Storage; no new saves above `savedRenders`.
- **Upgrade**: unlocks all projects.
- **Retention**: locked data is kept while the account is active. Inactive account (no login) for a long period → warning emails (90/30/7 days) → deletion. Account deletion must also remove Storage objects (known gap from 5.11).

## 5. Legal notes (not advice)
- "Free" may be used only when the consumer pays nothing but the unavoidable cost (UCPD Annex I point 20). No card, no auto-conversion.
- Programme terms must be published and clear (UCPD art. 7).
- Digital content Directive 2019/770 art. 16(4): after termination the consumer can retrieve content they created → keep export for locked projects. Art. 19: changes that disadvantage paying users require notice.
- GDPR: retention and inactivity rules in the privacy policy (art. 13(2)(a)); fraud signals (IP hash) kept short-term under legitimate interest (recital 47); referrer sees no friend personal data.

## 6. Data model (migration 017, proposal)
```sql
alter table profiles
  add column referral_code text unique,
  add column referred_by uuid references profiles(id),
  add column bonus_premium_until timestamptz,
  add column last_active_swap_at timestamptz,
  add column email_normalized_hash text;

create table referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references profiles(id) on delete cascade,
  referee_id uuid not null unique references profiles(id) on delete cascade,
  status text not null check (status in ('signed_up','verified','activated','paid','rejected')),
  activated_at timestamptz, paid_at timestamptz,
  reward_activation_granted_at timestamptz, reward_paid_granted_at timestamptz,
  risk_flags jsonb not null default '{}', ip_hash text,   -- ip_hash purged after 30 days
  created_at timestamptz not null default now()
);

create table reward_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  referral_id uuid references referrals(id) on delete set null,
  kind text not null check (kind in ('activation','paid')),
  months int not null default 1,
  granted_at timestamptz not null default now(),
  stripe_balance_txn text
);

alter table projects add column locked_at timestamptz;
create index on projects(user_id) where locked_at is null and deleted_at is null;
```
- RLS: `projects` update requires `auth.uid() = user_id and locked_at is null`. Referrers read their referrals through a view without `referee_id`.
- RPCs (service role): `apply_plan_limits(user_id, max_active)` (idempotent; `-1` unlocks all), `swap_active_project(locked_id, active_id)` (cooldown check).
- Callers: Stripe webhook (subscription updated/deleted, first `invoice.paid`), promo-expiry cron, a daily cron for `bonus_premium_until` and reward holds.

## 7. Code changes
- `getEffectiveTier(tier, promoAnchor, bonusUntil)`: Premium if beta promo active **or** `bonusUntil > now`.
- `canCreateProject` (auth store): count **active** projects (`locked_at is null`), not all; new message pointing to delete/upgrade.
- Signup: `?ref=CODE` → 30-day cookie → `referred_by` + `referrals` row at profile creation; during beta also sets `beta_invited_at`.
- UI: locked card, "choose active projects" screen, read-only summary + export, referral page (link, copy/share, progress without friend data), banner.
- Order: **downgrade first** (needed before the first beta promos expire), then referral. Estimate ~6 dev days total (Chat 4 ≈ 3.5–4, Chat 5 ≈ 2.5).

## 8. Decisions (approved by Costin, 2026-12-03)
1. Reward ladder as in §3 (friend: 30 days Premium, no card; referrer: 1 month on activation if on the free plan, 1 month for everyone when the friend pays and 14 days pass). 2. Cap: 6 earned months per calendar year. 3. Active-project swap: once every 30 days. 4. Locked projects: read-only view + export + delete, no editing. 5. Inactive accounts: deletion after 24 months without login, warnings at 90/30/7 days; HD renders of locked projects kept for now. 6. Payment failure: 14-day grace. 7. In beta the referral link counts as a beta invite. 8. Promo 7-day email gets a "choose your active projects" link (new copy shown to Costin before release).
