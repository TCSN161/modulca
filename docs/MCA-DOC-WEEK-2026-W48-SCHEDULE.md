# Week Plan — W48 (Mon 23 Nov to Sun 29 Nov 2026)

**Written by**: 1.02.MAIN_WeeklyPlan-W48_20261123 (Monday, not Friday — first week of the ritual)
**Phase**: Phase 1 closed (100%). Phase 2 (CATUC content) kicks off **Wed 25 Nov**.
**Inputs**: [[MCA-DOC-STATUS-2026-11-21]] · [[MCA-DOC-WEEKEND-PLAN-2026-11-22]] · [[MCA-DOC-PHASE2-KICKOFF-CHECKLIST]] · [[MCA-SPEC-CATUC-PHASE2-PLAN]]
**Bigger picture (all chats, to Dec 15 beta)**: [[MCA-DOC-ROADMAP-ALL-CHATS-2026-11-23]]

---

## 0. Date correction (read first)

Earlier docs say "Phase 2 kickoff **Wed 26** Nov". **26 Nov 2026 is a Thursday.** The weekday slip runs through STATUS-2026-11-21 §6, WEEKEND-PLAN, PHASE2-KICKOFF-CHECKLIST and the NAMING doc §4 example (where "Fri 28" is actually Saturday).

**Decision (Costin, 2026-11-23): keep the weekday, move the date → kickoff Wed 25 Nov.**
- Sequence stays as originally intended: Wed F2 → Thu F3 → Fri F4 + F6. Phase 2 content is done before the weekend.
- the partner architect's review window (Nov 28 – Dec 3) is unchanged and now gets F2–F6 together.
- Cost: one day less buffer. NotebookLM Q1–Q10 must be ingested by **Tue 24 EOD**.
- Live docs updated to 25 Nov (KICKOFF-CHECKLIST, PHASE2-PLAN, BLOCKERS-ACTIVE). STATUS-2026-11-21 and WEEKEND-PLAN are point-in-time snapshots and stay as written; this doc supersedes their calendars.

---

## 1. Expected sessions

| Day | Chat | Session name | Est. duration | Est. tokens |
|---|---|---|---|---|
| Mon 23 | 1.MAIN | 1.02.MAIN_WeeklyPlan-W48_20261123 (this one; stays open for Arhitectul Partener + NotebookLM updates) | 30 min | 8k |
| Mon 23 | user | — Arhitectul Partener email: personalize + send ([template](MCA-DOC-ARCHITECT-EMAIL-TEMPLATE.md)) | 30 min | 0 |
| **Wed 25** | user | — NotebookLM: upload 3 CATUC sources + Q1–Q10 ([queries](research/2026-11-19-notebooklm-catuc-queries.md)) | 1–1.5h | 0 |
| Wed 25 | user | — DeepSeek $5 top-up (Phase 2 translation from Wed 25; or tell MAIN "no") | 2 min | 0 |
| Wed 25 | 2.Neufert | 2.02.Neufert_NotebookLM-Ingest_20261125 | 30 min | 8k |
| ~~Tue 24 PM~~ | 1.MAIN | ~~1.03 Readiness~~ — done early Tue AM in 1.02 | — | 0 |
| **Thu 26** | 2.Neufert | **2.03.Neufert_Phase2-F2-Content_20261126** (kickoff) | 3h | 30k |
| Fri 27 | 2.Neufert | 2.04.Neufert_Phase2-F3-Content_20261127 | 4h | 40k (CRITICAL) |
| Mon 30 (W49) | 2.Neufert | 2.05.Neufert_Phase2-F4-F6-Content_20261130 | 3h | 25k |
| Fri 27 | 1.MAIN | 1.04.MAIN_Week-Wrap-W48_20261127 (W48 wrap + W49 schedule) | 30 min | 8k |
| Sat 28 | — | Buffer only (overflow from F3/F4/F6). Default: rest. | — | 0 |
| Sat 28 → | 7.Partners | Only if Arhitectul Partener replies: 7.0x.Partners_Architect-Engagement_{date} | 30 min | 5k |
| Sun 29 | 1.MAIN | 1.05.MAIN_Month-Retro-2026-11_20261129 (last Sunday of month ritual) | 30 min | 8k |

**Total estimated tokens**: ~160k (≈ 103k Neufert, ≈ 22k MAIN, ≈ 5k Partners, rest margin). Weekly budget resets Sat 06:00.

**Inactive this week**: 3.Engines, 4.Billing, 5.Drawings. Open them only for incidents.

### Note on the ingest session's chat
NAMING doc §3 lists the ingest as `1.03.MAIN_NotebookLM-Ingest`. But `scripts/catuc-ingest.mjs` writes to `src/knowledge/06-regulations/**`, which WORKFLOW §10 puts in Neufert's write paths, and WORKFLOW §1 gives the NotebookLM workflow to Neufert. **This plan moves the ingest to Chat 2.** MAIN only checks that the answers JSON exists and runs the Go/No-Go.

---

## 2. Day-by-day detail

### Mon 23 — plan + Arhitectul Partener outreach
- MAIN: this schedule (done). Stays on standby for two user updates:
  1. **Arhitectul Partener replied / email sent** → MAIN logs it here (§6) and, if the reply needs follow-up (contract, fee, call), writes `docs/handoffs/MCA-HANDOFF-7-ARCHITECT-ENGAGEMENT-{date}.md` for Chat 7.
  2. **NotebookLM Q1–Q10 done** → MAIN confirms the answers file path and gives the Chat 2 opening prompt (§5).
- User: send Arhitectul Partener email. Ask him to confirm the **Nov 28 – Dec 3** review window.

### Tue 24 — NotebookLM + readiness gate
- User (morning, if possible): NotebookLM steps 1–7 from WEEKEND-PLAN §B. Save answers as JSON (or paste in chat; MAIN converts to JSON).
- Chat 2: `node scripts/catuc-ingest.mjs <qa.json>` → produces `docs/research/2026-11-24-notebooklm-catuc-answers.md` + populated `catuc-169-2026.new.md`. Commit.
- MAIN (evening): run the "pre-conditions" block of PHASE2-KICKOFF-CHECKLIST (ops:check, workflows, ingest committed, Arhitectul Partener status). Write `docs/handoffs/MCA-HANDOFF-2-PHASE2-KICKOFF-2026-11-24.md`: F2 → F3 → F4/F6 order, done criteria, which parts go to DeepSeek (translation / boilerplate only — no CATUC legal reasoning).
- **Go** if ingest is committed. **No-Go** → F2 slips to Thu 26, F3 to Fri 27, F4 + F6 to Mon 30.

### Wed 25 — Phase 2 kickoff: F2
- `building-permit-process.new.md`: fill the existing skeleton with the NotebookLM answers. Claude writes the legal text; DeepSeek does EN translation.
- Done = file complete, frontmatter sources updated, tests green, committed.

### Thu 26 — F3 (critical legal)
- `modular-prefab-regulations.new.md`. Every sentence is checked against the CATUC article text; Arhitectul Partener reviews it in his window.

### Fri 27 — F4 + F6 + week wrap
- F4 `urban-planning-pug-puz` (PUG/PUZ remap) + F6 `building-permit-romania.md` body rewrite.
- Evening MAIN: W48 wrap + `MCA-DOC-WEEK-2026-W49-SCHEDULE.md` (Arhitectul Partener review loop, fixes from review, F8 index regen after deploy, Phase 2 deploy).

### Sat 28 / Sun 29 — rest
- Arhitectul Partener review window opens Sat 28 (if confirmed). Review block = F2 + F3 + F4 + F6 + the already-prepped F1/F5/F7/F9/F10.

---

## 3. Priorities

1. **NotebookLM Q1–Q10 ingested by Tue 24 EOD.** Hard gate for F2.
2. **Arhitectul Partener email sent Mon 23.** Closes B4 sooner; his window starts Sat 28.
3. **F2 → F3 → F4/F6** in that order (F3 is the critical legal one).
4. W49 schedule written on Fri 27 (first real Friday ritual).

---

## 4. Dependencies & risks

| Risk | Trigger | Mitigation |
|---|---|---|
| NotebookLM Q&A not done by Tue 24 | User busy / tool friction | No-Go at Tue gate: F2 Thu 26, F3 Fri 27, F4+F6 Mon 30. No work on F2 without source answers. |
| NotebookLM answers poor quality | Vague or wrong article references | Re-query with exact article numbers; fallback Perplexity (free tier) or Gemini Flash on the PDF. Cross-check every cited article against `catuc-169-2026-articole.json`. |
| Arhitectul Partener silent by Fri 27 | No reply | Follow-up email Mon 30; backup plan per ARCHITECT-EMAIL-TEMPLATE "If Arhitectul Partener declines" section. Content is committed but **not deployed** without his review. |
| Arhitectul Partener window shifts | He proposes other dates | Fine. Content stays undeployed; W49 adapts. Beta 15 Dec has slack. |
| F3 overruns 4h | Legal complexity | Push F4/F6 to Sat 28 buffer or Mon 30; never rush F3. |
| Token budget | F3 heavier than estimated | ~160k is within the weekly allowance; MAIN sessions stay short. |

---

## 5. Paste-ready opening prompts

**Tue 24, Chat 2 (after NotebookLM done):**
> Session: 2.02.Neufert_NotebookLM-Ingest_20261124. Read docs/MCA-DOC-CHAT-WORKFLOW-2026-11-22.md §9 read-first files, then docs/MCA-DOC-WEEK-2026-W48-SCHEDULE.md §2 Tue. Run scripts/catuc-ingest.mjs on {path to qa.json}, review output vs catuc-169-2026-articole.json, commit.

**Tue 24 evening, Chat 1:**
> Session: 1.03.MAIN_Phase2-Readiness_20261124. Read §9 files + docs/MCA-DOC-WEEK-2026-W48-SCHEDULE.md §2 Tue. Run the readiness gate and write the Phase 2 kickoff handoff for Chat 2.

**Wed 25, Chat 2:**
> Session: 2.03.Neufert_Phase2-F2-Content_20261125. Read §9 files + docs/handoffs/MCA-HANDOFF-2-PHASE2-KICKOFF-2026-11-24.md. Execute F2.

---

## 6. Live log (updated during the week)

| When | Event |
|---|---|
| Mon 23 | W48 schedule written. Kickoff moved to Wed 25 (Costin). Waiting on: Arhitectul Partener email (sent? reply?), NotebookLM Q1–Q10. |
| Mon 23 | **Arhitectul Partener: OK in principle.** Next: 30-min call (questions + fee structure in `handoffs/MCA-HANDOFF-7-ARCHITECT-ENGAGEMENT-2026-11-23.md`), then agreement draft in Chat 7. |
| Tue 24 AM | Readiness gate (infra half) done early by MAIN: ops:check 29/2/0, CI green. Local `.env.local` anon key is the disabled legacy JWT (local auth 401; prod OK). Kickoff handoff written: `handoffs/MCA-HANDOFF-2-PHASE2-KICKOFF-2026-11-24.md` → **evening session 1.03 not needed**. Remaining gate: NotebookLM Q1–Q10 ingested by EOD. |
| Wed 25 | **No-Go applied**: NotebookLM not done Tue → ingest today, F2 Thu 26, F3 Fri 27, F4+F6 Mon 30. Arhitectul Partener scope (F2, F3, PDFs) still ready for Sat 28 — no impact on his window. |
| Wed 25 PM | NotebookLM Q1–Q10 done (Costin), file `research/2026-11-25-notebooklm-raw.txt`. MAIN spot-check: Q1 verbatim ✅, Q2 → DTAC is now **PAC** (ITEM-6), Q9 order number unverified (ITEM-7). Next: Chat 2 ingest. |
| Wed 25 eve | **Chat 2 ITEM-1 done** (2.02): `research/2026-11-25-notebooklm-catuc-qa.json` → `catuc-ingest.mjs` → `research/2026-11-25-notebooklm-catuc-answers.md` (+ Verification section). All cited CATUC articles exist (0 phantom; 415/524 only in text.md — JSON parser merged them into 414/523). Q1 + Q6 verbatim ✅. **Errata**: Q2 AC validity wrong (law: 3 ani, prelungire valabilitate interzisă, art. 309), Q2 art. 272→**273**, Q9 "24 aug 2026" cut-off not in art. 582. Spec §4 mapping table filled (🟩 except 1 🟨 transitory row + 2 ⚠️ order numbers). |
| Wed 25 eve | **Chat 2 ITEM-6 done**: PAC + one "PAC (fostul DTAC)" line in `building-permit-process.new.md` and `modular-prefab-regulations.new.md`. **For MAIN to route** (outside Chat 2 paths or live/no-`.new.md`): i18n `en/nl/ro.json` (3 each), `PermitTracker.tsx` (2), `consultant/neufertKB.ts` (1), `blog/articles-ro.ts` (8) + `articles.ts` (2) [Chat 2 path but live → F9], live KB `building-permit-process.md` (2), `17-guides/building-permit-romania.md` (3, F6), `17-guides/first-time-builder-checklist.md` (1), `blog-drafts/ro-01` (1), `ro-03` (5, F10), `ro-05` (6); docs: `MCA-DOC-ARCHITECT-EMAIL-TEMPLATE.md` (5), `handoffs/MCA-HANDOFF-7-ARCHITECT-ENGAGEMENT` (6) → Chat 7; `MCA-SPEC-CATUC-PHASE3-PLATFORM.md` (3), `MCA-STRAT-CATUC-SERVICE-CONTENT` (2), `ROADMAP-ALL-CHATS`, `STRAT-DECISIONS`, `STRAT-TOKEN-ECONOMY` (1 each). |
| Wed 25 eve | **Chat 2 ITEM-7 done**: Ord. 1022/2026 (and 975/2026) marked ⚠️ UNVERIFIED / do-not-publish in answers doc, spec §4, chapter draft. FYI: both *are* in `catuc-169-2026-text.md` as Portal Legislativ notes — written **"nr. 1.022"** (dot ⇒ grep "1022" = 0), M.Of. 724/28.08.2026 (on art. 31, 55, 87); Ord. 975 din 25.08.2026, M.Of. 711/26.08.2026 (on art. 262). Strong corroboration; one look on legislatie.just.ro would close it. |
| Wed 25 eve | ⚠️ **For MAIN — drafts are live**: `scripts/build-knowledge.mjs` (prebuild) indexes `.new.md` too → the F2/F3/F4 skeletons are public on modulca.eu (e.g. `/library/building-permit-process` showed "DRAFT SKELETON" + the reviewer's full name). Chat 2 removed the name from all three `.new.md` (push redeploys without it) and parked the ingest chapter stub in `research/2026-11-25-catuc-169-2026-chapter-draft.new.md` instead of `src/knowledge/`. Fix needed (MAIN, `scripts/`): skip `*.new.md` in build-knowledge before F2 content lands Thu 26. Also `catuc-ingest.mjs` hard-codes the reviewer's name in the stub template. |
| Thu 26 | **Chat 2 ITEM-2 done** (2.03): `building-permit-process.new.md` filled — 0 TBD, RO primary + EN (Claude; DeepSeek balance $0.00), every legal line cites CATUC (art. 253–299, 309–313, 367, 575–582), errata applied (AC 3 ani/prelungire interzisă art. 309, art. 273, no 24-aug cut-off), Ord. 975/1022 not named. Skeleton decision table corrected: notification = **rural intravilan only**. `id` → `ro-building-permit` (= live, swap keeps URL). 4 questions for partner architect in file provenance (309(5)/(6)/310(5), metropolitan exclusion in 294(2)(a)(ii), aviz arhitect-șef scope, L.50 transitory). ⚠️ vitest not run: machine out of commit memory (node OOM at startup); build-knowledge OK, draft not indexed. |
| Thu 26 | Local Supabase publishable key fixed (Costin) → ops:check **30 pass / 2 warn / 0 fail** (warn: Stripe TEST by design; tests output unparsed — likely low RAM, same OOM as 2.03). Chat 6 6.01 kickoff done (330449f): brand voice v0 + pillars v0; Costin to reserve @modulca handles. |
| Thu 26 PM | ⚠️ **Prod deploys failed ~4h** (TS2783 duplicate `gridRotation` from a parallel Chat 5 push; fixed by the next commit; latest deploys Ready). Mitigation (approved by Costin, installed): local `.git/hooks/pre-push` runs `tsc --noEmit` when `src/` changes. Also: `/login` removed from sitemap (Search Console noindex warning, 93b242b); `costin.muraru` → comp Constructor. |
| Thu 26 eve | Costin: F2 sense-check OK (no comments yet). Migration 012 verified in SQL Editor (3rd call refused, exceeded=day). Search Console: sitemap submitted (status "Couldn't fetch" right after submit; sitemap serves 200 XML, 240 URLs to Googlebot — recheck Fri), /_next/ unblocked in robots (4328a65), request-indexing on /library + /pricing. |
| Thu 26 | **Chat 4 B1 done**: constructor = full access confirmed (store, canAccess, quotas -1, creditManager bands, consultant architect depth). **Fix**: Stripe webhook now only changes tier for the profile's current `stripe_subscription_id` → stale TEST events can't downgrade comp accounts; `trialing` keeps tier. Comp procedure + `scripts/stripe-comp-account.mjs` (grant/status/revoke) in `MCA-DOC-PRICING-COMP-ACCOUNTS.md`; both Costin accounts normalised. B2 (code review): promo is client-computed, not Stripe → 8 BUG lines (2× **high** security: RLS tier self-grant, server trusts client tier; render ignores beta promo). |
| Thu 26 | **Chat 3 E1+E2 done** (`MCA-DOC-AI-ENGINES-BETA-READINESS-2026-11-26.md`): live test of 11 engines — only **Cloudflare** renders free server-side (fixed: CF schema change); Gemini image free tier = limit 0, HF model deprecated (→ SD3-medium, credits reset Dec 1), Together/fal/replicate/novita/BFL all $0 balance (= €0 guaranteed). Pollinations anon 1 img/45 s/IP → Costin: free `POLLINATIONS_API_KEY`. Quota **5 AI renders/user/day** ≈ CF 10k neurons; needs per-user counter (BUG-E08, Chat 4). `engines-model-check` now lists Anthropic models (free Models API, monthly upgrade report; Sonnet 5.5 = newest ✅) + registry scan (1 leak: `health/route.ts`). 12 BUG-E lines. Spend ≈ $0. |
| Thu 26 | **Chat 2 N1 done** (2.06): consultant Claude path **was broken** (Sonnet 5.5 → 400 "`temperature` is deprecated" → every Architect answer fell back to OpenAI). Now `@anthropic-ai/sdk` (`consultant/anthropic.ts`), model in `consultant/models.ts`, no temperature, effort `low`, `cache_control` on stable tier prompt (RAG/quiz after it), refusal/max_tokens checks, kill switch `CONSULTANT_DISABLE_ANTHROPIC=1`, +2048 max_tokens headroom for thinking (3/5 answers were truncated). Smoke 5 Qs (2 CATUC) all `anthropic`, `cache_read_input_tokens=1196` from call 2. OpenAI/Groq accept temperature 0.7 (no change). ⚠️ RAG doesn't match "CATUC" in questions (no tag) → Q3 answered "no CATUC in library" — follow-up. Spend ≈ $0.20. |
| Thu 26 | **Chat 4 SEC-02 + E08 done** (`MCA-DOC-PRICING-SERVER-TIER.md`): `src/shared/server/serverTier.ts` (`getServerTier(req)` → userId/tier/effectiveTier from verified session + `profiles`, beta promo server-side, guests = hashed IP) + `quota.ts` (`checkAndConsumeQuota` / `refundQuota`, atomic `consume_quota` RPC, migration **012** `usage_quota_counters`). Limits in tier config: beta (=premium) **5 renders/day**, 50/month; consultant 60 msgs/day. 27 new tests, tsc clean. **Costin**: paste `docs/MCA-SQL-012-APPLY.sql`. **MAIN → Chat 3/Chat 2**: wire routes per doc §3/§4 (until then client `tier` still trusted). |
| Thu 26 | **Chat 3 free-engines expansion done** (`MCA-DOC-AI-ENGINES-BETA-READINESS-v2-2026-11-26.md`): new engine **`cloudflare-klein`** (CF FLUX.2 klein 4B, same free 10k neurons) = **first free img2img that keeps the 3D view** (e2e 6.4 s, $0), first in all img2img chains; AI Horde img2img (last resort) + timeout 75 s (E12); kill switches `AI_ENGINES_DISABLED` / `ENGINE_<ID>_DISABLED`; live check of 26 engine paths (`scripts/engines-live-check.mjs`). ⚠️ OpenAI/Stability/Leonardo/WaveSpeed are **funded** → Costin: `AI_ENGINES_DISABLED=openai,stability,leonardo,wavespeed` until `getServerTier` is wired in ai-render (BUG-E15). Chat 4 added `cloudflare-klein` to `ENGINE_LIMITS`; prod verified (`X-AI-Engine: cloudflare-klein`, $0). Free capacity ≈ 80–158 img2img/day. Spend ≈ $0.005. |
| Thu 26 | **Chat 3 SEC-02/E08 wired in `/api/ai-render`** (eb21bba): tier comes only from `getServerTier` (client `tier` ignored, GET+POST), `checkAndConsumeQuota(render)` → 429 `QUOTA_EXCEEDED`, refund on 503, `maxCostUsd` clamped to the tier, `render_logs.user_id` set. Beta promo (free→premium) gets premium **limits** (5/day) but stays on **€0 engine chains** (`BETA_PAID_ENGINES=1` to change). ⚠️ **Chat 5 (features/design)**: `useRenderEngine.ts` must send `Authorization: Bearer <access_token>` (else every user = guest_free, 2/day) and must not fall back to Pollinations on 429. ⚠️ `/api/ai-render/compare` + `/upscale` have no auth (compare can call funded engines) → keep `AI_ENGINES_DISABLED` until gated. |
| Thu 26 | **Chat 3 BUG-X01 fixed** (b691f8b): presentation, PDF and `useSlideData` read `{productId, quantity}` via Chat 5's `getSelectedProducts()` and resolve through `getProduct()` from `@/assets`; the 3 hardcoded `PRODUCT_CATALOG` copies are gone. 53/53 tests. |
| Thu 26 | **Chat 2 SEC-02 wired** (2.06): `/api/consultant` + `/api/knowledge` + `/api/knowledge/search` read tier only via `getServerTier` (body/query `tier` ignored; `guest_free` = free). Consultant consumes 1 `ai_call` per message (`consultant/quotaGuard.ts`: fail-safe → in-memory tier limits, Sentry warning once/instance; refund on response-cache hit and local-KB fallback). Clients send Bearer (`features/consultant/authHeaders.ts`) in `ConsultantChat.tsx` (429 → server message, no local fallback) and `library/page.tsx` (`&tier=` dropped). Fixed: system prompt now keyed by consultant level (constructor/guest got the free prompt before). **CATUC RAG fix**: diacritics stripped + CATUC/L.169/L.50 aliases → permit tags (`consultant/queryExpansion.ts` + test); CATUC question now pulls `ro-building-permit` + `building-permit-romania`. Live: guest sending `tier:"architect"` → `guest_free`/groq ✅; `consume_quota` RPC answered (no fallback log). tsc 0, vitest 48/48. |
| Thu 26 | **Chat 5 5.01 Design+Drawings** (8723dc0, 59d713f, 2d15359): **BUG-X02** land store persisted to `modulca-land` (polygon, gridCells, mapCenter, zoom, layer, phase; `features/land/persistence.ts`) and saved under `projects.data.land` (+ top-level `gridCells`/`gridRotation` kept). **BUG-X03** `features/design/productSelection.ts` `get/setSelectedProducts()` (shape `{productId, quantity}` unchanged), saved as `projects.data.selectedProducts`. **Express interfaces**: `WizardInput.targetModuleCount`/`bedroomsRequested` honoured by `generateDesign`; `applyToProject({ syncLand })`; land `setPolygon(points)`; `features/design/projectSnapshot.ts` `getProjectSnapshot()` / `applyProjectSnapshot()` / `saveActiveProject(userId, name, id?)` replace the 4 duplicate payloads. tsc 0, vitest 52/52 on touched features. Open for Chat 5: `useRenderEngine.ts` Bearer header + no Pollinations fallback on 429 (from Chat 3 SEC-02 row). |
| Thu 26 | **Chat 3 3.04 compare/upscale gated** (BUG-SEC-02 leftovers): `/api/ai-render/compare` + `/upscale` read the tier only via `getServerTier` (compare `?tier=` = engine-group filter only). Compare consumes **1 render unit per engine, all-or-nothing** (429 before any engine if N > remaining; failed engines refunded); non-paying users (guest/free/beta promo) never reach paid engines → `AI_ENGINES_DISABLED` no longer needed for compare. Upscale/remove-bg = 1 unit, refunded on 503. New `consumeRenderUnits`/`refundRenderUnits` in `engines/renderTier.ts`. vitest ai-render 58/58, tsc 0. ⚠️ **For MAIN to route — callers send no Bearer** (each user = guest_free, 2/day): `features/design/components/render/RenderPage.tsx:623,651` (upscale, Chat 5) and `src/app/admin/engines/page.tsx:105` (compare, unowned path) → add `...(await authHeaders())` from `@/shared/lib/authHeaders` and show the 429 `error`. Open: upscale has no paid-tier gate (doc said "Architect only"). |
| Thu 26 eve | **Chat 2 ITEM-3 + ITEM-5 done** (2.04, pulled forward from Fri 27): `modular-prefab-regulations.new.md` filled — 0 TBD, RO + EN, Claude only, 43 CATUC articles cited, script check vs JSON 0 missing; `id` → `ro-modular-prefab-regulations` (= live). **Corrections**: Legea 10/1995 mostly **abrogated** (art. 576(3)(c)), not in force in parallel; Annex 6 puts P/P+1 houses in **CC1** → art. 440(3) no technical checking (may change F2 §3.2/§4.6). 7 F3 questions + 4 F2 questions + order numbers in `research/2026-11-26-catuc-partner-review-list.md` → **Chat 7 packages for Sat 28**. Draft not indexed (build-knowledge OK). Next: `sessions/NEXT-2.md` (2.05 F4+F6, Mon 30). |
| Thu 26 eve | **Chat 2 2.07 Q11–Q25 + OCR + CATUC chapter**: MDLPA Clarificări transcribed (no local OCR engine; read page images in the browser pane) → `docs/references/catuc/catuc-clarificari-ocr.md`; **Ord. 975/2026 + Ord. 1.022/2026 confirmed** (Portal notes + Clarificări). Q11–Q20 ingested + verified (77 art., 0 missing, 12 errata); Q21–Q25 answered by Claude from the law text (`docs/research/2026-11-26-catuc-answers-q11-q25.md`): **metropolitan exclusion only in art. 294(2)(a)(i), not the house** (Cornetu: notification possible on the text), 309(5)/(6) = start window vs execution period. New `catuc-169-2026.new.md` (RO+EN, 0 missing, 0 TBD); F2 §8 transition updated; spec §4 rows fixed; addendum §5 in partner review list for Sat 28. |
| Thu 26 eve | **1.03 MAIN smoke test (prod, Constructor)** → `MCA-DOC-BETA-SMOKE-TEST.md`: pass F-A, F-C, F-H, F-I; partial F-B, F-E, F-F, F-G; **fail F-D** (0/2 renders, server 503 for constructor). 26 BUG-ST rows (ST23–26 from Costin's PDF); top: ST01 renders (Chat 3), ST06 products lost without explicit Save (Chat 5), ST13 consultant denies CATUC exists (Chat 2), ST14–16 portal 401 / checkout trusts body userId / Constructor can buy Premium (Chat 4). X01 + X02 fixes confirmed. |
| Thu 26 night | **Chat 3 3.05 ST01/ST03/ST07** (`MCA-DOC-AI-ENGINES-CLIENT-CONTRACT-2026-11-26.md`): the ST01 503 was **not** a missing chain. render_logs show the free engines were tried and all failed: CF daily 10k neurons used up (429, shared by cloudflare + klein), AI Horde refused 768×576 anonymously (KudosUpfront). Fixed: Horde ≤576² px (live: accepted), engine health recovers after 5 min (creditManager, MAIN-approved), constructor has its own chain, every tier ⊇ free floor (tested), 503 has `code: ENGINES_UNAVAILABLE` + Retry-After. ST03 server img2img POST → klein first for all tiers (tested; shape in doc §2, Chat 5 to send it). ST07 cover + PDF name from the project. **Ops for MAIN/Costin**: `CF_KLEIN_MAX_SIDE=768` + `POLLINATIONS_API_KEY` in Vercel; free capacity is the real beta limit. ST02 for Chat 5: drop the direct Pollinations fallback (doc §3). |
| Thu 26 night | **Chat 3 3.05 ST23–ST26** (Costin's PDF): page footers use react-pdf's real `pageNumber / totalPages` (ST23). Module Details, Floor Plan and Materials paginate instead of slicing, so all 9 modules show (ST24). Renders are curated: ≤ 8, ≤ 2 per module first, duplicates dropped, re-encoded as JPEG q0.72 (ST25; was 29 images, 14.9 MB). Site Plan shows the module footprint when the land has no plot (ST26). Node render test: 9 modules + 29 renders → 12 pages, < 500 KB. ST01 evidence (leonardo + stability in the PDF): the paid img2img chain still has stability 2nd after klein, so funded spend is controlled by `AI_ENGINES_DISABLED`, not by the chain. |
| Thu 26 night | **Chat 2 2.08 ST13 + ST22** — consultant now knows CATUC: cached `catucFacts.ts` block (art. 575/576, notification 294(2)(a)(ii) = P or D+P ≤150 mp rural intravilan, 296, 298(3), 299, PAC/264, 309; CC1/440(3) flagged under review) in every tier prompt; CATUC-tagged articles rank first, old L.50 articles labelled PRE-CATUC in RAG. Golden test 5/5 correct, $0.15 (`docs/research/2026-11-26-consultant-catuc-golden-test.md`). ST22: RO+EN "Actualizare în curs" banner on 4 library + 4 blog posts. `.new.md` not published. |
| Thu 26 night | **Chat 5 5.02 ST27/ST03/ST29/ST02/ST05** (render page): **ST27** renders vanished because adding one never triggered a cloud save and 1–3 MB PNGs overflowed localStorage. Now each render is a ≤1024 px JPEG data URI (~80–200 KB), capped by tier `savedRenders` (unlimited → 40), saved at once via `saveActiveProject`; auto-save also watches `savedRenders`; localStorage quota fallback keeps the design. Data URIs, not Storage URLs: a client bucket needs a migration + RLS (MAIN/Chat 3 follow-up). **ST03** 3D + Text POSTs the canvas (JPEG data URI, `engine: null` → klein first); Image → Image enabled (upload). **ST29** "Randat cu {engine}" + "(alternativă: {failed} indisponibil)" RO/EN/NL under every render, stored as `fallbackFrom`. **ST02** no direct Pollinations; server message as is, 503 waits Retry-After, 429 → Upgrade. **ST05** Bearer on upscale/remove-bg. ST04 caller: count only successful renders. **For Chat 3**: (a) send `X-AI-Fallback-From: a,b` (failed engines) — the client reads it, today it infers; (b) presentation reader: show `render.fallbackFrom` next to `render.engine` in `RendersSlide.tsx` + `PdfGenerator.tsx`, and label `mode === "img2img" && baseSource === "upload"` as "Photo+AI". Not browser-verified (pane could not open localhost). Commits 6d36b94, 92c41c9, 9db1afd, 01ce3b3. |
| Thu 26 night | **Chat 5 5.02 ST33** (MAIN follow-up): img2img POST (3D + Text, Image → Image) now sends the chosen AI ENGINE (`aiEngine !== "auto" ? aiEngine : null`), like the GET path; `auto` still sends `null` (klein first). Fallback inference uses the chosen engine. Server side = Chat 3. **BUG-ST35 logged for 5.03, not fixed**: render page "Design Inspiration" cards (`RenderGallery.tsx`) show flat colour blocks only, no images. |
| Thu 26 night | **Chat 3 3.06 BUG-ST34** (commit 63b44d9): paid-tier img2img no longer falls to paid text2img (Leonardo leak). New order: klein → funded stability/fal/replicate/wavespeed → **ai-horde img2img** → free text2img (cloudflare, pollinations); paid text2img only with `allowPaidText2img: true`. POST `body.engine` tried first (`auto` = none). + fd215cb: ai-horde rejects Horde's "CENSORED" placeholder (3/3 bake-off room renders were censored). Bake-off continues (CF klein runs after 00:00 UTC quota reset). |
| Fri 27 | **Chat 3 3.06 bake-off done** (108f532, [doc](MCA-DOC-AI-ENGINES-3D-BAKEOFF-2026-11.md), [contact sheet](research/render-bakeoff-2026-11/index.html)): **default 3D→render = cloudflare-klein** (free, 4–5 s; on the house axonometric with a view-describing prompt it keeps angle, cut walls, openings, furniture). **Costin's prod failure = the client prompt** ("…modern Bedroom" → generic bedroom on klein and OpenAI), not the engine or the 1024-px input → spec for Chat 5 in doc §4 (+ camera bug B1). Fallbacks: ai-horde ControlNet depth (now default in prod) · Leonardo Depth from prepaid tokens (not wired, Costin's OK). **€10 Stability: no for now.** Spend ≈ $0.03 + 60 Leonardo tokens. |
| Fri 27 | **Chat 4 4.04 ST14–ST17 + ST19** (commits 62c33a2 · bd3c7c8 · d36ba7d · 432fbf1 · 8e505c9 · 714bcf8): checkout takes the user from the Bearer token (body `userId` ignored); **no checkout for the same or a lower tier** (server 409 + `/pricing` shows Current plan / Included in your plan), live subscribers go to the portal; webhook never lowers a comp account; portal sends Bearer and answers "Cont gratuit (comp), fără abonament Stripe" for comp; `/pricing` numbers come from the tier config, €149.90; beta promo on `/register`; BUG-DB-01 fixed in code; `GET /api/stripe/status`. **Costin: Stripe product texts by hand** (list in [NEXT-4](sessions/NEXT-4.md)). Dashboard "Upgrade" for Constructor (UI-01) left for after 5.03. |
| Fri 27 | **Chat 3 3.07 structure-control engines ready, OFF until funded** ([doc §8](MCA-DOC-AI-ENGINES-3D-BAKEOFF-2026-11.md)): `replicate-depth` (flux-depth-dev), `replicate-canny` (flux-canny-dev), `stability-structure` sit right after klein in the paid-tier img2img chain and switch on by themselves when `REPLICATE_API_TOKEN` / `STABILITY_API_KEY` (balance ≥ 5 credits) exist; unfunded = skipped silently. New optional POST `controlImage` + `controlType` (depth/canny) for Chat 5 5.03-A; Horde uses it with `image_is_control`. Tests mocked, €0 spent. €10 ≈ 430 Replicate or ≈ 220 Stability renders. Chat 4: `ENGINE_LIMITS` still caps replicate/stability at $1 per instance. |
| Fri 27 | **Chat 5 5.03 project-save bugs** (0e13f6a · c449aaf · 5a23384 · e0abd95 · 1941f1f · 4e647c3 · 1e8b4af): **ST09** Architect page waits for the auth session (spinner) before FeatureGate; MAIN file `features/auth/store.ts` minimally gains `sessionChecked` (set in a `finally` after `loadSession`). **ST06** product edits are marked pending per project until a cloud save succeeds; the cloud load no longer overwrites them; auto-save also watches products. **ST11** dashboard waits for auth, retries an empty first list once, ignores stale responses; no transient "Sign in to save". **ST12+ST31** one cost function `features/design/projectCost.ts` (getStats → `computeDesignStats`; dashboard card was 9 m²×€1,200); products in the total; per-m² products cover the usable area (unit pcs|m2 from the catalog, stored shape unchanged). **ST08** Finalize lists products, total incl. products, project count = dashboard source. **ST10** `/project/new` template saves + applies its modules/grid; buttons get aria-label/aria-pressed; dashboard L-Shape card id fixed. **ST35** inspiration cards show local product photos (18/36) or a named placeholder (browser-checked). Tests: 169/169 in design/wizard/auth/land/project. Open: PDF/presentation should use `computeProjectCost` (ST31 reader side, not Chat 5 path); other FeatureGates (Configure/Technical/Walkthrough/Products) may flash the upgrade prompt on direct load — same `useAuthReady` fix. |
| Fri 27 | **MAIN 1.04 ST05/ST21/ST20/ST18**: **ST05** admin compare sends Bearer (`authHeaders`). **ST21** `/api/health` → `modules.{auth,db,stripe,engines,knowledge}` (Supabase auth health, 1-row HEAD on `profiles`, Stripe `/v1/balance` + TEST/LIVE + key-pair/webhook check, 20 image engines config-only + kill switch, `.new.md` in index), 2.5 s timeouts, 60 s cache, 503 only if auth/db down; env-check now asks `HUGGINGFACE_API_TOKEN` (engine's real name). **ST20** zustand reads are hydration-safe (server snapshot); real cause = runtime-locale formatting in SSR HTML (`toLocaleString()` = "12,500" on Vercel vs "12.500" in a ro-RO browser; prod pane is en-US so not reproduced). MAIN: next-intl `timeZone: Europe/Bucharest`; new `shared/lib/format.ts` (`formatNumber`/`formatEurInt`, pinned locale). **Route → Chat 5** (replace bare `toLocaleString()` with `formatNumber`): `design/components/configure/ConfigPanel.tsx:299`, `ConfigurePage.tsx:130,203,209`; `products/ProductsPage.tsx:185,221,523,630-632,688-720`; `render/RenderPage.tsx:831-845,1028`; `finalize/FinalizePage.tsx:208,213,219,380` + `FinalizeProducts.tsx:42,46`; `preview/components/Scene3D.tsx:241` + `:323` (`new Date().toLocaleDateString()` in render) + `Inspector.tsx:242`; `wizard/page.tsx:343`; `marketplace/MarketplacePage.tsx:501-726`; `architect/*` (ChangeOrders, FeeTracker, OverviewDashboard:188, PhaseTracker, ProjectNotes:116). **ST18** guide `MCA-DOC-GOOGLE-LOGIN-BRANDING.md` → recommend free Google brand verification (2–3 days), Supabase custom domain (~$10/mo) only if needed. Costin: do the console steps. |
| Fri 27 | **Chat 10 10.01 Business** (cc83be7): revenue research + business plan v0, R1–R12 ranking, top 3 = R1(+R2 packs on budget engines), R3 CATUC packs, R5 affiliate. For Chat 4: monthly cost cap per user = 30% of price. R6 needs CAEN 6831 (H2). Start-Up Nation not eligible. |
| Fri 27 eve | **MAIN 1.05 week close-out**: §9 below, session map, smoke-test §5 (26 ✅ / 5 🟡 / 4 ❌), W49 schedule, budget sheet v0 (known fixed costs €38 after Costin confirmed Supabase is on Free; was €61 with Pro assumed), roadmap v2 §2–§4. |
| Fri 27 eve | **Chat 5 5.04 (5.03-A) automatic Image→Image** (4f44173): render step AI input defaults to **„Randează ce vezi”** (exact 3D frame, Single **and** All Modules) or **„Imaginea ta”** (upload). Camera presets now move the live camera (bake-off B1): Axonometrie (cutaway, no ceiling), Exterior la nivelul ochilor, **Interior la persoana I** inside the selected module (1.6 m, drag = look, WASD = walk); **FOV slider 50→16 mm** (RO+EN). Automatic: view-describing prompt (§4.2), base JPEG ≤1024, **linear depth map of the same camera** → `controlImage`/`controlType: "depth"` (3.07), `auto` = server chain; klein / replicate-depth / stability-structure selectable. Browser-checked on `/project/demo/render` (request body stubbed, no engine call). Tests 440/440. Next: 5.05 PermitTracker audit/spec. |

---

## 7. Lessons applied (from W47 / Phase 1)

- Front-loading works: 6/10 CATUC files were pre-prepped before kickoff, so Phase 2 starts at ~50%.
- Check weekday ↔ date when writing schedules (the Wed/Thu 26 slip went through 4 docs unnoticed).
- One session per deliverable; specs on disk; no pasting context between chats.

## 8. Plan final W48 (scris vineri 27, 15:00)

| Când | Sesiune / sarcină | Grup | Stare |
|---|---|---|---|
| Vin 27 | 4.04 securitate plăți (ST14–17, ST19) | 4 | 🟢 |
| Vin 27 | 5.03 bug-uri proiect (ST08, ST10, ST12, ST31, ST35) | 5 | 🟢 |
| Vin 27 după | 10.01 Business: cercetare + plan de afaceri v0 (reluare) | 10 | ⏳ |
| Vin 27 după | 3.07 motoare cu control de structură (gata, oprite până la credit) | 3 | ⏳ |
| Vin 27 seara | 1.04 închidere W48 (MAIN nou): hartă, plan W49, Radar 9.02, buget, rezumat | 1 | ⏳ |
| Sâm 28 | 5.03-A Image→Image automat (vedere curentă, camere, FOV, adâncime) | 5 | ⏳ |
| Sâm 28 | MAIN: ST18 login Google cu numele ModulCA, ST20 erori hidratare, ST21 health, ST05 pagina admin | 1 | ⏳ |
| Sâm 28 | Pachetul F2+F3 pentru partenerul arhitect (dacă a răspuns) | 7 | ⏳ |
| Dum 29 | 1.05 retrospectivă noiembrie · verificarea link-urilor din bibliotecă (ST28) | 1 · 2 | ⏳ |
| Lun 30 (W49) | 2.05 F4+F6 · 7.02 acord + DPA | 2 · 7 | 📅 |

Costin: verificare pe site după deploy (randare după 3D cu klein, PDF nou, consultant CATUC) · contact sheet bake-off · citește F3 · Search Console → Sitemaps · conturile @modulca · răspunsul partenerului arhitect.

## 9. Închiderea W48 (scris vineri 27 seara, sesiunea 1.05 MAIN)

### 9.1 Ce s-a făcut, pe grupuri
| Grup | Livrat | Commit-uri |
|---|---|---|
| **1 MAIN** | Harta sesiunilor + roadmap v2 + fișiere NEXT · hook pre-push cu `tsc` · sitemap/robots reparate (Search Console) · **1.03** test complet pe prod (35 BUG-ST) · **1.04** ST05 admin, ST21 `/api/health` pe module, ST20 garduri de hidratare, ghid ST18 login Google | 8b86223 · 527dbce · 9bbc764 · 93b242b · 4328a65 · 89f4ac1 · 5aed99c |
| **2 Neufert** | Ingest NotebookLM Q1–Q10 (2.02) · F2 autorizare (2.03) · consultant Claude reparat (2.06) · F3 modular-prefab (2.04) · Q11–Q25 + OCR Clarificări + capitol CATUC nou (2.07) · consultantul știe CATUC, bannere „Actualizare în curs” (2.08) | b3c7c6e · 5533ec3 · 70db407 · a9f5004 · 1cf7a76 · 9eadfa0 · f015f08 |
| **3 Engines** | Raport motoare (3.02) · motor gratuit `cloudflare-klein` + Horde + kill switch (3.03) · compare/upscale protejate (3.04) · ST01/03/07 + PDF ST23–26 (3.05) · bake-off 3D → randare, klein = implicit, ST34 (3.06) · motoare cu control de structură, oprite până la credit (3.07) | 8c57cc6 · f3b2fd8 · eb21bba · 33f0682 · 2aaa637 · 7d785df · 63b44d9 · 108f532 · 0a37698 |
| **4 Billing** | Conturi comp + webhook sigur (4.02) · plan citit pe server + cotă per utilizator, migrația 012 (4.03) · plăți sigure ST14–17, ST19, DB-01, `/api/stripe/status` (4.04) | 34666e4 · 379e148 · 62c33a2 · bd3c7c8 · d36ba7d · 432fbf1 · 8e505c9 · 714bcf8 |
| **5 Design + Drawings** | Teren + produse salvate, interfețe Express (5.01) · pagina de randare val 2: ST27, ST03, ST29, ST02, ST05, ST33 (5.02) · bug-uri de proiect ST06, ST08–12, ST31, ST35 (5.03) · 5.04 img2img automat 🟢 în lucru | 8723dc0 · 2d15359 · 6d36b94 · 92c41c9 · 9db1afd · 01ce3b3 · b757f22 · c449aaf · e0abd95 · 1e8b4af |
| **6 Marketing** | Voce de brand v1, piloni, 5 Shorts DRAFT, 4 scripturi lungi, calendar ian (pauză până la review-ul juridic) | 330449f · f8523df · dbe90dc |
| **8 Express** | Audit wizard + spec Express v1 | 5c11e95 |
| **9 Radar** | Primul sweep + raport săptămânal | e21db2d |
| **10 Business** | Cercetare venituri, plan de afaceri v0, clasament R1–R12, top 3 (R1+R2, R3, R5) | cc83be7 |

Bilanț: **~110 commit-uri**, 35 BUG-ST găsite → **26 reparate în cod**, 5 parțial, 4 deschise (vezi `MCA-DOC-BETA-SMOKE-TEST.md` §5). Faza 2: F2 + F3 + capitolul CATUC gata (nepublicate, așteaptă arhitectul partener).

### 9.2 Ce a alunecat
| Ce | Plan | Acum | De ce |
|---|---|---|---|
| F4 + F6 | Vin 27 | **Lun 30** (2.05) | No-Go pe NotebookLM marți → tot Faza 2 s-a mutat cu o zi |
| Pachetul F2+F3 pentru arhitectul partener | Sâm 28 | Lun 30 (7.02) | Nu s-a stabilit încă apelul; pachetul e gata pe disc |
| 1.05 retrospectivă noiembrie | Dum 29 | Dum 29 → **1.06** | Numărul 1.04 a fost folosit pentru reparațiile MAIN, 1.05 = închiderea asta |
| 5.03-A img2img automat | Sâm 28 | 🟢 rulează deja (5.04) | Pornit mai devreme, vineri |
| Verificarea pe prod a reparațiilor de vineri | Vin 27 | W49 (Costin + test 2) | Deploy-uri multe în aceeași zi; nimic retestat cu contul logat |
| B15 upgrade sharp, 4.04 promo cap-coadă | W49 | W49 (neschimbat) | — |

### 9.3 Ce am învățat
1. **Câte sesiuni în paralel**: miercuri–joi au rulat 3–4 deodată → limita de utilizare atinsă, PC fără memorie (teste OOM), un deploy stricat. **Regula rămâne max 2 deodată, max 3 pe zi**; sesiunile mecanice pe Sonnet.
2. **Checkout comun + hook pre-push**: toate sesiunile lucrează în același folder, deci `tsc` din hook vede și fișierele *necomise* ale altei sesiuni (4.04 și 2.08 au raportat erori care nu erau ale lor). Hook-ul a oprit căderile de 4 h, dar: commit cu căi explicite, iar o eroare `tsc` în fișierul altcuiva = așteaptă, nu „repara”. Două sesiuni nu pornesc dev server în același folder (5.02 nu a putut testa în browser).
3. **`sed` pe rânduri de tabel lipite**: o editare cu `sed` pe hartă a lipit rânduri și a trebuit revert (9f1b927 → 3d7b430 → e720cd4). Tabelele mari se editează cu Edit pe un singur rând, sau se adaugă o secțiune nouă.
4. **Testul complet a meritat**: 35 de bug-uri reale în 1 zi, toate cu responsabil pe cale de fișier; jumătate reparate în <24 h. Se repetă înainte de fiecare lot mare (test 2 în W49).
5. **„Reparat în cod” ≠ „merge pe site”**: aproape nimic din vineri nu e verificat cu contul logat pe prod. Fiecare raport scrie de acum explicit „neverificat pe prod”.
