# NEXT-8 — Chat 8 Express: resume point

**Last session:** `8.04` Express ready-to-switch-on (2026-12-11); before: `8.03` golden briefs + E2E (2026-12-02)
**Spec:** `docs/MCA-SPEC-EXPRESS-MODE-v1.md` (§4 orchestrator, §6 MVP cut)
**Next:** 8.05 (see Next) · go / no-go: `docs/research/2026-12-11-express-go-no-go.md`

## Done in 8.02

| Commit | What |
|---|---|
| `435e125` | `src/features/express/`: `types.ts`, `normalize.ts`, `briefToWizardInput.ts`, `pickProducts.ts`, `countyCentroids.ts` (42), `brief.test.ts` |
| `8ad4219` | `renderPlan.ts` (Chat 5 `buildViewPrompt` + `sanitizePrompt` + `buildImg2ImgBody`, engine auto, no client tier), `orchestrator.ts`, `orchestrator.test.ts` (mocked engines) |
| `450551f` | `clientDeps.ts`, `flag.ts`, `i18n.ts` (RO/EN/NL), `ExpressPage.tsx`, route `src/app/(app)/express/page.tsx` (404 when the flag is off) |
| part 2 (see git log) | **3D scene capture + text fallback**: `ExpressCaptureScene.tsx` = hidden off-screen R3F canvas 1024×576 (dpr 1), mounted only while a run is busy, draws the house from the design store with Chat 5 public pieces (`module3d`, `computeCameraPose`/`gridBounds`/`PRESET_FOCAL_MM`, `captureRgbPng`/`captureDepthPng`, `toJpegDataUrl`/`toPngDataUrl`), registers via `registerSceneCapture()`. No Chat 5 file edited. **No WebGL** (pre-check `hasWebGL()`), context lost, canvas crash (error boundary) or capture timeout (20 s) → capturer `null` → orchestrator sends **text2img** (`buildExpressTextBody`, POST without `baseImage`, prompt describes the picture, not "turn this 3D view"). Render state + `SavedRender.mode` = `img2img` / `text2img`; UI marks text-only renders. `captureView` waits ≤ 15 s while the scene mounts (`markSceneCapturePending()` at run start; chunk preloaded on page mount). Tests 26/26 (2 new: null capture → text2img; throwing capture → text2img) |

## Done in 8.03 (2026-12-02)

| What | Where |
|---|---|
| Golden briefs G1–G3 (spec §7) as JSON + typed loader | `src/features/express/golden/*.json`, `golden/index.ts` |
| Unit: each brief through the pure pipeline (normalize → WizardInput → generateDesign → pickProducts → computeProjectCost): modules ≤ tier + plot cap, bedrooms, room types, style, finish, real catalog products (1 per subcategory, style-matched), cost range, determinism | `src/features/express/golden.test.ts` (17 tests) |
| **Mock render mode** (Chat 3 area, minimal): `E2E_MOCK_RENDERS=1` → GET/POST `/api/ai-render` answer a generated 128×72 PNG (~5 KB) before tier/quota/engines, same headers (`X-AI-Engine: e2e-mock`, cost 0) + `X-AI-Mock: 1`, `X-AI-Mode`. Off by default; ignored when `VERCEL_ENV=production` unless `E2E_MOCK_RENDERS_ALLOW_PROD=1` too | `src/app/api/ai-render/engines/e2eMock.ts`, 2 early returns in `route.ts`, `e2eMock.route.test.ts` (7 tests) |
| Playwright desktop E2E: G1 typed into `/express` (demo mode, flag on) → job done, brief = G1, 12 modules, products, cost in range, 3 renders ok via the mock (0 engine calls), project in `modulca-projects` with the rooms, 3 `express-*` saved renders, presentation opens → "AI Renders · 1 of 3" with the image, no page errors. All 3 renders went **img2img from the hidden 3D scene** in headless Chrome | `tests/e2e/express-golden.spec.ts`, `playwright.express.config.ts` (own `next dev` on :3100, Supabase env blanked → demo, never reuses a server) |
| Mobile smoke config ignores `express-*` specs (1 line) | `playwright.config.ts` |
| `data-testid` on the 3 yes/no selects | `ExpressPage.tsx` |

Run: `npx playwright test -c playwright.express.config.ts` (~20 s). Without the bundled Chromium (`npx playwright install chromium`, v1.65 wants build 1255; this PC has 1217): `PW_CHANNEL=chrome` uses the installed Chrome. No npm script added (package.json is high-collision).

Golden findings (asserted as today, `knownGaps` in the JSON — raise when fixed):
- **G2**: `PRODUCT_CATALOG` has no `traditional-romanian` products (only scandinavian 18, warm-contemporary 18, industrial 8) → 0 products; estimate ~€95k, spec says > €100k.
- **G3**: the MVP has no render count field; free tier = 3/day → no `renders-clamped-tier` warning (it fires for guest).
- `briefToWizardInput` does not pass `finishLevel`: the generator derives it from the budget band, so an explicit finish different from the band is ignored (goldens use matching pairs).
- E2E gotcha: answers typed before React hydration are lost; the test waits for the enabled submit first.

## Done in 8.04 (2026-12-11)

Checked against what changed on master since 8.03 (#38 door data, #50/#51 shared walls on the 2.75 m pitch, 4 heights, #52 Render preview on the viewer, plan limits, quota texts RO/EN/NL). On master before any change: unit 193/193 and the Express E2E green, so nothing was broken outright.

| What | Where |
|---|---|
| **Area → modules on the 2.75 m pitch**: the wanted area is a built area (footprint, shared walls), so `modulesForArea` inverts a compact block (side 2.75·√n + 0.25). 110 m² → 14 modules (12 make ~96 m²); 40 m² → 5. G1 now warns `modules-clamped-tier` on Premium (12), G3 has 5 modules. Plot cap stays at 9 m²/module (safe side for L / U shapes). The progress line shows the built area (`builtAreaM2`). Area hint RO/EN/NL updated | `normalize.ts`, `orchestrator.ts`, `types.ts` (`builtAreaSqm`), `i18n.ts`, goldens G1/G3 |
| **(1) Explicit finish level → WizardInput**: optional `finishLevel` in `WizardInput`, the generator uses it before the budget band (additive, wizard behaviour unchanged) | `wizard/types.ts`, `wizard/generator.ts` (1 line), `briefToWizardInput.ts` |
| **(2) Overwrite guard**: an unsaved draft (draft scope with modules, in memory or localStorage) → inline confirm: Continue and replace / Save the draft first (`/project/new` keeps the draft) / Cancel. Saved projects keep their own local copy, so they are not asked about | `clientDeps.draftHasDesign`, `ExpressPage.tsx` |
| **Plan limits**: before anything runs, `GET /api/plan/projects`; enforced + `canCreate: false` → the approved `plan.limit.createBlocked` message with "Choose active projects" / "See plans", nothing generated, no draft wiped, no render. A save refused by the DB trigger (race) → job error `save: plan-limit` → same message. Demo / signed out / flag off → no check | `clientDeps.canCreateExpressProject`, `ExpressPage.tsx` |
| **Capture scene on the viewer layers**: `ExpressCaptureScene` now draws `Base` + `Rooms` + `Envelope` (timber facade, flat roof, pads, module heights, shared walls) with the Render preview's daylight, like 5.34 `RenderHouseScene`. Overview = cutaway, interior = eye height above the raised floor. **Exterior framing**: Chat 5 direction + eye height, walked in until the bounding box fits (`captureFraming.ts`, unit-tested on 1, line, L, U) | `ExpressCaptureScene.tsx`, `captureFraming.ts(+test)` |
| **E2E**: base images attached to the report + `test-results/express/.../bases/`; 2 new tests: overwrite guard, plan-limit stop (via the dev-only `mca_plan_mock`) | `tests/e2e/express-golden.spec.ts` (3 tests, ~23 s) |
| **(5) CI**: workflow written but **not installed**: this session could not write `.github/` (permission). Copy `docs/sessions/8.04-express-e2e.workflow.yml` → `.github/workflows/express-e2e.yml` (no package.json change; uses the existing `@playwright/test`) | MAIN |

Checks: tsc clean, vitest 154 files / 1669 tests, Express E2E 3/3 (local, `PW_CHANNEL=chrome`). `next build` left to CI (low RAM).

### Real run 2026-12-11 (local dev :3200, flag on, demo mode = Supabase blank → no prod writes, real engines)

- Brief: Cluj, 2 BR, 3 people, 45 m², moderate, Scandinavian, standard, terrace yes; demo user tier free (6 modules max).
- Result: 6 modules · 50 m² · 10 products · €65,508; project `local-…` (localStorage only).
- Renders: **exterior + overview = `cloudflare-klein-img2img`** from the new capture scene (geometry kept: timber cladding, pads, flat roof, L-shape). **Interior refused by the server quota** (demo = guest, 2/day) → "Daily render limit reached" + retry button, as designed. **2 Cloudflare images in total**, no paid engine.
- Presentation opened: "AI Renders · 1 of 2", badge "3D+AI (img2img)", Quick stats area 50.25 m².
- Images: `docs/sessions/8.04-images/real-*.jpg` (screenshots at 800 px).
- Finding: terrace asked but none generated: on the free cap (6) the generator keeps living, kitchen, 2 bedrooms, 2 bathrooms. Not a bug in Express; consider a warning ("terrace dropped at the plan limit").

## Manual test 2026-11-28 (local dev, flag on, Costin signed in, prod Supabase)

- Run 1 (**3 live CF renders**, the full Cloudflare budget for this session): G1 (CJ, 600 m², 4 people, 3 BR, 110 m², moderate, Scandinavian) → project `895c8ee9-…` saved, 12 modules, 10 products, €122,874. Renders: overview + interior **img2img from the scene** (`cloudflare-klein-img2img`, base ~39 KB JPEG + depth PNG); exterior went **text2img** (`cloudflare-flux`) because the lazy 3D chunk was not loaded yet (dev compile). Presentation opened with all 3 renders (slide 7, "Text-to-image" badge on the exterior).
- Fixed after run 1: pending-wait + chunk preload (above).
- Run 2 (**render mocked in-page, 0 CF calls**): project `5505c1a9-…`, all 3 views sent as img2img with base + depth; captures checked visually (eye-level exterior, cutaway overview, living interior).
- Both test projects are in Costin's account (prod Supabase) and can be deleted.

## Not verified

- **Nothing on prod**: `EXPRESS_ENABLED` is off in Vercel (Costin's call); prod build not exercised with the flag on.
- A real browser **without WebGL** was not run; the text fallback is covered by unit tests + the run-1 path (null capture → text2img worked live).
- Exterior capture: the house is small in frame on wide L-shapes (Chat 5 `computeCameraPose("exterior")` distance = span × 1.3 + 4). If renders look weak, ask Chat 5 for a tighter exterior framing, or Express can pass its own pose.
- Text2img exterior came back two-storey although the prompt says single-storey (engine drift).

## Next (8.05+)

1. ~~Explicit finish level~~ (8.04). 2. ~~Overwrite guard~~ (8.04). 5. CI: install the workflow file above (MAIN).
3. Optional: server-side Express run counter (needs a `QuotaKind` from Chat 4).
4. Post-MVP: `/api/express/brief` (Claude, free prompt), 5–10 renders.
6. Catalog: traditional-romanian products (→ asset library owner), then tighten G2.
7. Entry point: nothing links to `/express` yet (URL only). Decide where (landing / dashboard / wizard) when the flag goes on.
8. Exterior from the corner hides the L's inner corner (it reads as a box): consider a second exterior angle when renders go to 5–10.

## Not covered by 8.03 tests

- Production (`EXPRESS_ENABLED` still off in Vercel), real engines (mocked), logged-in Supabase flow (demo/localStorage only), Storage upload of renders, mobile viewport for /express, a browser without WebGL.
