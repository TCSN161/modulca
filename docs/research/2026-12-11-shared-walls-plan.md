# Shared walls between modules: plan (5.33, 2026-12-11)

Source decision: `docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md` §1a (Costin, 11 Dec).
Written by session 5.33 before any code change.

## 1. The rule in numbers

| | 25 cm wall (MVP) | 30 cm wall (later) |
|---|---|---|
| Single module, outside | 3.00 m | 3.00 m (interior 2.40) |
| Axis-to-axis pitch | **2.75 m** | 2.85 m |
| N modules in a row | N × 2.75 + 0.25 | N × 2.85 + 0.30 |
| 2 / 3 modules | 5.75 / 8.50 m | 5.70 / 8.55 m |
| Room interior | 2.50 m | 2.40 m |

- **Shared wall**: one wall, symmetric about the grid axis: panel + finish 7.5 cm, frame 10 cm on the axis, panel + finish 7.5 cm. No cladding.
- **Exterior wall**: unchanged asymmetric 25 cm (10 outside the frame, frame 10, 5 inside).
- **Posts**: one 10 × 10 post per grid node, frames (10 × 5 sides) fixed to it on 2 / 3 / 4 faces.

### The geometric trick: modules overlap by one wall

Each module stays a 3.00 × 3.00 m box in its own coordinates (interior 0.25–2.75, as today), but module (row, col) is placed at
`x = col × 2.75`, `z = row × 2.75`. Two neighbours then overlap by exactly 0.25 m: the strip that is the east wall of one and the west wall of the other is **the same physical wall**. So:

- a single module is placed, drawn and measured exactly as today (origin 0, size 3.00);
- every per-module drawer keeps its local 0..3 coordinates; only the placement changes (`col × 3` → `col × 2.75`);
- for each shared strip exactly **one** of the two modules draws the wall (the "owner"), the other draws nothing there.

Node posts: on an exterior wall the frame (and so the post) sits 0.10–0.20 m from the outer face (unchanged); on a shared wall it sits on the axis (0.075–0.175 m from either module edge). Where an exterior wall line and a shared wall line meet (T on the façade), the post follows the exterior frame line along the façade and the shared axis across it, so frames meet the post face to face. On an L-shaped house, an exterior frame and a shared frame on the same line are 2.5 cm apart (asymmetric vs symmetric build-up); flagged for the engineer.

### Saved projects

Modules are stored as `row` / `col` grid indices, never metres, in the design store, the land store, Supabase `projects.data` and localStorage. The pitch is a geometry rule applied when drawing, so **no data migration is needed**: every saved project loads unchanged and is drawn on the new pitch. Nothing stored is rewritten (non-destructive by construction).

## 2. One source of truth: `src/features/design/sharedWalls.ts` (new)

- Constants `MODULE_OUTER_M` 3.00, `WALL_M` 0.25, `GRID_PITCH_M` 2.75, `ROOM_INTERIOR_M` 2.50; `moduleOrigin(row, col)`, `rowLength(n)`.
- `deriveWalls(modules)` → one record per module side: `role` = `exterior` (no neighbour, or an outdoor neighbour: terrace / open gazebo) · `shared` (closed wall between two modules) · `open` (same room, no wall); for shared sides the resolved wall type, the owner side and whether this side draws it.
- Shared wall type when the two modules disagree (today A2 writes an interior door on **both** modules): door > window > high window > solid > open. The owner is the side with the stronger type; tie → the north / west module. The owner's own door data (position, swing) is used.
- `footprint(modules)` → built area (exact union of the overlapping 3 × 3 boxes), net usable area (2.50² per closed module + the 0.25 m strips of open joints), exterior / shared wall lengths, counts.
- Unit tests: single module (exterior ×4, 9.00 m², 6.25 m²), 2 in a row (5.75 × 3.00 = 17.25 m²), 2 × 2, L, door on both sides → one door, terrace neighbour → exterior.

## 3. Every place that assumes the 3.00 m grid or per-module walls

| Place | Today | Change | Step |
|---|---|---|---|
| `design/store.ts` `ModuleConfig` (row / col) | grid indices | none (pitch applied when drawing) | b |
| `design/layouts.ts` INTERIOR_MIN / MAX 0.25–2.75 | module-local interior | unchanged: still true inside each module | — |
| `design/layoutRotation.ts` | module-local furniture | unchanged (local coordinates) | — |
| `design/houseWalls.ts` (A2 defaults) | writes `door` on both modules of an interior door | unchanged data; the model resolves it to one door | a |
| Viewer `houseModel.ts` `buildHouse` | `x = col × 3`, each side drawn | `x = col × 2.75`; sides from `deriveWalls`; non-owner shared sides have no pieces; shared thickness 0.25 | c |
| Viewer `houseBounds`, `sectionAt`, `sectionCaps` | box `x..x+3` | same box (overlap is correct), section line at the row centre on the pitch | c |
| Viewer `layers/Rooms.tsx` → `visualize/scene/WallBuilder.tsx` | each module's 4 walls | WallBuilder gets the effective walls: non-owner shared sides → `none`, owner → resolved type at 25 cm | c |
| Viewer `layers/Envelope.tsx` | cladding on exterior sides | unchanged (uses `exterior`); base cassettes / pads on the pitch | c |
| Viewer `frameModel.ts` + `layers/Structure.tsx` | 4 corner posts per module | posts per node, frame position per side role (exterior 0.10–0.20, shared on the axis), deduplicated across modules; shared walls framed once | c |
| Viewer `cameras.ts` | `col × 3` | `moduleOrigin` | c |
| Walk-through (`walkModel.ts`) | from `planCaps` per module | automatic (planCaps from the new pieces); `moduleAt` keeps the 3 m box (overlap: first match) | c |
| Old walkthrough page (`walkthrough/WalkthroughScene.tsx`, `spawn.ts`) | own `MODULE_SIZE = 3` collisions | follow-up (legacy page; the viewer walk mode replaces it) | next |
| `design/store.ts` `computeDesignStats` | area `N × 9`, wall upgrades per module side, shared discount per adjacency | built area from `footprint`; door / window upgrades and 30 cm upgrades counted **once per wall**; shared discount only between two closed modules | d |
| `design/projectCost.ts` | uses computeDesignStats | automatic | d |
| `design/specs/moduleSpec.ts` | 3.00 / 0.25 / 2.50 | add `GRID_PITCH_M`, row length rule and a spec row "Pitch between modules" (RO / EN / NL) | d |
| `permit-package/projectData.ts` | built `N × 9`, usable `N × 6.25` | from `footprint` (single module unchanged) | d |
| `permit-package/drawings/*` (plan, sections, façades, axonometry, site plan, supports) | `col × MODULE_EXT_M`, one wall per module side | draw on the pitch with shared walls once, posts at nodes; extents `N × 2.75 + 0.25` | e |
| `permit-package/memoriu*.ts` texts | areas from projectData | automatic once projectData changes | d |
| `design/components/technical/drawings/*` (Technical tab, 3000 mm per module) | old grid | follow-up, same rule as permit drawings | next |
| `design/components/FloorPlan.tsx` (wall editor diagram) | schematic 140 px cells | stays schematic (it edits per-module sides); later: show the shared wall as one line | next |
| Land (`land/utils/grid.ts`, `LandDesigner`, `ModulePalette`) | 3 m map cells, `N × 9` | follow-up (other feature folder): real footprint on the map, area from `footprint` | next |
| `wizard/page.tsx`, `plan-limits/lockedSummary.ts`, presentation | `N × 9` | follow-up: use `footprint` | next |
| Blender `scripts/blender/module_structure.py` | one module | add `build_row(n)` / `build_grid(cells)` with shared posts and one frame per shared wall | f |

## 4. Order of work

1. (a) `sharedWalls.ts` + tests.
2. (b) pitch in the viewer placement (`moduleOrigin`); no data migration (§1).
3. (c) viewer: walls drawn once, shared thickness, posts at nodes in Structure, cameras.
4. (d) cost and areas (design stats, permit projectData, moduleSpec row).
5. (e) P2–P4 drawings for multi-module projects.
6. (f) Blender multi-module function.

If (e)–(f) do not fit in this session, the PR ships (a)–(d) and lists them as next steps.

## 5. Status (end of 5.33)

Done: (a) `sharedWalls.ts` + tests · (b) pitch in the viewer, no migration · (c) viewer plan / 3D / Structure (posts per node, shared wall framed once, floors and roofs cut on the axis) · (d) cost (each wall priced once: an interior door on both modules = one door; 30 cm upgrade once) and built area from the footprint; permit `projectData` areas · (f) Blender `build_grid(cells)` / `build_row(n)` (compiled in Blender, not yet run on a scene).

Decisions taken here (to confirm with Costin):
- `computeDesignStats.usableArea` stays the per-m² product coverage estimate (7 m² per module) so single-module prices do not move; the permit package uses the real net area.
- The €1 500 shared-wall discount stays per adjacency, as before (terraces included), so no existing price goes up.
- Terraces stay on the pitch and keep 2.50 × 2.50 m in the permit usable area, as before.

Next: (e) P2–P4 drawings on the pitch (plan, sections, façades, axonometry, site plan, supports: ~65 uses of `MODULE_EXT_M` / grid size in `permit-package/`) · Technical-tab drawings · the old walkthrough page · land map footprint and the `N × 9` labels (land, wizard, plan limits, presentation) · `FloorPlan.tsx` editor showing a shared wall as one line · 30 cm tier (pitch 2.85).

**Regression rule**: a single module must give the same geometry, the same drawings and the same numbers as before (tests pin 3.00 m, 9 m², 6.25 m², the viewer boxes and the frame member count).

## 6. Status (5.33e, permit drawings)

Done (e): P2–P4 drawings on the 2.75 m pitch (`permit-package/drawings/`): plan A-01 (exterior walls as before and continuous across modules; a shared wall drawn once by its owner, symmetric 7.5 | 10 | 7.5 bands `SHARED_WALL_BANDS`, no cladding; interior door / window from the owner's data, no exterior casing; open joint = dashed axis; 10 × 10 posts at the ends of shared walls; axes at the outer faces and the shared-wall axes; chains 25 | 250 | 25 | 250 | 25 = 575), foundation A-02 (one support line on the shared axis: 15 supports for two modules), section A-03 (shared walls between rows cut once), elevations, roof, axonometry, site plan footprint, electrical plan, `setScale` from n × 2.75 + 0.25. Rule in `drawings/sharedPlan.ts`; helpers `PITCH_M`, `spanM`, `moduleXY`, `footprintM`, `supportLine` in `geometry.ts`. Texts: memoriu dimensions "5,75 × 3,00 m"; materials raft / gutter / perimeter and the sunk dish from the real extent.

Regression: `drawings/singleModuleFingerprint.test.tsx` hashes every sheet, the axonometry and the geometry of 8 single-module packages (P0/P2/P2 sunk/P3/P4 and variants), taken before the change; unchanged.

Still open from (e): elevations of screw piles drawn 1.2 m below ground overlap the caption (pre-existing, single modules too); per-module wall / floor quantities in `materials.ts` still count each module's 4 walls (follow-up with `pricedSides`).

## 7. Status (5.36, follow-ups)

Done:
- **Technical tab**: combined floor plan and foundation plan on the 2.75 m pitch (`technical/drawings/pitchGrid.ts`): extents n × 2.75 + 0.25 (two modules 5750), chain to the shared-wall axes (2875 | 2875), every wall once via `sharedWalls.drawnWallType` (an interior door written on both modules = one door), area from `footprint` (17.25 m²); piles on the outer faces, the shared axes and the module centres. The other Technical sheets draw one module and are unchanged. A single module renders byte-identical to master (checked when it landed); `technicalPitch.test.tsx`.
- **Count-only estimates** (`estimatedBuiltAreaM2(n)`: the most compact block on the pitch): quiz result and quick estimate, `module-estimator`, `space-calculator`; wizard description from the generated modules (`builtAreaM2`); showcase use pages / cards (`rowLength`, 5,75 × 3,00 m · 17,25 m², numbers in the locale) and the home-page sizes (3,00 · 5,75 × 3,00 · 5,75 × 5,75).
- **Plan editors** (`FloorPlan.tsx`, `configure/CombinedFloorPlan.tsx`): a shared wall is one line, drawn by its owner with the resolved type; an open joint once; editing a shared wall starts from the resolved type and writes both modules (A2), so owner-wins holds; a room's side towards a terrace is edited on the room only.
- **30 cm tier**: `gridPitchM(wallM)`, `rowLength(n, wallM)`, `WALL_30_M`, `wallMForTier(tier)`; the Technical → Specifications tier picker shows the pitch of the chosen tier. The tier is not project data yet, so the geometry stays on 25 cm (TODO in `sharedWalls.ts`).

**To confirm with Costin**: §1a says "30 cm: pitch 2.85 m (2 modules = 5.70 m)". With 3.00 m modules overlapping by one 30 cm wall the axis pitch is 3.00 − 0.30 = **2.70 m**, which gives exactly 5.70 m for two (2.85 is 5.70 / 2, and n × 2.85 + 0.30 would make two modules 6.00 m). The code follows the formula (2.70, 5.70, 8.40).

Still open: land map footprint (3 m cells), old walkthrough page, `materials.ts` per-module wall quantities, the per-cell "9.0 m²" label in the schematic editor.
