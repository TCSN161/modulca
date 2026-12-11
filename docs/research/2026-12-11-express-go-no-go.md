# Express — go / no-go for `EXPRESS_ENABLED` in production (8.04, 2026-12-11)

**Decision owner:** Costin. This note only lists the facts and the checklist.

## Verdict

**GO, with conditions** (the checklist below), once PR 8.04 is merged and the Express E2E runs in CI.

- Code is ready: unit + golden tests and the E2E (brief → project → 3 renders → presentation, overwrite guard, plan-limit stop) are green on master + 8.04.
- Cost is bounded by the server, not by Express: Explorer (free) renders use **only €0 engines** (`FALLBACK_FREE`: Cloudflare, Cloudflare klein, Pollinations, …) and the server-side daily quota (`aiRendersPerDay`: guest 2, free 3, premium 5). One Express run = at most 3 renders = the whole free day.
- **No-go if** any of these is false: the CI workflow is installed and green; one prod-like run (preview deployment) worked; the Cloudflare free pool has room (10k neurons/day ≈ 100 images, shared with the Render step).

## Checklist

### Env vars (Vercel, Production)
- [ ] `NEXT_PUBLIC_EXPRESS_ENABLED=1` — **inlined at build time**: set it, then **redeploy** (a new build). `EXPRESS_ENABLED=1` alone turns on the server route only.
- [ ] Not set in prod: `E2E_MOCK_RENDERS`, `E2E_MOCK_RENDERS_ALLOW_PROD` (the mock already ignores `VERCEL_ENV=production` without the second one).
- [ ] Cloudflare keys present (already used by the Render step): the engine audit / `docs/AI_PROVIDERS.md` shows `cloudflare` and `cloudflare-klein` healthy.
- [ ] Optional kill switch ready: `AI_ENGINES_DISABLED=<ids>` stops an engine without a deploy.

### Quotas and cost cap
- [ ] Renders: the server quota counts each Express render like any render (no Express-specific counter yet; NEXT-8 item 3). A free user who used 3 renders today gets the 429 message (RO/EN/NL) and can retry tomorrow (✗ + "Reîncearcă randările").
- [ ] Per-image cost ceiling: `maxCostUsdPerImage` (free 0.005 USD, premium 0.05) — Express passes it, the server re-checks the real tier.
- [ ] Watch the first week: Cloudflare neurons/day (Express adds up to 3 images per run).

### Plan limits (`PLAN_LIMITS_ENFORCE=1`)
- [x] Express asks `/api/plan/projects` first; at the limit (Explorer: 2 active) it shows the approved "limit reached" message with *Choose active projects* / *See plans*, and generates nothing. A refusal at save time (race) shows the same message.
- [ ] Known (QA 1.10 B1): `profiles.project_count` is never updated, so the client-side count is dead; the DB trigger is the real limit. Express does not depend on the client count.

### Product
- [ ] Entry point: no link points to `/express` yet (URL only). Decide where it shows (landing, dashboard, wizard) — or turn the flag on first as a "hidden URL" beta.
- [ ] Wording reviewed by Costin (RO): form, warnings (e.g. "Suprafața a fost redusă la limita de module a planului dvs."), disclaimer.
- [ ] Known limits, shown honestly: 110 m² on Premium gives 12 modules (~96 m²) with a warning; traditional-romanian has no catalog products yet (0 products, G2).

### After switching on
- [ ] Sentry: watch `/express` and `/api/ai-render` errors for 48 h.
- [ ] One real run on production by Costin (his account, 3 renders), then delete the test project.
- [ ] Rollback = unset `NEXT_PUBLIC_EXPRESS_ENABLED` + redeploy (`/express` returns 404 again; saved Express projects stay normal projects).
