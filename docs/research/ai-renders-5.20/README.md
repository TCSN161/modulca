# 5.20: first real render of a view saved in the 3D viewer (10 Dec 2026)

One image-to-image call to FLUX.2 klein 4B on Cloudflare Workers AI, free daily quota, same request as `src/app/api/ai-render/engines/cloudflareKlein.ts` (1024 × 576, seed 42, 4.5 s).

| Input: photo taken while walking (demo design) | Output |
|---|---|
| ![input](input-living.jpg) | ![render](klein-living.jpg) |

The input is the app's frame for that saved view, taken from a screenshot (800 px wide, upscaled to 1024), so slightly softer than what the app sends.

**Prompt:** Turn this 3D view of the living room of a timber module into a photoreal interior photograph; keep the exact camera, walls, openings and furniture positions. modern design style, natural daylight, photorealistic

**Seen:** camera, walls, window and every piece of furniture are kept; materials and daylight are convincing. The TV stands in front of the open side between the two modules, as in the design (the layout check already warns that a wall TV needs a solid wall), and the engine drew a stand for it.

One image only: no conclusion about other view types.
