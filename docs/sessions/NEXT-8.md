# NEXT-8 — Chat 8 Express: resume point

**Last session:** `8.03` golden briefs + E2E (2026-12-02, done); before: `8.02.Express_MVP_20261128`
**Spec:** `docs/MCA-SPEC-EXPRESS-MODE-v1.md` (§4 orchestrator, §6 MVP cut)
**Next:** 8.04 (see Next)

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

## Next (8.04+)

1. Explicit finish level → WizardInput (or the design store after generate), so `finishLevel` ≠ budget band works.
2. Guard: confirm before overwriting an unsaved current design (spec §9 risk 3).
3. Optional: server-side Express run counter (needs a `QuotaKind` from Chat 4).
4. Post-MVP: `/api/express/brief` (Claude, free prompt), 5–10 renders.
5. CI: run the Express E2E on GitHub Actions (`npx playwright install chromium` + the config above); not wired yet.
6. Catalog: traditional-romanian products (→ asset library owner), then tighten G2.

## Not covered by 8.03 tests

- Production (`EXPRESS_ENABLED` still off in Vercel), real engines (mocked), logged-in Supabase flow (demo/localStorage only), Storage upload of renders, mobile viewport for /express, a browser without WebGL.
