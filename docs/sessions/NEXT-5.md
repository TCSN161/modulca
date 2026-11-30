# NEXT-5 — proposed next Chat 5 Design + Drawings session

**Session:** `5.09.DesignDrawings_PermitTracker-PT2-PT4_2026XXXX` (date = day MAIN starts it; 5.08 = A0 layout rules, run in parallel)
**Written by:** 5.07 (2026-11-30) · **Model:** Sonnet for PT-2 / route-aware steps; Opus for PT-4

## Prompt

You are Chat 5 Design + Drawings, session `5.09.DesignDrawings_PermitTracker-PT2-PT4`. Talk to Costin in Romanian.

Read first:
- The §9 read-first files in `docs/MCA-DOC-CHAT-WORKFLOW-2026-11-22.md`. Write only in Chat 5 paths.
- `docs/MCA-SPEC-PERMITTRACKER-v1.md` §2, §3, §8 and the 5.07 handover below.
- Code: `src/features/design/permits/` (steps, cityContacts, storage, route) and `components/technical/Permit*.tsx`.

Do, each step its own commit + push:
1. **Route-aware step list**: use `checkPermitRoute()` (already in the tracker) to adapt `PERMIT_STEPS`: notification route → no AC step, show "notification documentation" + "submission, tacit approval after 15 working days (art. 296)", geo + topo stay required (art. 298 (3)); "none" → only the reception step + a note (art. 299 (5)); "unknown"/"ac" → current list. Keep the saved step states (ids stay stable). Tests.
2. **PT-2**: move every remaining hard-coded English string of `PermitTracker.tsx` (header, labels, step labels/descriptions, footer) into next-intl (`permits` namespace, RO/EN/NL). Step descriptions for ISU / mediu / start notice / reception: use Chat 2's CATUC texts **only if delivered** (ask MAIN); otherwise keep today's text and leave a `TODO(Chat 2)` marker, do not invent law.
3. **PT-4** (if time): multi-page drawing set PDF from `technical/drawings/*` (reuse `exportDrawing.ts`), one "Download drawing set" button in the tracker's PAC step.

Finish: tsc + vitest, one §6 row in the current week's schedule doc, next prompt into this file. Do not start other sessions.

## Handover from 5.07 PermitTracker PT-1 + PT-3 (cf32d76, ae705d0)
Done:
- **PT-1** storage per project: `permits/storage.ts` key `modulca-permit-tracker-{id}`; id = `getActiveProject().id`, else the URL id (not `demo`), else `-draft` (the tracker then says "save the project"). The old global key moves once into the first tracker opened, then is deleted. Draft data does **not** follow the project when it is saved later (small gap; fix in PT-5 or on save).
- City contacts moved to `permits/cityContacts.ts`, all `verified: false`; `PermitCityContact.tsx` shows only the office name + a "check the official city-hall site" note while unverified. Chat 2 sets `verified: true` row by row (the details branch is kept).
- **PT-3** `permits/route.ts` `checkPermitRoute(Partial<RouteInputs>)` → `{ route, articles, reasons, notes, missing }` with reason/note **codes** (texts in `permitRoute` namespace, RO/EN/NL). A known disqualifier gives AC even when other answers are missing. `PermitRouteCard.tsx` is the first item of the step list; area defaults to `useDesignStats().totalArea` (modules × 9 m²; P+1 projects do not exist in the configurator yet, so `levels` is asked, not derived). Answers saved with the tracker (`routeInputs`).
- Tests: `permits/storage.test.ts` 6, `permits/route.test.ts` 22, `technical/PermitTracker.test.tsx` 5. Full vitest 674/674.

Not done / open:
- Nothing checked in a browser (no dev server, RAM) and nothing on prod: look at the card on mobile width (the question grid is 2 columns).
- Route rules come from the KB draft (`catuc-169-2026.new.md`, `building-permit-process.new.md`), not yet reviewed by the partner architect. Open legal points: annexes in protected zones under art. 299 (law text does not exclude them; we show "none" + heritage note), rural **extravilan** (we answer AC), metropolitan-zone houses (notification + note, KB §3.1).
- Article strings are in Romanian legal notation in all three languages (`art. 294 alin. (2) lit. a) pct. (ii)`).
- Contacts: Chat 2 to verify or drop (spec §6).

## Context carried over from 5.05 (2266499, 5074ff1, ec96dcb, c307613 + docs)
- **ST20 hydration**: root cause = the design store loads localStorage in a module-load microtask, before React hydrates; render-time `getStats()` / `useXStore.getState()` read the live store, so hydration differs from the server HTML. Rule for all new code: **in render use selectors or `useDesignStats()`, never `getState()` / `getStats()`**. Proof test `design/components/finalize/hydration.test.tsx` (renderToString → hydrateRoot); add pages to it when they show store-derived text. Not verified on prod: watch Sentry MODULCA-WEB-2 for 24–48 h after deploy. `/render` was fixed by the same change (stats + quota) but has no SSR test (Three.js).
- **ST38**: dashboard header/stats wait for `useAuthReady()` (test `app/(app)/dashboard/page.test.tsx`).
- **ST39**: architect store `setProjectName()`; page resolves the name from the active project, else `loadProject()`.
- **B2**: superseded by 5.06 below.
- Still open from 5.04: bake-off B3 (no partition walls in All Modules); inline FeatureGates may flash on a direct load (wrap with `useAuthReady()`).


## Handover from 5.06 Furniture layouts (d85d1be, 468fd6f)
Done: all **24/24 presets re-authored** on the real interior (0.25–2.75 m, walls 0.25 m); default south door swing zone (x 1.05–1.95, 0.9 m deep) free except terrace; beds/desks long side on a wall; aisles ≥ 0.6 m (by hand, not tested). New optional `FurnitureItem.facing` (front direction: model rotated, w/d swapped) and `mountY` (wall-mounted: mirrors, wall TV, screen, whiteboard, tool wall, coat rack, grab bar, water heater). `layouts.modelFrame()` is the one place both renderers use (`FurnitureRenderer.tsx` + `module3d.tsx`: 3 lines each + 1-line placeholder guard; reported to Chat 3). `furniturePlaceholders.ts` = 30 labels drawn as sized primitives until Blender (3.11+/W50): kitchen counters/island, fridge, stove, shelves, tall cabinet, washer/dryer, water heater, wall items, benches, lounger, BBQ. `layouts.overlap.test.ts`: rendered 3D box (after facing/scale), wall bounds, door zone, overlap > 2 cm, mapping guard: 95 tests green; tsc + full vitest (592) green.

Not done / open:
- **Step 5 screenshots**: after-only, top view (default camera only sees outer walls, audit #5), all 8 room types, default presets: `docs/research/blender-3d/5.06-<room>-after-top.png`. Before = the 3.10 images. Checked visually: nothing in walls, mirror/TV/coat rack on the wall, toilet and sofa rotated correctly.
- Only default presets were looked at live; rotated kit models (east/west/north) assume the model's front is +Z; if one faces the wrong way, flip that item's `facing` in `layouts.ts`, nothing else.
- Users with saved `furnitureOverrides` keep their old positions (0–3 m); no migration.
- 2.5 m rooms are tight: bedroom now has a 1.4 m double bed (was 1.8 king), the island preset is an island bar against the west wall, meeting table 0.8 m.
- Aisle ≥ 0.6 m is not machine-checked; a free-path test (door → front of each item) would be the next guard.
- Inset assumes walls ≤ 0.25 m (store max today); thicker walls would need the per-wall thickness as inset.
- Wardrobe / hall wardrobe stay procedural (3.10); the 3.11 bedroom remodel covers them.

---

# A1 — layout-rule warnings in the UI + presets fix list (written by 5.08, 2026-11-30)

**Model:** Opus · Chat 5 paths only · does not replace the PermitTracker prompt (5.09) at the top.

## What 5.08 built (6e00956)

- `src/features/design/rules/types.ts` — `RoomInput` (polygon in cm + openings per side: door / window / open, sill, head, swing), `RuleItem` (cm footprint, base/top, tags, `front`; beds: head = back), `LayoutRule`, `CheckSpec`, `Violation`.
- `rules.ts` — 13 R1 rules as data, order from the A0 hand-over. All `status: "draft"`. NL is our own draft translation. Header lists the coding interpretations (floor obstacle = not flat and base < 100; item rules run wherever the tagged item appears; GEN-13 on a window counts only sill–head as open; KIT-01 work faces = counters, sink, hob, island is an obstacle).
- `geometry.ts` — axis-aligned helpers (sides + inward normal, free depth in front of a face, depth profile).
- `check.ts` — `checkLayout(room, items, rules?)` → `Violation[]`. GEN-05 = 5 cm grid flood fill with a square body (60 pass, 55 block; reports the widest body that gets through).
- `adapt.ts` — preset → checker input; `defaultModuleRoom(type)` = one standalone module as `store.ts` smart defaults build it (south door 90 swinging in; windows N/E/W for bedroom, living, office, kitchen; north window for bathroom; none for storage, hallway; terrace open). Window = 70 % of the 3 m wall → interior 20–230, sill 90, head 210 (module3d.tsx).
- `check.test.ts` — unit cases + GEN-01..03 clean on all 24 + snapshot of every other violation. `layouts.overlap.test.ts` left untouched (still guards the rendered size).

## Violations on the 24 presets (snapshot, nothing loosened or moved)

12 presets clean: bathroom/accessible, bedroom/social, all 3 hallway, living/dining, all 3 storage, all 3 terrace.

**Geometry (9), independent of windows:**

| Preset | Rule | Sev | Finding |
|---|---|---|---|
| kitchen/l-shape | KIT-01 | B | stove front faces the side counter: 0 cm |
| kitchen/l-shape | GEN-05 | B | stove front not reachable (same cause) |
| kitchen/l-shape | KIT-01 | B | sink: 60 cm to the dining table |
| kitchen/island | KIT-01 | B | back counter: 60 cm to the bar stools |
| bathroom/spa | GEN-05 | B | rain-shower entry: widest path 40 cm (45 cm gap to the toilet) |
| bedroom/rest | GEN-04 | W | bed reaches 10 cm into the 90–120 cm door corridor |
| bedroom/rest | BED-05 | W | wardrobe 60 cm free (swing doors assumed; sliding = pass) |
| office/dual | OFF-02 | B | desk 1: 60 cm to the shared shelf |
| bedroom/workspace | OFF-02 | W | desk: 75 cm to the bookshelf |

**Windows (30), GEN-07 + GEN-13** — all from the standalone-module default (three window walls): fridge on a window wall (galley, island, l-shape), shower 210 high and mirror on the bathroom north window (standard, spa), wardrobe within 40 cm of the east window (rest), tall shelves / bookshelf on a window wall (workspace, office single + dual), TV / projector screen / whiteboard on the west window (lounge, media, meeting), office/dual chair 100 high near the east window (W).

## Questions for Costin (ask first, in Romanian)

1. Windows: should presets assume the standalone module (3 windows), or should the checker use the real wall config of the module (most walls are shared or solid in a house)? Recommended: real wall config in the UI, and per-preset "needs a solid wall on side X" metadata so the picker hides presets that cannot fit.
2. Which geometry fixes to make in `layouts.ts` (list above). Each fix must keep `layouts.overlap.test.ts` green and update the snapshot in the same commit.
3. Wardrobes: swing or sliding doors by default? (BED-05 60 vs 80.)
4. Movable seats (stools, chairs) count as obstacles for KIT-01, GEN-05, GEN-07. Keep?

## Prompt

You are Chat 5 Design + Drawings, session `5.NN.Drawings_A1-RuleWarnings_YYYYMMDD`. Talk to Costin in Romanian.

Read first: `src/features/design/rules/*` (A0), the snapshot in `rules/__snapshots__/`, R1 §0, §10, §12 (`docs/research/2026-11-30-R1-layout-rules.md`) and this section.

1. Get Costin's answers to the 4 questions above; apply only the preset fixes he approves (one commit per preset type, snapshot updated with it).
2. Build the room input from the real module: polygon from the module, openings from `wallConfigs` (door / window / none = open / shared = open), so the checker sees the same walls as the 3D.
3. UI (no blocking yet): in the furnishing step, a small panel listing violations for the active module, RO/EN/NL from `rule.text`, severity colour, item highlighted on hover; "draft" badge until the architect reviews. Run the checker on furniture overrides too (user-moved items).
4. Then the next rules from R1 §12 only if time is left.

Gate: `npx tsc --noEmit` 0, design vitest green, check in the browser on one bedroom and one kitchen, screenshots. Do not touch the PermitTracker files.

---

# A2 — rooms of 2+ modules, presets vs. real walls, open decisions (written by 5.10, 2026-11-30)

**Model:** Opus · Chat 5 paths only · does not replace the PermitTracker prompt (5.09) at the top.

## What 5.10 built (A1: c1c53cb, c27a3a2, cc00023, de58dfb, ef89311 + UI commit)

- `rules/adapt.ts`: `moduleRoom(type, wallConfigs)` (door 90 centred swinging in / window 20–230, sill 90, head 210 / shared + none = open / solid), `standaloneWalls()` = the A0 module, only when there is no house; `applyOverride()` = user move (x/z, rotation about the centre, non-quarter turns as bounding box); `moduleCheckInput(mod)`; `presetFitsWalls()` (south may be the door).
- `check.ts` GEN-05: no door → entered from the open sides (one entry, any side is enough).
- `layouts.ts`: `needsSolidWall` on 19 presets, guarded by `rules/needsSolidWall.test.ts` (derived from GEN-07 / GEN-13 with the side as window or open); `FurnitureItem.doorType` (wardrobes default sliding, Costin 30 Nov). Seats stay obstacles.
- `ConfigPanel.tsx`: hides presets that do not fit the walls (active one stays), note RO/EN/NL; none fits → shows all + note.
- `components/visualize/RuleWarningsPanel.tsx` in step 7 Visualize (desktop + mobile left panel): violations of the active module, one row per rule + items, severity colour, "draft" badge, hover highlights the items in 3D (`ModuleScene3D highlightIds`), recalculated on every move (`useDeferredValue`). Texts in `rules/uiText.ts`.
- Geometry fixes: kitchen L (blind Corner Cabinet, stove on the north run, table 80×80), island (back counter 55 cm, 15 cm filler by the fridge), bathroom spa (toilet z 1.80), bedroom workspace (bookshelf z 1.65), office dual (shared shelf 1.10 m). Snapshot: only window findings + 1 warn left.
- Screenshots: `docs/research/rules/5.10-bedroom-rest-hover-ro.jpg`, `5.10-bedroom-rest-wardrobe-moved-ro.jpg`, `5.10-kitchen-lshape-ro.jpg` (local, demo data).

## Open (decide / do next)

1. **bedroom/rest GEN-04 warn** (bed 10 cm into the 90–120 cm door corridor): a 140×200 bed cannot avoid it in 250 cm, any orientation. Options for Costin: keep the warn (recommended: it is W, 10 cm), or a 120×200 variant (none in `furnitureVariants.ts` yet; Chat 3 would model it).
2. **Smart defaults vs presets**: `store.ts computeWallConfigs` puts a window on every exterior wall of bedroom / living / office / kitchen, so in a standalone or corner module **no kitchen preset fits** (all need north + west solid) and most bedroom / office presets are hidden. Options: (a) defaults leave one exterior wall solid (the one opposite the door) for kitchen / bedroom; (b) presets mirrored per wall config; (c) a "make this wall solid" button next to the GEN-07 / GEN-13 warning. Recommended (a) + (c). `store.ts` is not Chat 5-only: agree with MAIN first.
3. **Door not on the south**: presets assume the centred south door (DOOR_ZONE). A module with its door east / west / north shows GEN-03 / GEN-04 warnings in the panel, but the picker does not hide those presets. Next: `presetFitsWalls` also checks the door side, or presets get rotated to the door.
4. **Rooms of 2+ modules (R1 §10)**: adjacent modules with a shared (open) wall are one room; today each module is checked alone with the shared side open (so a fridge cannot back onto it, correct, but a path through the neighbour is not seen). Build the room polygon from the connected modules (same check input, bigger polygon, `modules: n` → `severityMultiModule`).
5. Next rules from R1 §12 (`DEFERRED_RULE_IDS`) only after 2–4.

## Prompt

You are Chat 5 Design + Drawings, session `5.NN.Drawings_A2-Rooms_YYYYMMDD`. Talk to Costin in Romanian.

Read first: `src/features/design/rules/*`, `components/visualize/RuleWarningsPanel.tsx`, R1 §10 (`docs/research/2026-11-30-R1-layout-rules.md`) and this section.

1. Ask Costin points 1 and 2 above (in Romanian, short, with the recommendation). Point 2 touches `store.ts`: if he says (a), tell MAIN before editing.
2. Door side: extend `presetFitsWalls` (or a rotated preset) so a preset whose door zone is not the module's door is hidden or rotated; test + snapshot.
3. Multi-module rooms: build one `RoomInput` from connected modules of the same room (shared walls open), run the panel on the room, items from every module in it; test on 2 modules side by side and in L.
4. UI: if he chose (c), the warning row gets "make this wall solid" (calls `updateWallConfig`), warn only, never automatic.

Gate: `npx tsc --noEmit` 0, design vitest green, browser check on a 2-module room, screenshots in `docs/research/rules/`. Do not touch the PermitTracker files.
