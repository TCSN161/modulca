# NEXT-8 — Chat 8 Express: resume point

**Last session:** `8.02.Express_MVP_20261128` (parts 1 + 2, done)
**Spec:** `docs/MCA-SPEC-EXPRESS-MODE-v1.md` (§4 orchestrator, §6 MVP cut)
**Next:** `8.03` golden briefs + Playwright

## Done in 8.02

| Commit | What |
|---|---|
| `435e125` | `src/features/express/`: `types.ts`, `normalize.ts`, `briefToWizardInput.ts`, `pickProducts.ts`, `countyCentroids.ts` (42), `brief.test.ts` |
| `8ad4219` | `renderPlan.ts` (Chat 5 `buildViewPrompt` + `sanitizePrompt` + `buildImg2ImgBody`, engine auto, no client tier), `orchestrator.ts`, `orchestrator.test.ts` (mocked engines) |
| `450551f` | `clientDeps.ts`, `flag.ts`, `i18n.ts` (RO/EN/NL), `ExpressPage.tsx`, route `src/app/(app)/express/page.tsx` (404 when the flag is off) |
| part 2 (see git log) | **3D scene capture + text fallback**: `ExpressCaptureScene.tsx` = hidden off-screen R3F canvas 1024×576 (dpr 1), mounted only while a run is busy, draws the house from the design store with Chat 5 public pieces (`module3d`, `computeCameraPose`/`gridBounds`/`PRESET_FOCAL_MM`, `captureRgbPng`/`captureDepthPng`, `toJpegDataUrl`/`toPngDataUrl`), registers via `registerSceneCapture()`. No Chat 5 file edited. **No WebGL** (pre-check `hasWebGL()`), context lost, canvas crash (error boundary) or capture timeout (20 s) → capturer `null` → orchestrator sends **text2img** (`buildExpressTextBody`, POST without `baseImage`, prompt describes the picture, not "turn this 3D view"). Render state + `SavedRender.mode` = `img2img` / `text2img`; UI marks text-only renders. `captureView` waits ≤ 15 s while the scene mounts (`markSceneCapturePending()` at run start; chunk preloaded on page mount). Tests 26/26 (2 new: null capture → text2img; throwing capture → text2img) |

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

## Next (8.03+)

1. **8.03** golden briefs JSON (`src/features/express/golden/*.json`, G1–G3 from spec §7) + Playwright desktop config; needs Chat 3 mock engine `E2E_MOCK_RENDERS` so E2E burns no CF quota.
2. Guard: confirm before overwriting an unsaved current design (spec §9 risk 3).
3. Optional: server-side Express run counter (needs a `QuotaKind` from Chat 4).
4. Post-MVP: `/api/express/brief` (Claude, free prompt), 5–10 renders.
