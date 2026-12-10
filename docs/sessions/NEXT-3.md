# NEXT-3 — proposed next Chat 3 Engines session

**Session:** `3.09.Engines_Free-Capacity-GLB-Compression_2026MMDD` (W50; date = day MAIN starts it)
**Written by:** 3.07 (2026-11-27), renumbered by 3.08 (MAIN moved this work to 3.09; 3.08 = PDF ST29–ST32) · **Model:** Opus (code) · Keep it lean.

## ✅ 3.15 done (Wed 2 Dec): annex kit B0 P1 (sauna, summer kitchen, workshop, garden office)

**Session:** `3.15` (started by MAIN). Commits 39d5674 (sauna), 023d234 (kitchen), 4e6b92d (workshop), + office/docs commit.
- Source: `docs/research/blender-3d/3.15/build_annex_kit.py` (reuses 3.11 helpers; `ns["build_set"]("sauna"|"kitchen"|"workshop"|"office")`, `ns["preview"](names, png)`), `compress.sh` (meshopt + webp, textures ≤ 512 px, copies to `public/models/real/` only if the name is new, prints the GLB bbox), `annex-kit-3.15.blend` (new file; 3.11/3.12 blends untouched), sheets `3.15-{sauna,kitchen,workshop,office}.jpg`.
- Generic shapes only (B0 §0 #6). New materials: aspen, pegboard (25 mm hole texture), bronze glass (alpha 0.35), steels, stone top, plastics.
- **25 GLBs, 19.7k tris, 1.19 MB** (≤ 2 MB budget). Real size checked in each GLB (bbox vs registry, ±1 cm, floor at 0) by `furnitureVariants.annex.test.ts`.
  | set | ids (w×d×h m) | tris | KB |
  |---|---|---|---|
  | sauna | bench 50/60 × 120/180 (h 0.45), `sauna-bench-set-180` 1.8×1.1×1.35 (upper 0.95 + lower 0.45 + backrest), `sauna-heater-48` 0.48×0.31×0.54, `sauna-rail-66` 0.66×0.42×0.80, `sauna-backrest-120` 1.2×0.10×0.30, `sauna-door-70` 0.70×0.14×1.90 | 6 976 | 420 |
  | summer kitchen | `kitchen-counter-60/-80` ×0.6×0.9, `kitchen-sink-80` (h 1.16 with tap), `grill-gas-126` 1.26×0.61×1.16, `fridge-55-uc` 0.55×0.58×0.85 | 4 176 | 198 |
  | workshop | `workbench-120/-170` ×0.6×0.84, `shelving-wood-89` 0.89×0.5×1.79, `shelving-steel-85` 0.85×0.55×1.9, `pegboard-120` 1.2×0.05×0.8, `tool-cabinet-70` 0.7×0.45×0.9 | 4 796 | 354 |
  | garden office | `desk-120` 1.2×0.6, `desk-160` 1.6×0.8 (h 0.74), `office-chair-65` 0.66×0.63×1.0, `monitor-27` 0.61×0.2×0.45, `drawer-unit-42` 0.42×0.55×0.57 | 3 748 | 217 |
- **Registry** `furnitureVariants.ts`: types = the 5.12 tags (`sauna-bench`, `sauna-heater`, `sauna-rail`, `sauna-backrest`, `sauna-door`, `kitchen-counter`, `kitchen-sink`, `grill`, `workbench`, `shelving`, `pegboard`, `tool-cabinet`, `desk`, `office-chair`, `monitor`, `drawer-unit`; under-counter fridge = `fridge`). 5.12 labels mapped (Sauna Bench, Sauna Heater, Kitchen Counter, Sink Cabinet, Under-counter Fridge, Gas/BBQ Grill, Workbench, Steel/Wood Shelving, Tool Wall, Tool Cabinet, Office Desk, Office Chair, Drawer Unit, Monitor) + the hyphen tags.
- **Optional `clearance`** on a variant (backward compatible, old entries unchanged): `use` (front zone), `safety` {front, side, back, above, floor}, `underRoof`, `mountY`, `needsSolidWall`, `src`. Filled from B0: grill 0.61 all round + above, `underRoof: false`; heater front 0.03 / side 0.05 / floor 0.10 / above 1.10 + solid wall; counters/sink use 1.0 (KIT-01); workbench 0.9; shelving 0.6 + anchored; pegboard mountY 1.0; tool cabinet 0.85, drawer unit 0.9 (GEN-15); desk 0.8 (OFF-02); door swing 0.7; monitor mountY 0.74. The renderer ignores it; rules/pickers can read it.
- Tests: the two "preset slot" tests (`furnitureVariants.test.ts`, `realModels.test.ts`) now cover house rooms only (annex rooms change under 5.12). Snapshot misfits added: `terrace/dining/bbq` (0.6×0.5), `storage/workshop/bench` (1.8×0.7) + `pegboard` (1.8), `office/single/chair` (0.55). House change: `bedroom/workspace` Desk 1.2×0.6 now renders `desk-120`.
- **5.12 slots that fit no model yet** (they keep the kit/primitive): Sauna Bench 1.90/1.95 long (models are 1.20/1.80; depth 0.30/0.40 too), Office Desk 1.2×0.7, Kitchen Counter 0.35 filler, Prep Table, garden-office Bookshelf 0.8×0.35, summer-kitchen Chair 0.45 / Dining Table 1.2×0.8.
- Not verified: FPS on Costin's phone; the new models seen in the app (no annex preset committed when 3.15 ran; GLB bbox + registry tests only); glass door transparency in three.js (alpha BLEND exported).

### ✅ 3.16 bathroom (Thu 3 Dec): wall-hung WC (+ raised), vanity 60/80/100, accessible basin, mirror, showers 80/90/mirrored/roll-in

`docs/research/blender-3d/3.16/build_bathroom.py` (headless: `blender -b --factory-startup -P build_bathroom.py`), 11 GLBs, 508 KB. Checked in Visualize (standard, spa, accessible; standard turned 90°); not checked in Walkthrough or Render. Still open from the bathroom list: water heater, towel radiator, mirror cabinet.

### ✅ 3.17 P2 (Thu 3 Dec): gazebo / terrace set + private gym set

`docs/research/blender-3d/3.17/build_p2_kit.py` (headless, reuses 3.15: `blender -b --factory-startup -P build_p2_kit.py -- terrace sheet.png p2-kit-3.17.blend`, then `-b p2-kit-3.17.blend ... -- gym ...`; one piece: `-- outdoor-chair-55`), `compress.sh`, `p2-kit-3.17.blend`, sheets `3.17-terrace.jpg`, `3.17-gym.jpg`. Generic shapes; new materials teak (tinted wood), cushion, fibrestone, soil/leaf, resin, vinyl, teal mat.
- **20 GLBs, 13.7k tris, 786 KB** (≤ 1.5 MB). Bbox of every GLB = registry ±1 cm, floor at 0: `furnitureVariants.p2.test.ts`.
  | set | ids (w×d×h m) | tris | KB |
  |---|---|---|---|
  | terrace | `picnic-table-183` 1.83×0.76×0.74, `picnic-set-183` 1.83×1.52×0.74 (benches fixed), `garden-bench-183` 1.83×0.45×0.45, `outdoor-bench-120` 1.2×0.4×0.45, `garden-bench-back-130` 1.3×0.58×0.85, `lounger-180` 0.7×1.8×0.40, `lounger-195` 0.7×1.95×0.35, `planter-50` 0.5×0.5 (box 0.60, h 0.97 with shrub), `planter-80` 0.8×0.3 (box 0.40, h 0.62), `planter-80-sq` 0.8×0.8 (box 0.50, h 0.99), `deck-box-120` 1.2×0.55×0.6, `outdoor-table-120` 1.2×0.8×0.74, `outdoor-chair-55` 0.55×0.6×0.85 | 8 940 | 542 |
  | gym | `gym-rack-135` 1.35×0.86×2.14 (no bar), `gym-bench-130` 0.6×1.3×0.45 (flat), `dumbbell-rack-100` 1.0×0.5×0.8 (12 hex dumbbells), `rower-244` 0.61×2.44×1.08 (front +Z = seat end), `treadmill-199` 0.9×1.99×1.5 (front = deck end), `yoga-mat-61` 0.61×1.83×0.10 (half rolled), `floor-mat-100` 1.0×2.0×0.02 | 4 720 | 244 |
- **Registry**: new `furnitureVariantsP2.ts` (merged into `FURNITURE_VARIANTS` / `LABEL_TO_TYPE` / `LABEL_DEFAULT`; keeps `furnitureVariants.ts` < 500 lines). Types = tags `picnic-table`, `outdoor-bench`, `lounger`, `planter`, `deck-box`, `outdoor-table`, `outdoor-chair`, `gym-rack`, `gym-bench`, `dumbbell-rack`, `rower`, `treadmill`, `floor-mat`. Labels: Picnic Table, Garden/Outdoor Bench, Bench, Sun Lounger, Planter, Large Planter, Deck Box, Outdoor Table/Chair, Power/Squat Rack, Weight/Adjustable Bench, Dumbbell Rack, Rowing Machine, Treadmill, Floor/Gym/Yoga Mat, Mat Zone.
- **New optional `Clearance.inUse` {w, d}**: whole footprint while in use. B0 §0 #4–5: rower 1.22×2.74 and treadmill 1.50×2.59 exceed the 2.5 interior (diagonal or 2 modules); rack 2.20 wide with a barbell; bench 1.8×2.5; picnic set 1.83×3.02 (KIT-11). Rules (Chat 5) can flag `inUse.d > 2.5 || inUse.w > 2.5`.
- **Now real in presets**: house terrace Planter 0.5, Large Planter 0.8, Bench 1.2×0.4, Sun Lounger 0.7×1.8; 5.12 gazebo Picnic Table, Garden Bench ×2, Sun Lounger 0.7×1.95, Outdoor Chair 0.55×0.6 (facing). Misfit snapshot unchanged.
- Still kit: Outdoor Sofa 1.8×0.8, Coffee Table, Side Table, terrace Dining Table 1.2×1.2, BBQ 0.6×0.5. No gym preset exists yet (annex `gym` is "soon"): for 5.x, the 2.5 interior fits rack + bench + dumbbell rack + mat; rower/treadmill need a diagonal or a 2-module gym.
- Not verified: models seen in the app (unit test + GLB bbox only; no dev server run); FPS on Costin's phone; the shrub look at app scale.

### ✅ 3.18 E1 models + licences (Thu 10 Dec): E1 small-space set, living, garden lounge, bathroom left-overs

`docs/research/blender-3d/3.18/build_e1_kit.py` (copy of 3.17, headless: `blender -b --factory-startup -P build_e1_kit.py -- e1 3.18-e1.png e1-kit-3.18.blend`, then `-b e1-kit-3.18.blend ... -- living|lounge|bath ...`), `compress.sh`, `rebake_e1.py` (headless driver for `1.10-rebake_ao.py`; then `node ../1.10-patch_ao.mjs <glb> ao/<id>.png`), `e1-kit-3.18.blend`, sheets `3.18-{e1,living,lounge,bath}.jpg`, app check `3.18-app-visualize-e1.jpg` + `3.18-app-reading-room.png`. Generic shapes; new materials sage upholstery, mattress, mirror, LED.
- **25 GLBs, 20.2k tris, 1.05 MB** after the AO re-bake (≤ 1.5 MB, checked by the test). Bbox = registry ±1 cm, floor at 0: `furnitureVariants.e1.test.ts`.
  | set | ids (w×d×h m) | tris | KB |
  |---|---|---|---|
  | E1 | `storage-bench-100/120/140/160/180` ×0.45×0.45, `bunk-bed-90` 0.94×2.04×1.75 (mattress tops 0.46 / 1.50, guard to 1.75, ladder on +X at the foot), `headboard-shelf-90/-140` ×0.312×0.9, `fold-table-70` 0.7×0.6×0.75 (open, gate leg), `window-seat-200/-250` ×0.614×0.45 (drawers, cushion), `wall-shelf-120/-160` ×0.25×0.3 | 10 008 | 620 |
  | living | `armchair-75` 0.75×0.75×0.8, `side-table-45` Ø0.45×0.5, `sideboard-70` 0.7×0.412×0.85, `sideboard-80` 0.8×0.412×0.8 | 3 252 | 165 |
  | garden lounge | `outdoor-sofa-180` 1.8×0.8×0.7, `outdoor-coffee-80` 0.8×0.5×0.4, `outdoor-coffee-80x60`, `outdoor-side-40` 0.4×0.4×0.5, `outdoor-side-50` 0.5×0.5×0.45 (teak) | 4 800 | 220 |
  | bathroom | `water-heater-50` 0.5×0.45×0.9, `towel-radiator-50` 0.49×0.1×1.2, `mirror-cabinet-60` 0.6×0.15×0.7 | 2 112 | 69 |
- **Registry**: new `furnitureVariantsE1.ts` (same merge as P2). Types `storage-bench`, `bunk-bed`, `headboard-shelf`, `fold-table`, `window-seat`, `wall-shelf`, `armchair`, `side-table`, `sideboard`, `outdoor-sofa`, `coffee-table`, `water-heater`, `towel-radiator`, `mirror-cabinet`; `clearance` from R8 PT-03/04/09/11/12/18 and B0 (`mountY` 1.4 wall shelf, 1.2 water heater / mirror cabinet). Registry test now allows a dimension = 2.5 (window seat).
- **Now real**: every mapped slot of the 5.16 small-space presets (test: 0 misses): Headboard Shelf, Fold-down Table, Bunk Bed, Storage Bench ×4 sizes, Window Seat, Wall Shelf ×2, Armchair, Side Table, Sideboard. Also house living Side Table 0.45 + Sideboard 0.8 (west), annex Sideboard 0.7, 5.12 / 5.19 garden lounge Outdoor Sofa + Coffee Table + Side Table, house terrace Outdoor Sofa + Coffee Table 0.8×0.6 + Side Table 0.4, house bathroom Water Heater. Placeholder entries stay in `furniturePlaceholders.ts` as fallback (the renderer asks `realGlbPath` first).
- **Still placeholder / kit**: Coat Rack (primitive), living Coffee Table 1.0×0.4 (new misfit in the snapshot: label mapped, no 1.0×0.4 size), Easel (5.19), fold-down table folded state, no preset uses Towel Radiator / Mirror Cabinet yet (labels mapped).
- **Licences**: `3.18/LICENCES.md`: all 99 GLBs in `public/models/real/` are our own scripts (no imported mesh or texture). Flagged: the old kit `public/models/*.glb` is probably Kenney CC0 but has no licence file.
- Checked in the app: local dev, `/project/demo/visualize`, 6 modules (bunk, alcove-guest, writer, window-seat, dining-nook, garden-lounge sofa): the 13 new GLBs those presets use load (200; towel radiator, mirror cabinet, water heater, sideboard-70, outdoor-side-* and the other sizes not loaded there), no console errors, orientation OK in the reading room (armchair back to the wall, seat drawers to the room). Not checked: Walkthrough / Render, FPS on the phone, the bunk ladder side seen close up.

### ▶ P3 next (W51): technical room, garage, small commercial (B0 §1.7, §1.8, §1.10, §3)
- **Technical room**: heat pump indoor tower 60×69×188, hot-water cylinder (200/300 L), electrical panel, PV inverter, battery stack, expansion vessel; `needsSolidWall` + service clearance (front 0.6–1.0) per manual.
- **Garage**: generic car 182×440×153 (B0 §0 #1: 2 modules wide, mirrors 200–214), city car, bicycle + wall hook, wall box charger; search CC0 cars/bikes first (B0 §2.2).
- **Small commercial**: sales counter, display shelving, mirror station, bike repair stand 67×71, waiting bench (barber chair: Poly Haven CC0).
- Left-overs: sauna bench 190/195 + depth 40, office desk 120×70, office chair 0.55, workbench 180×70, living coffee table 1.0×0.4, coat rack, easel (outdoor sofa set + water heater / towel radiator / mirror cabinet done in 3.18).
- Same pipeline: copy `3.17/build_p2_kit.py` → `3.18/build_p3_kit.py`, `compress.sh`, register in a new `furnitureVariantsP3.ts` (same merge pattern) + `clearance`/`inUse`, budget ≤ 1.5 MB.

## ✅ 3.12 done (Mon 30 Nov): furniture variants, stage A batch 1

**Session:** `3.12.Engines_Furniture-Variants-A_20261130` (started by MAIN 1.06).
- Source: `docs/research/blender-3d/3.12/build_variants.py` (sibling of 3.11 `build_bedroom.py`, reuses its materials/bake/export; run `ns={}; exec(open(p).read(), ns); ns["build"]("table-4-120")`), `variants-3.12.blend` (saved as a new file, 3.11 blend untouched), `variants-preview.png`.
- **10 new GLBs** in `public/models/real/` (nothing overwritten), real size, same PBR look (oak albedo UV1, baked AO UV2, bevel + weighted normals), meshopt + webp:
  | id | size (w×d×h m) | tris | KB |
  |---|---|---|---|
  | bed-single-80 | 0.80×2.00×0.85 | 1 256 | 111 |
  | bed-single-90 | 0.90×2.00×0.85 | 1 256 | 112 |
  | bed-double-160 | 1.60×2.00×0.95 | 1 556 | 138 |
  | nightstand-40 / -55 | 0.40×0.35×0.45 / 0.55×0.40×0.55 | 456 each | 56 / 57 |
  | table-2-80 / -4-120 / -6-180 | 0.80×0.80 / 1.20×0.75 / 1.80×0.90, h 0.75 | 716 each | 81 / 131 / 161 |
  | chair-back-41 (with backrest) | 0.41×0.41×0.82 | 712 | 65 |
  | stool-bar-35 (no backrest) | 0.35×0.35×0.70 | 648 | 67 |
  Batch = 8 488 tris, 0.98 MB. Living/dining as rendered (table + 6 chairs) = 4 988 tris, 196 KB (one GLB per type, cloned).
- **Registry** `src/features/design/components/shared/furnitureVariants.ts`: `FURNITURE_VARIANTS` (type → variants: id, label RO/EN/NL, w/d/h, glb), `LABEL_TO_TYPE`, `LABEL_DEFAULT`, `variantsForLabel`, `variantById`. Covers all 17 real models. `realModels.ts` now reads it (same label + slot ±5 % rule, nothing else changed). Test `furnitureVariants.test.ts` (GLB on disk, labels, size → variant, snapshot of preset misfits).
- Before/after, same camera (All Modules, top tilt), demo living/dining + kitchen/island + bedroom/workspace: `3.12/3.12-before-kit.png` (`?real3d=0`) → `3.12-after-real.png`. All new GLBs 200 in the app (table-4, chair, stool, bed-single-80 + 3.11 fridge/bookshelf).

### For Chat 5 (preset slots that fit no real variant → still the kit/primitive; Chat 5 decides, 3.12 changed no preset)
- `bedroom/workspace/chair` 0.5×0.5 and `office/dual/chair1-2` 0.5×0.5×1.0: real dining chair is 0.41; an office chair is its own model (stage A batch 2).
- `kitchen/l-shape/table` 0.8 wide × 1.2 deep, facing south: rotate (facing east, 1.2×0.8 → table-4 needs 0.75 deep, or make a 120×80) or use table-2 0.8×0.8.
- `terrace/dining/dining-table` 1.2×1.2: no square 4-seat table; outdoor set is its own piece.
- Picker: `FURNITURE_VARIANTS[type]` gives the choices; a chosen variant should set the slot's w/d to the variant's w/d so the renderer picks it (today size picks the model).

### Stage A remaining (batch 2, W50)
- office chair (0.55, h 1.0), work stool 0.40×0.60, round table 0.80, lounge chair, sofa 2/3-seat, desk 1.2/1.4, sideboard, coffee table; the 3.11 left-overs (Display/Shared Shelf, storage racks, dryer, stove, counters).
- Not verified: FPS on Costin's phone (pane is rAF-throttled); beds 90/160, nightstands 40/55, tables 2/6 not seen in the app (no preset uses those sizes yet; only GLB-on-disk + unit test).

### ▶ Sun 6 Dec: tiny-house bed with drawers + headboard shelving
- One piece, real size, same pipeline (`build_variants.py` → new `tinyhouse_bed()`): bed 140×200 (and 90×200) on a 0.40 m drawer base (2–3 drawers per long side, front handles), headboard as open shelving 0.25 deep × 1.0–1.2 high (2 shelves, a few books / a lamp), total depth ≈ 2.25 m → check it still fits the 2.5 m interior with the door zone free. Budget ≤ 5k tris, ≤ 250 KB. Register as `bed` variants (`bed-storage-140`, `-90`) in `furnitureVariants.ts`; Chat 5 adds the preset slot. Cross-check against the 2.12 tiny-house patterns (`docs/research/2026-11-30-R1-layout-rules.md`).

## ▶ Next up first: 3.11 (Sun 6 Dec or next quota), written by 3.10 on 28 Nov

### ⏸ 3.11 progress (running 28 Nov night; resume here after the 06:00 quota reset)
- Layout step = done by 5.06 (bedroom/rest: bed 2.0×1.4 facing east, nightstand 0.45×0.40×0.50, wardrobe 0.80×0.50×2.20 facing north). Interior from code: 0.25 walls → 2.5 m (CLAUDE.md "2.4/0.3" is stale).
- Source: `docs/research/blender-3d/3.11/build_bedroom.py` (run in Blender via MCP: `exec(open(p).read(), ns); ns["build"]("bed"|"nightstand"|"wardrobe")`) + `bedroom-3.11.blend`. Compress: `npx -y @gltf-transform/cli optimize X.raw.glb X.glb --compress meshopt --texture-compress webp` (`*.raw.glb` not committed).
- [x] bed `bed-double-140.glb`: 1.40×2.00×0.95 m, 1 556 tris, 96 KB (wood albedo 1024 + AO 1024 on UV2, webp).
- [x] nightstand `nightstand-45.glb`: 0.45×0.40×0.50, 456 tris, 53 KB (AO 512). [x] wardrobe `wardrobe-80.glb`: 0.80×0.51×2.20, 456 tris, 63 KB (vertical grain). Set = 2 468 tris, 212 KB.
- [x] code mapping (bf3262d): `shared/realModels.ts`, opt-in `?real3d=1` (localStorage `mca-real3d`; `?real3d=0` off), exact labels "Double Bed" / "Nightstand" / "Wardrobe", uniform scale 1 when footprint ±5 %, no preset tint. GLBs copied to `public/models/real/` (kit untouched). Unit test `realModels.test.ts`.
- [x] acceptance screenshots `3.11-bedroom-before-kit.png` / `3.11-bedroom-after-real.png` (demo bedroom injected in localStorage, top view). FPS 30 in the browser pane for both modes (pane cap). [x] W49 §6 row.
- [x] Costin OKed before/after (28 Nov) → real models are the default; opt-out `?real3d=0`.
- [x] 3.11b (c1feccb): `fridge-60` (0.60×0.625×1.85, 824 tris, 23 KB), `washer-60` (0.60×0.615×0.85, 1 620 tris, 33 KB), `bookshelf-100` (1.0×0.35×1.8, 1 628 tris, 102 KB) + `bookshelf-160` (1.6×0.4×1.8, 2 000 tris, 119 KB), books on 3 shelves. Wood albedo brightened (bedroom set rebuilt: 103/56/66 KB). `realGlbPath(label, w, d)` picks the model whose footprint fits the slot ±5 %, checked before the 5.06 placeholder list (placeholders stay as fallback). Test covers every fridge/washer/bookshelf slot in all presets. Verified: all 7 real GLBs load in `/project/demo/visualize` (4-module demo), `3.11b-all-modules-real.png`. Total 7 models = 10 084 tris, 501 KB.
- [x] Walkthrough lag (MAIN request, 7405f6f): shadow map was redrawn every frame (2048²/4096² over every caster; 3.10 made all GLBs cast). Now `StaticShadows` in `WalkthroughScene.tsx`: `autoUpdate=false`, redraw on mount/module change + 1×/s; `dpr={[1,1.5]}`; `PCFShadowMap`. Draws/frame on the 4-module demo 96 → ~40–55. Real FPS not measurable in the hidden browser pane (rAF throttled to 2–30 on every page) → **Costin: check walking feel on his PC/phone**. Also seen: walkthrough spawns at module centre = inside the bed in bedroom/rest (spawn should avoid furniture).
- Note: c1feccb also committed the `*.raw.glb` intermediates by mistake; removed in the next commit (+ `.gitignore` in `3.11/`), still in history (~7.6 MB).
- [ ] **Left:** FPS on Costin's phone · check the wood tone again in the app (brighter now; if still dark → AO strength / scene exposure) · "Display Shelf", "Shared Shelf", storage racks, dryer, stove, counters still primitives/kit · S/M/L variants + other rooms (W50).

**Session:** `3.11.Engines_Bedroom-Blender-Remodel` · **Model:** Opus · Costin at the PC, Blender 5.3 open, MCP add-on on :9876. 3.10 is done (3286b75, d1fcdc7, 3fa1562).

### What 3.10 found (read `docs/research/blender-3d/3.10-audit-3d.md` + `3.10-blender-link.md`)
- "Blurry" = **unlit flat furniture** (20/20 GLBs `KHR_materials_unlit`), not DPR/AA. Code fix shipped: `shared/glbMaterials.ts` makes them lit + shadows.
- The kit models are **~½ real size** (bedDouble = 0.96×1.13×0.38 m) and stretched per axis in code.
- `cabinetBedDrawer.glb` (27 cm drawer) still stands in for 16 labels (fridge, washer, bookshelf…). Wardrobe already moved to procedural.
- All presets sit 5–23 cm in the walls; a plain clamp makes 20 floor overlaps (2.5 m interior cannot hold bed 1.8 + 2×0.45). Needs a layout redesign, not a clamp.

### Prompt

You are Chat 3 Engines, session `3.11.Engines_Bedroom-Blender-Remodel`. Talk to Costin in Romanian. Rebuild the **bedroom/rest** furniture in Blender through MCP, following Radar §5 (`docs/radar/2026-11-26-blender-connector.md`). Blender only through MCP; source `.blend` + GLBs go to `docs/research/blender-3d/3.11/`, **new names** (`bed-double-160.glb` …); do not overwrite `public/models/*` until Costin OKs the before/after.

Steps (one commit each, explicit paths, push):
1. **Interior first**: confirm interior size from code (`WALL_THICKNESS` 0.25 → 2.5 m; CLAUDE.md says 2.4 m with 0.3 walls — ask Costin which one is true). Redesign bedroom/rest to fit: bed **1.40 or 1.60 × 2.00** (1.80 does not fit with nightstands), 2 nightstands 0.40, wardrobe 0.60 deep on the opposite wall, ≥ 0.60 m walkway, door zone free. Fix `layouts.ts` for bedroom only + extend `layouts.overlap.test.ts` with an "inside walls" check (0.25–2.75 m) for that preset.
2. **Model in Blender** (MCP `execute_blender_code`): bed, nightstand, wardrobe, at real size in metres, transforms applied, origin bottom-centre, −Z forward like the kit. Bevel 3–10 mm (1–2 segments) + Weighted Normal. Shared materials: wood, fabric, linen, metal (Principled, roughness/normal; textures 1024 px bed/wardrobe, 512 px rest).
3. **Bake AO** to UV2 (Cycles OptiX, 64–128 samples) → `aoMap`. Export glTF binary: +Y up, apply modifiers, no unlit. Then `npx -y @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp` (check `useGLTF` decodes meshopt; else keep uncompressed and note it).
4. **Code**: map the new GLBs for bedroom labels; for these real-size models use **uniform scale = 1** (skip the per-axis fit when the model's bbox is within ±5 % of the layout size), still floor-aligned. Keep the old path for the other 17 models.
5. **Accept**: same default camera `/project/demo/visualize` bedroom before/after (3.10 screenshots are the "before"); FPS on Costin's phone (Chrome remote or the `stats` overlay) ≥ 50; numbers in the doc.

**Budget:** ≤ 5k tris per piece, ≤ 30k tris for the bedroom set; ≤ 1.5 MB for the 3 GLBs after compression (≤ 5 MB per module total). 0 live AI renders.

Rules: `tsc` + vitest green; one row in §6 of the week schedule; do not start other sessions. If time is left: replace the `cabinetBedDrawer.glb` stand-ins with procedural boxes (fridge, washer, bookshelf) in `FurnitureRenderer.tsx` + `module3d.tsx`.

Report (first lines): commits, before/after numbers (tris, MB, FPS), what is still on the old kit.

---

## ✅ Done: 3.10 (ran Sat 28 Nov night, pulled forward), written by MAIN 1.05 on 28 Nov

**Session:** `3.10.Engines_3D-Audit-Blender-Link_20261205` · **Model:** Opus · Costin is at the PC with Blender 5.3 open. 3.09 (below) moves after 3.11.

### Prompt

You are Chat 3 Engines, session `3.10.Engines_3D-Audit-Blender-Link_20261205`. Talk to Costin in Romanian. This is the first of two 3D sessions; 3.11 (Sun 6) remodels one module in Blender. Costin's complaint: the 3D is blurry, has little detail and the furniture sits wrong or overlaps.

Ready since 28 Nov (verified):
- Blender 5.3, NVIDIA Studio driver 621.40, Cycles **OptiX** on the RTX 3060 Laptop;
- the official Blender Lab **MCP add-on 1.0.3**, server on `localhost:9876`, Auto Start;
- the Claude Code side: local `.mcp.json` → `blender` server (`%USERPROFILE%\.local\bin\blender-mcp.exe`, uv tool from projects.blender.org/lab/blender_mcp). A read-only test listed Camera/Cube/Light.

Read first:
- `docs/radar/2026-11-26-blender-connector.md` (§3 setup, **§5 the 8 rules for Chat 3**: unlit materials, per-axis stretching at `FurnitureRenderer.tsx:145-148` and `module3d.tsx:366-375`, PBR, bevels, AO, meshopt, collisions, one module before/after);
- `docs/MCA-DOC-AI-ENGINES-3D-BAKEOFF-2026-11.md` §4 (B1 camera, B2 fixed in c307613, B3 partitions);
- the asset registry in `src/assets/` and `public/models/*.glb` (20 models).
Write only Chat 3 paths plus `docs/`.

Do (one commit per step, explicit paths, push):
1. **Audit, no code change.** For each module type (bedroom, bathroom, kitchen, living, …), take a screenshot through the built-in browser at `/project/demo/visualize`. Table: what looks wrong · cause (file:line) · fix (code vs Blender) · size.
   - Check the "blurry" cause first: canvas DPR / `gl.setPixelRatio`, antialias, texture filtering, unlit materials.
2. **Quick code wins, if they are small and safe:** a correct DPR (capped at 2), antialias, and no per-axis stretching where uniform scale + real dimensions are possible. Test them, and take a before/after screenshot from the same camera.
3. **Blender link on a copy:**
   - copy one GLB (`bedDouble.glb`) to `docs/research/blender-3d/` (never edit the original);
   - import it in Blender through MCP;
   - report triangles, materials and dimensions, and whether the unlit extension is present;
   - no export into `public/` in this session.
4. **Plan for 3.11:** the bedroom module rebuilt in Blender per the rules in Radar §5, with the exact steps, the budget (triangles, MB) and the acceptance check (same camera before/after, FPS on a phone). Write it into the "3.11" section of this file.

Rules:
- Blender only through MCP, only on copies.
- 0 live AI renders.
- `tsc` + vitest stay green.
- One row in §6 of the current week's schedule.
- Do not start other sessions.

Report (first lines): commit hashes, top 5 problems with their causes, what was fixed in code, what goes to Blender in 3.11.

---

## Prompt

You are Chat 3 Engines, session `3.09.Engines_Free-Capacity-GLB-Compression`.

Read first:
- The §9 read-first files in `docs/MCA-DOC-CHAT-WORKFLOW-2026-11-22.md`. Write only in Chat 3 paths (§10).
- `docs/MCA-DOC-AI-ENGINES-3D-BAKEOFF-2026-11.md`: §3 chains, §8 structure-control engines (3.07: ready, off until funded).
- W48/W49 live log §6.

Task A: structure-control follow-up. Ask MAIN what Costin decided.
- If Costin funded Replicate or Stability, run ONE live render per funded engine on the house axonometric (`docs/research/render-bakeoff-2026-11/inputs/`), add it to the contact sheet, and confirm the request fields in doc §8.3. Spend < $0.20.
- If Chat 5 5.03-A has shipped the depth pass, run one free Horde render with `controlImage` (`image_is_control`) and compare it with Horde's own estimator.
- If Costin OKs Leonardo Depth as the prepaid fallback, wire it the same way: model id + preprocessor in one constant, a kill switch, place it after the structure engines in `IMG2IMG_FALLBACK`, and add a test that free tiers never reach it. Working code is in `scripts/engines-bakeoff-3d.mjs` → `leonardo()`.
- Check with MAIN whether Chat 4 raised `ENGINE_LIMITS` for replicate/stability: the $1-per-instance cap is about 40 or 20 renders.

Task B: free capacity (carried over).
- CF neuron counter: estimate per render (`kleinNeurons`) so the server skips both CF engines once the day's 10k is used.
- `CF_KLEIN_MAX_SIDE=768` / `POLLINATIONS_API_KEY` set? With a key, test Pollinations `kontext` img2img.
- Vercel AI Gateway (klein, $5 / 30 days free) if `AI_GATEWAY_API_KEY` exists. Spend < $0.30.

Task C: GLB compression with gltf-transform (carried over): inventory, `scripts/engines-glb-compress.mjs`, −60 % target, before/after screenshots. `package.json` needs MAIN's OK.

Finish: `npx vitest run src/app/api/ai-render` + `npx tsc --noEmit`, explicit-path commit, push, one live-log line, next prompt here. Do not start other sessions.

## Context carried over from 3.08 (PDF, 2026-11-27)
- `/api/ai-render` image responses send `X-AI-Fallback-From: a,b` = engine ids tried and failed before `X-AI-Engine` (skipped engines not listed; header absent when the first engine answered). Test: `fallbackHeader.route.test.ts`. Keep it when touching `tryEngines`.
- Presentation strings live in `src/features/presentation/i18n/{en,ro,nl}.ts` (not in `src/i18n/messages`); PDF font = Inter in `public/fonts/pdf/`. Engine labels in captions come from `AI_ENGINES` (renderConstants), so a new engine needs a label there.
- Not verified: PDF download in a logged-in browser and on prod (Costin's next smoke run).

## Context carried over from 3.07
- Paid img2img chain: `klein → replicate-depth → replicate-canny → stability-structure → fal → wavespeed → ai-horde → cloudflare → pollinations`. The paid ones are skipped silently until funded (`engines/structureFunding.ts`). Paid text2img runs only with `allowPaidText2img: true` (BUG-ST34).
- New optional POST fields `controlImage` + `controlType` (depth/canny), ignored without `baseImage` (doc §8.2, for Chat 5).
- `stability-structure` is reached by Constructor only (premium band); `replicate-*` by Premium and up.
- Kill switch for all three: `STRUCTURE_CONTROL_DISABLED=1`.
- Open question for Costin (from 3.04): upscale has no paid-tier gate. Should it stay quota-only?
