# NEXT-5 — proposed next Chat 5 Design + Drawings session

# From 2.15 (Chat 2, 2026-12-02) — PT-2 texts delivered, route.ts to change

PT-2 is unblocked. Texts: `src/features/design/permits/routeSteps/` (F1, F2, N1, N2, NH = house notification, AC), RO/EN/NL, status draft.

**Card (PT-2):** `ROUTE_STEPS[stepRouteKey(result)]`; `null` = route unknown, keep the current list. Always show `ROUTE_STEPS_DISCLAIMER`. Step ids reuse `PERMIT_STEPS` ids where they match (cu, topo, geo, avize, mediu, isu, dtac, ac, diriginte, osb, receptie, intabulare; new: check, project, build, declaration, pte), so saved state survives. In N1 / N2 / NH the ids `dtac`, `avize`, `ac` mean project, filing, town hall decision: show the titles from the data, not from `PERMIT_STEPS`. This replaces the "TODO(Chat 2)" for ISU / mediu / start notice / reception (the old "28 m" and "10 days" claims are not in CATUC). `steps.ts` was not touched.

**route.ts changes** (reasons: R3 §6d; none made here):

1. **F2 too permissive (do first):** `terrace-pergola` + demountable gives F2 at any area, even with a fixed roof. Art. 299 (2) b) 4 names only demountable outdoor terraces and pergolas; covered terraces are named separately (art. 299 (2) c), 294 (2) a) (i)). Add a "fixed roof?" input; if yes, continue to F1 / N1 / AC.
2. **Cumulative area:** only the new annex is compared with 20 / 50 m². Add "area of existing annexes on the plot" or a note asking to add them up (🟡).
3. `annexUseUnclear`: drop it for `garage` on the notification route (garages are named in art. 294). A plain storage shed is named in art. 299; only the workshop use is unclear.
4. Optional note for an attached bathroom > 25 m² or kitchen extension: art. 294 (2) b) (iv) may allow notification (🟡, partner architect). Keep AC.


# 5.12 — first product "Anexă < 20 m²", lot 1 (written by 5.12, 2026-12-02)

**Read this section first.** It does not replace the prompts below (PT-2 at the top, A1/A2 further down); it updates them.

## Done (80452ec, 023d234, cfcba15 + docs)

1. **Annex room types + presets** (`src/features/design/annex/`): `annexTypes.ts` = catalogue, RO/EN/NL labels, R7 tier, `lowModuleOk`, B0 notes; 5 active room types in `MODULE_TYPES` (`gazebo`, `summer-kitchen`, `sauna`, `workshop`, `garden-office`), stubs `bathroom` / `technical` / `garage` / `gym` = `status: "soon"` (hidden from the palette, shown only in the permit question). `annexLayouts.ts` = 11 presets (gazebo 3, others 2) with B0 sizes, spread into `ROOM_LAYOUTS`. Smart-default walls per type (`ANNEX_DEFAULT_WALLS`, used by `store.ts computeWallConfigs` and `rules/adapt.ts standaloneWalls`): gazebo open, summer kitchen open south, sauna / workshop door south, garden office door south + windows E/W.
   - B0 findings: grill = `FurnitureItem.outside` (drawn 61 cm east of the module, not under the roof; excluded from the room checker and the interior test); sauna = cabin 2.5 × 1.5 × 2.1 m ≈ 7.9 m³ with a partition item (tag `partition`, skipped by GEN-13); garage = stub with the "2 modules" note.
   - New draft rules (`rules.ts`): **ANX-01** grill not inside a roofed module (all types except the open terrace deck; B0 §0 #2), **ANX-02** sauna heater needs ≥ 200 cm room height (Harvia manual, B0 §1.3). All 11 annex presets clean (snapshot).
   - 3.15's real GLBs are picked up when the footprint matches (sauna bench set 180, heater, grill, counters, workshop set seen in 3D). Labels without a matching size stay placeholders (`furniturePlaceholders.ts`).
2. **Low module** (`annex/moduleHeight.ts`): `ModuleConfig.heightVariant?: "standard" | "low"` (missing = standard, old projects unchanged). Low = ≤ 2.5 m total, 1.90 m clear (R7 §5), door 1.80. `components/configure/ModuleHeightPicker.tsx` in the Layouts tab of ConfigPanel, annex types only, always with the RO/EN/NL note (comfort → standard; standard = notification or AC steps). Checker ceiling 190 cm on low; single-module 3D (`WallBuilder` `heights`, `Ceiling height`) draws the lower walls.
3. **PermitTracker route** (`permits/route.ts`): `annexType`, `attached`, `commercialUse`; commercial → AC; **F2** art. 299 (2) b) 4 (demountable terrace / pergola, any setting, not in protected zones); attached → AC as extension (art. 259 (2) b), (3)) except **N2** art. 294 (2) b) (x) (bathroom / technical ≤ 25 m², any setting); metro exclusion on N1 only; notes `attachedAsk`, `annexUseUnclear`, `terracePergolaLimits`, `sanitaryTechnicalNewModule`, `lowModuleHeight`, `terracePergolaMaybeNone`. Card: annex type select (stubs "în curând"), attached, commercial; kind / type / height prefilled from an annex-only design (`designAnnexDefaults`, low = 2.5 m, standard ~3.0 m). Tests: 19 route + 6 card + 4 picker + 12 annex.
- Screenshots (local, demo data, RO): `docs/research/rules/5.12-summer-kitchen-grill-outside-ro.jpg`, `5.12-sauna-low-module-warnings-ro.jpg`, `5.12-sauna-cabin-standard-top-ro.jpg`, `5.12-workshop-low-module-ro.jpg`, `5.12-permit-card-workshop-low-f1-ro.jpg`, `5.12-permit-card-attached-ac-ro.jpg`.
- Gates: tsc 0, `npm run test:run` 853/853, `next build` ok.

## Not done / not verified

- Not checked on prod. Only the single-module 3D (Visualize) draws the low height; "All Modules", walkthrough, render and the drawings (Section / Elevation) still draw 2.70 m.
- The standard module "~3.0 m total" is an estimate (R3 §6 #4, R7 §4–§5): replace with the ArchiCAD total height when it arrives.
- Legal points still ❓ for **Chat 2** (all results say "probabil" + art. 257): R3 §6 #1 (sauna / workshop / office / gym / garage as "and the like"), #4 (2.5 m measured to the ridge — we use total height), #5 + #6 (attached modules; does a new module count for N2), #7 (F2 area / height limits; attached pergola), extravilan rural annexes (we answer AC), heritage in F1. Fire rules for sauna / grill (P118) not checked.
- B0 items not modelled as presets: sauna glass door (a closed door blocks the GEN-05 path; drawn as a 75 cm opening), guard rail, gym, garage.
- Terrace/dining keeps its BBQ inside: ANX-01 skips the open terrace deck. If terraces ever get a roof, move it out like the summer kitchen.
- Annex labels in MODULE_TYPES are English like the other room types (RO/EN/NL live in `annexTypes.ts`); the palette in `features/land` was not touched.

## Next (prompt)

You are Chat 5 Design + Drawings, session `5.13.Drawings_A2-Garage-PT2_YYYYMMDD`. Talk to Costin in Romanian. Read this 5.12 section, then the A2 section below.

1. **A2 multi-module rooms** (A2 section below, points 3–4): one `RoomInput` from connected modules of the same room; needed for the garage.
2. **Garage on 2 modules**: two modules side by side as one room (shared wall open), car 182 × 440 (B0 §1.8), door 250 × 210 on the short side; turn the `garage` stub into an active type with 1–2 presets; GEN-05 to the driver door (60–75 cm). Same pattern for the gym (rower 274 × 122) if time.
3. **PermitTracker PT-2** (prompt at the top): i18n of the rest of `PermitTracker.tsx`, then the route-aware step list (notification / none / AC), now with F2 and N2.
4. Low height in the other 3D views and the Section / Elevation drawings (`heightSpec()` from `annex/moduleHeight.ts`).

Gate: tsc 0, vitest green, browser check (demo), screenshots in `docs/research/rules/`.

---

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
