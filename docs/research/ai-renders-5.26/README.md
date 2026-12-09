# 5.26 — What our FREE image engines can do (9 Dec 2026)

Question from Costin: before paying for the Gemini "banana" route in January, what do the
engines **already wired into ModulCA** give us for three use cases: (1) photomontage of a module in a
garden, (2) interior render after a layout, (3) finish variations on the same image?

**Spend: €0.** Only free quotas were used: Cloudflare Workers AI (free 10k neurons/day; this test
used ≈ 1.8k), AI Horde (anonymous), Hugging Face Spaces (anonymous ZeroGPU), Pollinations (classic,
keyless). No paid engine was called, and no billing was enabled.

Script (re-runnable): [`scripts/ai-renders-526.mjs`](../../../scripts/ai-renders-526.mjs) —
`node --env-file=.env.local scripts/ai-renders-526.mjs cf-klein <job> [seed]`. Every run is logged in
[`out/results.jsonl`](out/results.jsonl). Contact sheets: [`sheet-1-photomontage.jpg`](sheet-1-photomontage.jpg),
[`sheet-2-interior.jpg`](sheet-2-interior.jpg), [`sheet-3-variations.jpg`](sheet-3-variations.jpg).

## Inputs (no private or client photos)

| File | What it is |
|---|---|
| `inputs/plot.jpg` | **Synthetic** garden plot, generated with FLUX.2 klein (text2img). No real property. A real plot photo from Costin is still needed for a fair test (see the end of this file). |
| `inputs/module-ref.jpg` | Synthetic reference of the module look (3×3 m, flat roof, vertical larch, glazed door), FLUX.2 klein text2img. |
| `inputs/plot-composite.jpg` | `plot.jpg` + a grey massing box drawn at the right scale (stands in for the app's 3D module placed on the photo). |
| `inputs/app-office-top.jpg` | App step 7 Visualize, Office module, top view (public demo project, capture from 5.06). Low-res upscale. |
| `inputs/app-bedroom-cutaway.jpg`, `inputs/app-kitchen-eye.jpg` | App 3D captures of the public demo project (from the 3.06 bake-off). |
| `inputs/var-base-*.jpg` | The best result of use case 1 / 2, re-used as the base for use case 3. |

## Engines tried

| Engine | In the app as | How it was called | Result |
|---|---|---|---|
| **FLUX.2 klein 4B** on Cloudflare Workers AI | `cloudflare-klein` (default img2img) | direct CF API, same call as `cloudflareKlein.ts`, plus **multi-reference** (`input_image_0..1`) | **14/14 OK, 3–7 s each** |
| AI Horde SD1.5 + depth ControlNet / img2img | `ai-horde` (fallback 1) | anonymous API | 2/3 OK, **13–15 min each**, 576 px max (see below) |
| FLUX.2 klein / Qwen-Image-Edit 2509/2511 / FLUX.1 Kontext on HF Spaces | not in the app (reference only) | anonymous Gradio API | 2 images, then **anonymous ZeroGPU quota exhausted** (`error: null`) for every Space |
| Pollinations classic | `pollinations` (text2img only) | keyless | 503 at first, then 1 image (`out/foto-instr--pollinations-t2i.jpg`, 3 s): **ignores the plot**, wrong building (wide pavilion, dark), watermark. Useless for these use cases. |
| Gemini image (free tier) | `gemini` | **not called** | free image quota is `limit 0` (BUG-E01, 3.06 bake-off); a call could bill if the key's project has billing |

## 1. Photomontage (module in a garden)

| File | Method | Verdict |
|---|---|---|
| **`out/foto-2ref--cf-klein.jpg`** ⭐ | plot photo + module reference image, one prompt | Best. Garden kept pixel-for-pixel; module in 3/4 view, right style, believable scale. Shadow is too large/dark. |
| `out/foto-instr--cf-klein.jpg`, `…-s7.jpg` | plot photo + text only | Very good, frontal. Garden kept; flat roof + vertical larch + glazed door as asked. Seed changes the door (single vs double). |
| `out/foto-comp--cf-klein.jpg` | plot with grey massing box → "make it real" | Keeps **exact position and size** of the box, but flattened it to a frontal view (the side face was lost) and drew a fake wide shadow. |
| `out/foto-2mod--cf-klein.jpg` | 2 modules "joined, one roof" | **Fails**: two separate cabins, inconsistent perspective. Multi-module needs the composite route with a correct 3D massing. |

Speed 4.5–6.7 s. Proportions: one module reads as ~3 × 2.5 m against the 1.8 m fence, but this is
the model's guess, not a measurement: there is no metric control without a composite.

## 2. Interior render from the app's view

| File | Verdict |
|---|---|
| **`out/int-office-top--cf-klein-s7.jpg`** ⭐ | Excellent. Square room, wall thickness, window strip and camera kept exactly; L-desk, chair, bookshelf, file cabinet in the right places. 5.6 s. |
| `out/int-office-top--cf-klein.jpg` (seed 42) | Same geometry, but the blurry boxes were re-read as a sofa + coffee table. **Seed matters** → offer 2–4 variants. |
| `out/int-kitchen-eye--cf-klein.jpg` | Geometry identical, but wood grain on every surface and the glass is gone: an untextured clay view gives the model too little. |
| `out/int-bedroom-cut--cf-klein.jpg` | Weak: cut walls rebuilt differently, fake lettering on the panels. Cutaways with many small objects are the hardest input. |

Lesson: input quality drives the result. A sharp, lit capture (top view or eye level) with readable
furniture works; low-res, flat-grey boxes get reinterpreted.

## 3. Finish variations on the SAME image

| File | Verdict |
|---|---|
| **`out/var-ext-dark--cf-klein.jpg`**, **`out/var-ext-anthracite--cf-klein.jpg`**, **`out/var-ext-light--cf-klein.jpg`** ⭐ | Excellent. Building outline, doors, roof, garden, light all identical; only the cladding changes. 3.4–5.9 s each. |
| `out/var-int-wood--cf-klein.jpg` | Good: walls become pine boards, furniture and floor unchanged. |
| `out/var-int-white--cf-klein.jpg` | Nearly no change (the base was already white): fine, it did not invent anything. |

This is the strongest result: "edit only X, keep everything" works reliably on klein.

## AI Horde (free fallback 1)

Anonymous queue today: ~970 requests for 13 workers.

| File | Verdict |
|---|---|
| `out/int-office-top--horde-depth` | ✗ job "faulted/impossible" after 8.6 min. |
| `out/int-bedroom-cut--horde-depth.webp` | 15 min, 576×320. Keeps the cutaway box and the bed better than klein, but it looks like a 2010 CG render, too small to show to a client. |
| `out/foto-comp--horde-img2img.webp` | 13 min, 576×384. **Rewrites the whole garden** (other trees and fence), puts on a hip roof instead of a flat one, and the walls come out grey render, not timber. Unusable for photomontage. |

Horde stays a last-resort fallback only: too slow and too low-res for any of these three use cases.

## Recommendation for the app

1. **Keep `cloudflare-klein` as the engine for all three use cases.** It is free, fast (3–7 s) and
   already in production. Nothing to buy now.
2. **Variations (use case 3) = quick win.** In the Render step, add "Change finish" buttons on a finished
   render (facade: natural / light / charred / anthracite; interior: white / wood). It is one klein
   call with the previous render as `baseImage` and a fixed "change only … keep everything" prompt
   (prompts in the script, `var-*` jobs). ≈ 126 neurons each.
3. **Photomontage (use case 1):** add an upload of the plot photo and send **two references**
   (photo + a module image in the chosen finish). Needs a small change: the route takes one
   `baseImage` today; `cloudflareKlein.ts` must append `input_image_1` (CF accepts up to 4).
   For 2–3 modules: place the 3D massing on the photo first (composite), then harmonise.
4. **Interiors (use case 2):** generate **2–4 seeds** per request and let the user pick; send the
   sharpest capture (top view or eye level, ≥ 1024 px, lit, not a cutaway).
5. **Budget:** 10k neurons/day ≈ 80 renders at 1024 px. With variants (×3) that is ~25 users/day on
   the free tier. Past that, Workers Paid ≈ $0.0014/image (decision for Costin when it happens, not now).

## Where the paid Gemini route would add value (January)

Estimated list prices (Google AI Studio, not re-checked today, verify before buying):
Gemini 2.5 Flash Image ≈ **$0.039/image**; Gemini 3 Pro Image ≈ **$0.13–0.24/image**.

- **Multi-module photomontage** with correct joints, one roof and a true scale (where klein failed).
- **Shadows and light matching** the real photo (klein shadows are too big/dark).
- **Consistency across a series** (same project, several views) and text-free details.
- Not needed for finish variations or single-module renders: klein already does those well for €0.

## Limits of this test

- The plot photo is synthetic, so it is "easy" for the model. Real phone photos (slopes, clutter,
  wide-angle lens) must be tested.
- HF Spaces stopped after 2 anonymous images, so Qwen-Image-Edit / Kontext were not compared this time.
- One seed per job (two for some): results vary with the seed.
