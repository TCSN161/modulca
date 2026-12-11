# Plan limits QA on a free account (session 1.10, 11 Dec 2026)

**Question:** can we turn on `PLAN_LIMITS_ENFORCE=1` in production?
**Answer: GO**, with two checks first (see "Before turning it on").

## How it was tested

- Local dev server only (`.claude/launch.json` entry "QA plan limits (enforce on)", `cmd /c set PLAN_LIMITS_ENFORCE=1&& set PORT=3010&& npm run dev`). No `.env.local` in the worktree, so the app ran in **demo mode**: the account lives in the browser, no production database or account was touched.
- Account: local demo "QA Explorer" (tier `free` = Explorer), plus the server's guest path (`guest_free`) for API calls.
- The "locked project" screens were driven with the dev-only `localStorage["mca_plan_mock"]` hook (`src/features/plan-limits/client.ts`), because demo mode has no Supabase to store locks.
- The rest was read from code: `src/features/plan-limits/`, `supabase/migrations/017_referrals_downgrade.sql`, `src/shared/server/quota.ts`, `FeatureGate`, render, package and presentation pages.
- Limits of this run: the PC had almost no free commit memory (about 4 GB free of 65 GB; `NahimicService` alone held 12.6 GB), so the dev server crashed with "heap out of memory" three times. NL was checked from the message files, not on screen. Real render quota exhaustion could not run locally: there are no engine keys in the worktree, every engine fails and the quota is refunded by design.

## What `PLAN_LIMITS_ENFORCE` actually switches

Only the **project-count locks** (4.07 / 5.14 / 5.15):
- `GET /api/plan/projects` syncs locks (`syncPlanLimits`) and stores `profiles.plan_max_projects`;
- the DB trigger `protect_locked_projects` then refuses a new project over the limit (`project_limit`) and edits of a locked project (`project_locked`);
- `/api/ai-render` refuses renders on a locked project (423);
- the daily cron and the Stripe webhook re-sync.

AI render quotas, the Structure view, PDF exports and the P2 package are **not** behind this flag. They are already live in production today.

## Results

| # | Limit (Explorer) | Where enforced | Blocks? | Message RO/EN/NL | Link to upgrade | Notes |
|---|---|---|---|---|---|---|
| 1 | **Projects: 2 active** | Flag ON: DB trigger `project_limit` + dashboard (`plan.canCreate`). Flag OFF: only the client | **Flag OFF: no.** A 3rd project was created via `/project/new` (screenshot 04: "3/2 projects"). Flag ON: yes (server trigger) | `plan.limit.createBlocked`: RO/EN/NL complete (53/53 keys in each language) | Yes: "Choose active projects" + "See plans" | **Bug B1:** `profiles.project_count` is never updated (no trigger, no code), so the client check `canCreateProject()` always sees 0 and never blocks. The dashboard only hides "New project", with no message, when the flag is off. Turning the flag ON closes this gap on the server. |
| 2 | **AI renders: 3/day, 5/month** (guest 2/day, 3/month) | Server `consume_quota` (Postgres, atomic), 429 `QUOTA_EXCEEDED`; client counter `canUseMonthlyRender` | Yes, server-side (unit tests `quota.test.ts`); failures refunded | Server text EN only ("Daily AI render limit reached (3/day on Explorer). Resets at 00:00 UTC."); saved-view panel monthly text is translated (`saved3d.quota`) | Render page: "Upgrade" button → `/pricing`. Saved-view panel: no link | **B3 (small, i18n):** the 429 text in the render bar and the saved-view panel is English only. The daily case shows the server message, which is clear. Independent of the flag. |
| 3 | **3D viewer "Structure" = Premium+** | `FeatureGate requires="structureView"` in `HouseViewer` | Yes: lock on the chip (02), Premium card in place of the canvas (03) | `featureGate.*` RO/EN/NL complete | **No link before this PR** (B2): text and price only | **Fixed in this PR:** "See plans →" button to `/pricing` in every `FeatureGate` prompt (RO "Vezi planurile", EN "See plans", NL "Bekijk abonnementen"). |
| 4 | **P2 package page** | Not a plan feature: sold per package (Stripe TEST checkout) | Not blocked for Explorer, by design: watermarked preview, then pay | `SALES_UI` RO/EN | Checkout | OK. Test 3 finding "the page shows P2 for a medium module" stays with 5.34. |
| 5 | **Exports / presentation** (`exportPdf`, `pdfPresentation`, `sharableLink` = Premium) | `FeatureGate … hideIfLocked` in Technical and Presentation | Yes: the buttons are hidden for Explorer | n/a (hidden) | No upsell: the buttons just aren't there | UX idea for later: show them locked with the upgrade prompt instead of hiding them. Locked projects keep their export (JSON + PDF summary, screenshot 08), as the spec says. |
| 6 | **Downgrade (non-destructive)** | `planLocks` (pure, unit-tested) + RPC `apply_project_locks` + trigger | Yes: over-limit projects become read-only, nothing deleted; newest updated stay active; swap once per 30 days; deleting frees a slot | Banner, locked card, locked view, choose screen: RO/EN/NL complete (05–09) | Yes: "Choose active projects" + "See plans" on every screen | Good. Restoring from the trash while full comes back locked (trigger). |

Unit tests run in this session: `src/features/plan-limits` (locks, choose, banners, errors, locked summary), `quota.test.ts`, dashboard and `/project/new` page tests, render tests: **17 files, 115 tests passed**, `tsc --noEmit` clean. Not run: the Stripe/Supabase e2e (`src/__e2e__/billing408.e2e.ts` step 8 covers payment failure → Explorer + locks + choose/swap cooldown on the real database; run by 4.08, PR #36).

## Bugs found

| ID | Severity | What | Status |
|---|---|---|---|
| B1 | Medium (flag OFF), none when ON | `profiles.project_count` is never maintained, so the client project limit never fires. With the flag OFF (today), Explorer users can create unlimited projects via `/project/new`, templates or "I want an annex". | Fixed by turning the flag ON (the server trigger counts real rows). Follow-up: compute the count from the project list or drop the column. |
| B2 | Small | `FeatureGate` upgrade prompt had no link to the pricing page | **Fixed in this PR** |
| B3 | Small | 429 render-limit texts are English only (`useRenderEngine` `DEFAULT_ERRORS`, server `reasonFor`) | Open, for the render/i18n owner |
| B4 | Small | `canCreateProject().reason` is an English string (shown only when the flag is off) | Open, low priority |
| C1 | Small | **Clipboard:** `RenderPage.tsx` "📤 Share with Friends": without the Web Share API (desktop Firefox, embedded browsers such as the app's browser pane) the click silently ran `navigator.clipboard.writeText(window.location.href)`, i.e. copied the **private** project URL (useless to a friend), with an English `alert` | **Fixed in this PR:** the button shows only where Web Share exists, and the clipboard fallback is removed. "Save Image" stays. |

Clipboard search, whole `src/`: `navigator.clipboard` in 4 places, no `execCommand('copy')`, no copy-on-click library. The other three are explicit copy actions and stay: Walkthrough "Share" (shows "copied"), Presentation share link (Premium, "Link copied" alert), Referral "Copy link". "Save for render" in the 3D viewer writes nothing to the clipboard: checked with a clipboard monitor injected in the page (no `writeText`, `copy` event or `execCommand` call during the click).

## Before turning it on (prod)

1. **See who would get locks.** On first dashboard visit after the switch, a free user with no promo or bonus and more than 2 projects gets the extra ones locked (read-only, not deleted). Count them first in the Supabase SQL editor:
   ```sql
   select p.id, count(*) as projects
   from profiles p join projects pr on pr.user_id = p.id and pr.deleted_at is null
   where p.tier = 'free'
     and (p.beta_invited_at is null or p.beta_invited_at < now() - interval '3 months')
     and (p.bonus_premium_until is null or p.bonus_premium_until < now())
   group by p.id having count(*) > 2;
   ```
2. **Migration 017 applied in prod** (already a precondition of 4.07; `GET /api/plan/projects` answers `schemaReady: true`).

Then set `PLAN_LIMITS_ENFORCE=1` in Vercel (Production) and redeploy. Rollback = remove the variable: locks already written stay until a re-sync. To fully undo, run the RPC with an empty lock list, or `update projects set locked_at = null` (service role).

## Screenshots

| | |
|---|---|
| ![](img/2026-12-11-plan-limits-qa/01-dashboard-explorer.jpg) Explorer dashboard: 0/2 projects, 0/5 renders | ![](img/2026-12-11-plan-limits-qa/04-demo-3-of-2-projects.jpg) B1: 3/2 projects created, flag off path (demo) |
| ![](img/2026-12-11-plan-limits-qa/02-viewer-structure-locked-chip.jpg) Viewer: "Structure 🔒" | ![](img/2026-12-11-plan-limits-qa/03-structure-premium-gate.jpg) Structure gate (before the "See plans" fix) |
| ![](img/2026-12-11-plan-limits-qa/05-downgrade-banner-en.jpg) Downgrade banner EN | ![](img/2026-12-11-plan-limits-qa/06-locked-card-create-blocked-en.jpg) Locked card + create blocked EN |
| ![](img/2026-12-11-plan-limits-qa/07-locked-card-ro.jpg) Locked card RO | ![](img/2026-12-11-plan-limits-qa/08-locked-project-view-ro.jpg) Locked project view RO (export kept) |
| ![](img/2026-12-11-plan-limits-qa/09-choose-active-ro.jpg) Choose active projects RO | ![](img/2026-12-11-plan-limits-qa/10-render-ai-mode-explorer.jpg) Render step, AI mode, Explorer |
