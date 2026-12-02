# NEXT-4 — proposed next Chat 4 Billing session

**Session:** `4.07.Billing_Invite-Field-Smoke-Approvals_2026MMDD` (date = day MAIN starts it)
**Written by:** 4.06 (2026-12-03) · **Model:** Opus (code)

## What 4.06 shipped (master)
| Area | Change |
|---|---|
| Cost cap (spec `docs/MCA-SPEC-USER-COST-CAP.md`) | Migration `014_user_cost_month.sql` (table `user_cost_month` in micro-EUR, RPCs `cost_cap_state` / `add_cost` with advisory lock, service role only). `src/shared/server/costCap.ts`: cap = round(30% × `ACCOUNT_TIERS.priceMonthly`) → €6 / €15 / €45 (promo user = Premium = €6), `isOverCostCap`, `recordUserCost`, `USD_TO_EUR = 0.92` (kept in costCap.ts, not shared config, to avoid a hotspot file). **No-op before 014**: a missing RPC (PGRST202 / 42883) switches the cap off for the instance; other RPC errors → in-memory fallback. |
| Wiring (done here, small) | `creditManager.UseEngineContext.overUserCap` → only band `free` passes (after the free-band early return). `/api/ai-render`: `startRender` reads the cap once; `tryEngines(..., { ctx, over })`; `recordUserCost` after a successful call with cost > 0; header `X-Cost-Cap: reached` on the image. `/api/consultant`: over cap → paid providers (anthropic, openai) dropped from the chain; after a paid answer `recordUserCost` with an estimate (`CONSULTANT_EST_COST_USD`: anthropic $0.02, openai $0.005 per answer — refine with real usage); header on the JSON. |
| BUG-B2-04 promo expiry email | Migration `016_promo_expiry_emails.sql` (markers `(user_id, kind '7d'|'0d')`, RLS, no policies). Rules `src/features/beta/promoExpiry.ts` (7d = 1..7 days left; 0d = ended < 3 days ago, so old expiries are never mailed; max 80/run for Resend free). Draft texts RO/EN/NL `src/features/beta/promoExpiryEmails.ts`, **`PROMO_EXPIRY_TEMPLATES_APPROVED = false`**. Cron `GET /api/cron/promo-expiry` (Bearer `CRON_SECRET`), `vercel.json` cron `0 8 * * *`. Sends only if `PROMO_EXPIRY_EMAILS=1` AND templates approved AND `RESEND_API_KEY` AND table 016 exists; otherwise dry run (logs masked emails, JSON report, writes nothing). Send path: claim marker (insert-if-absent) → send → on failure delete marker (retry tomorrow). |
| Paste-ready SQL | `docs/MCA-SQL-014-016-APPLY.sql` (PASUL 1 apply, PASUL 2 check, PASUL 3 optional add_cost test). **Not applied.** |

Tests: `costCap.test.ts`, `promoExpiry.test.ts`, 2 new cases in `creditManager.test.ts`.
Not verified live: no RPC on prod yet, no cron run on Vercel, no signed-in browser run.

## Costin / MAIN
1. SQL Editor → `docs/MCA-SQL-014-016-APPLY.sql` PASUL 1, Run; PASUL 2 must be all true.
2. Vercel env (Production): `CRON_SECRET` (any long random string) — without it the cron answers 503 and does nothing. Leave `PROMO_EXPIRY_EMAILS` **unset** until step 3.
3. Approve or edit the email texts in `src/features/beta/promoExpiryEmails.ts` (RO/EN/NL, 7d + 0d). Then a session flips `PROMO_EXPIRY_TEMPLATES_APPROVED` to true and MAIN sets `PROMO_EXPIRY_EMAILS=1`.
4. Dry run any time: `curl -H "Authorization: Bearer $CRON_SECRET" https://www.modulca.eu/api/cron/promo-expiry` → JSON `mode: "dry-run"` + who would get what (masked).
First real 7d emails would be due around 2027-03-08 for the 15 Dec wave (3 months − 7 days), so there is time.

## Prompt for 4.07
You are Chat 4 Billing, session `4.07`. Read this file first.
0. Check with MAIN: 014/016 applied (PASUL 2), `CRON_SECRET` set, one dry-run JSON from the cron.
1. **Sign-up "Invite code" field** (skipped in 4.06): optional input on the register form writing `INVITE_CODE_STORAGE_KEY` (RO/EN/NL), if MAIN still wants it beyond `?invite=`.
2. **Prod smoke test** (skipped in 4.06, no test account): not invited → Explorer; allowlisted → Premium (Beta, ~90d left); `/api/stripe/status` shows `betaInvitedAt`. With 014 applied: a paid render adds a row in `user_cost_month`.
3. If Costin approved the email texts: put his final texts in, flip `PROMO_EXPIRY_TEMPLATES_APPROVED`, test with one allowlisted test address.
4. Spec item 4 (UI): `/api/stripe/status` adds `costCapEur`, `costUsedEur` (use `getCostCapState`); dashboard shows it; UI reads `X-Cost-Cap: reached` to explain the quality drop (Chat 3/Chat 2 UI owners).
Finish: vitest + tsc, commit with explicit paths, push, next NEXT-4.

## Open, owned elsewhere
- BUG-B2-01 (`useRenderEngine` raw tier): Chat 3, mostly moot (routes use `getServerTier`).
- ST18 (Google consent shows supabase.co): MAIN.
- Consultant cost estimates are flat per answer; real token-based cost would need `anthropic.ts` to return usage (Chat 2).
