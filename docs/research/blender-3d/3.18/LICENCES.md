# 3D model licences — `public/models/real/` (3.18, 10 Dec 2026)

**Result: all 99 GLBs in `public/models/real/` are our own work.** Each one is built from primitives
(boxes, cylinders, bmesh) by a Python script in this repo, with Blender 5.3. No mesh, texture or
material in them comes from outside: the wood, pegboard and teak textures are generated in the
script (numpy), and the AO maps are baked from the model itself. Sizes come from manuals and norms
(B0, R8, Neufert): we read the numbers but did not copy any geometry (B0 §0 #6: we never
redistribute brand CAD files).

Licence: ours (MCA SRL), the same as the repo code. No third-party attribution is needed.
How it was checked: every file name in `public/models/real/` appears in a `PIECES` table of the scripts
below. None of those scripts uses `import_scene`, `images.load` or `append`, so nothing is imported.
No file is unclear.

| Script (source) | GLBs | Count |
|---|---|---|
| `3.11/build_bedroom.py` | bed-double-140, nightstand-45, wardrobe-80, fridge-60, washer-60, bookshelf-100, bookshelf-160 | 7 |
| `3.12/build_variants.py` | bed-single-80, bed-single-90, bed-double-120, bed-double-160, nightstand-40, nightstand-55, table-2-80, table-4-120, table-6-180, chair-back-41, stool-bar-35 | 11 |
| `3.15/build_annex_kit.py` | sauna-bench-50-120, sauna-bench-50-180, sauna-bench-60-120, sauna-bench-60-180, sauna-bench-set-180, sauna-heater-48, sauna-rail-66, sauna-backrest-120, sauna-door-70, kitchen-counter-60, kitchen-counter-80, kitchen-sink-80, grill-gas-126, fridge-55-uc, workbench-120, workbench-170, shelving-wood-89, shelving-steel-85, pegboard-120, tool-cabinet-70, desk-120, desk-160, office-chair-65, monitor-27, drawer-unit-42 | 25 |
| `3.16/build_bathroom.py` | wc-wall-40, wc-wall-raised-40, vanity-60, vanity-80, vanity-100, basin-low-100, mirror-60, shower-80x80, shower-90x90, shower-80x90-left, shower-80x80-left, shower-90x80, shower-90x80-left, shower-120-rollin | 14 |
| `3.17/build_p2_kit.py` | picnic-table-183, picnic-set-183, garden-bench-183, outdoor-bench-120, garden-bench-back-130, lounger-180, lounger-195, planter-50, planter-80, planter-80-sq, deck-box-120, outdoor-table-120, outdoor-chair-55, gym-rack-135, gym-bench-130, dumbbell-rack-100, rower-244, treadmill-199, floor-mat-100, yoga-mat-61 | 20 |
| `3.18/build_e1_kit.py` | storage-bench-100/120/140/160/180, bunk-bed-90, headboard-shelf-90, headboard-shelf-140, fold-table-70, window-seat-200, window-seat-250, wall-shelf-120, wall-shelf-160, armchair-75, side-table-45, sideboard-70, sideboard-80, outdoor-sofa-180, outdoor-coffee-80, outdoor-coffee-80x60, outdoor-side-40, outdoor-side-50, water-heater-50, towel-radiator-50, mirror-cabinet-60 | 25 |
| **Total** | | **102** |

Tools used to process the files (they add no content of their own): Blender 5.3 (GPL; its output is ours),
`@gltf-transform/cli` (MIT; meshopt + WebP), `sharp` (Apache-2.0; AO WebP in `1.10-patch_ao.mjs`).

## To flag: outside `real/`

- `public/models/*.glb` (20 files of the old kit, dated 2018-10-20): they are **probably** Kenney "Furniture Kit"
  (CC0, https://kenney.nl/assets/furniture-kit), but no licence note is stored with them (B0 §2, row L2: 🟡).
  CC0 asks for no attribution, so there is no legal risk if the origin is confirmed. **Open:** confirm the origin
  (compare with the Kenney download) and add `public/models/LICENSES.md`. The app still uses them for every
  label that has no real model.
- `docs/research/blender-3d/bedDouble.copy.glb`: a research copy of the same kit bed. It is not served by the app.

## Rule for new models

A new GLB goes into `public/models/real/` only from a script in `docs/research/blender-3d/<session>/`, and that
session adds a row here. If a CC0 asset is ever used (Poly Haven, Kenney, ambientCG), write its source URL,
licence and download date in that row, and keep the original file name in the script.
