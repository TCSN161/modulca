# One 3D viewer, four views: implementation plan

**Written:** 4 Dec 2026 · **Status:** plan only, no feature code. Effort and performance numbers are estimates, not measurements.
**Inputs:** current code on `master` (9bb73e2), a quick look at the dev server, [R7 build-ups](2026-11-30-R7-module-build-ups.md).
**Update 10 Dec 2026 (5.20):** built as `src/features/design/components/viewer/` with eight views (stage E1). Where this plan and the code differ (wall sandwich, four heights, doors, frame dimensions, views, paid Structure), the code and `docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md` are right.

## 1. Goal

One viewer over the user's own design, with a bottom switcher:

| # | View | Shows |
|---|---|---|
| 1 | Finished | Exterior: flat roof, facade, windows, doors, terrace |
| 2 | Structure | Schematic timber frame: studs, plates, joists, bracing, OSB |
| 3 | Interior | Furnished cutaway, no roof |
| 4 | Rooms | First person, one chip per room |

All four read `useDesignStore().modules`, so a layout change shows in every view with no extra step. That is the point: the user designs, the viewer follows.

**Look:** light background, soft shadows, few controls (switcher, room chips in view 4, one "reset camera" button). Geometry and textures are our own, procedural or already in `public/models`.

## 2. What exists

| File | Reuse | Gap |
|---|---|---|
| `visualize/CombinedScene3D.tsx` (234 lines) | Whole-house scene: floors, walls, furniture, orbit, module selection. Basis of view 3 | Shadow light has no frustum set, so shadows cover only about ±5 m around the origin. Ignores `heightVariant` |
| `shared/module3d.tsx` | `ModuleFloor`, `ModuleWalls`, `ModuleCeiling`, `StaticFurniturePiece`, GLB loading | `ModuleWalls` uses fixed 2.7 m heights, so a "low" module is drawn standard in the whole-house views |
| `visualize/scene/WallBuilder.tsx` | Already takes per-module `heights` | Second copy of the wall logic in `module3d.tsx`; merge into one |
| `walkthrough/spawn.ts` (tested) | `freeSpot`, `freeSpotWorld`, `lookTargetWorld`: view 4 as is | None |
| `walkthrough/WalkthroughScene.tsx` (614) | `StaticShadows` idea (redraw shadows rarely) | Pointer lock + WASD, no touch walking. Keep it as the separate walkthrough step |
| `render/cameraPresets.ts` | `computeCameraPose`, `gridBounds`, `lookTarget`, focal to FOV | No tween between poses |
| `render/ViewportRig.tsx` | `ViewportRig`, `orbitPropsFor(firstPerson)`: drag to look, works with touch | None |
| `annex/moduleHeight.ts` | `heightSpec`, `wallHeights` | None |
| `i18n/useModuleText.ts` | `roomLabel` for translated chip names | None |

Not reused: `visualize/ModuleScene3D.tsx` stays as the single-room editor (drag furniture). `walkthrough/` post-processing and VR stay out of the viewer.

**Missing everywhere:** roof, exterior cladding, window frames, door leaf, terrace deck, any frame geometry.

## 3. Design

**Place in the app (decided by Costin, 4 Dec):** in step Visualize, the viewer replaces the "All Modules" view. The toggle becomes "Edit room | 3D house". Rotate, layouts and furniture editing stay where they are.

**One `<Canvas>`.** Switching a view toggles groups and moves the camera; it does not remount WebGL (VisualizePage already notes that remounting or `display:none` loses the context).

**One derived model.** A pure function `buildHouseModel(modules)` returns bounds, exterior sides, openings, heights and terrace cells. Frame members come from a second pure function. Both are testable without Three.js.

**Rule for grid and height:** 3 × 3 m cells, walls as the store says (`getEffectiveThickness`), row 0 = north. The viewer changes no stored data and no interior dimension.

New folder, so other design sessions are barely touched:

```
src/features/design/components/viewer/
  HouseViewer.tsx        Canvas, view state, error boundary
  ViewSwitcher.tsx       bottom bar
  RoomChips.tsx          view 4
  houseModel.ts (+test)  derived geometry from modules
  frameModel.ts (+test)  member list from houseModel + build-up constants
  lighting.tsx           background, sun, ground, contact shadows
  layers/Shell.tsx       floors, walls, furniture (shared by 1, 3, 4)
  layers/Roof.tsx
  layers/Facade.tsx      cladding, window frames, door leaves
  layers/Terrace.tsx
  layers/Frame.tsx       instanced timber + OSB
  textures.ts            procedural cladding, deck, OSB (canvas)
```

Files touched outside it: `visualize/VisualizePage.tsx` (mount, toggle; already 457 lines, so move code out rather than add), `shared/module3d.tsx` (optional `heights`), `i18n/messages/{en,ro,nl}.json`.
`CombinedScene3D.tsx` stays unchanged for now because `render/RenderPage.tsx` uses it with camera presets.

## 4. The four views

### 1 Finished
- Walls as now, outer face clad (default: vertical timber boards, procedural texture).
- Flat roof per module, merged visually: slab + parapet/fascia strip on exterior edges. Drawn flat; the 1.5–2 % fall (R7 §5) is not visible at this scale.
- Windows: current opening (70 % of the side, sill 0.9, head 2.1) plus frame, mullion and glass. Doors: add a leaf (today it is a hole).
- Terrace modules (`moduleType === "terrace"`): deck boards, no roof. Gazebo and summer kitchen: roof on posts. Nothing is invented where the user placed no module.
- Raised floor on pads/screws (R7 §4 assumption), about 0.15 m clear.

### 2 Structure (schematic)
Always visible label: "Schematic. Not a structural design." No sizes, quantities or loads shown in v1.

| Element | Drawn from R7 | Our assumption (not in R7) |
|---|---|---|
| Wall frame | 100 mm timber zone in the middle of the wall (§0, §3) | 45 × 100 mm studs at 625 mm (R7 §12 gives it only as an example), bottom and double top plate, corner posts, lintel and sill at openings |
| Floor | joists 160–240 mm, 22 mm deck (§4) | 200 mm joists at 625 mm, rim beams |
| Roof | joists, 22 mm deck, insulation above (§5, warm roof) | 160 mm joists at 625 mm |
| Bracing | not specified | OSB sheathing as the bracing, plus one diagonal strap per solid side |
| OSB | 15 mm on the **inner** face of the frame (§0, §3) | shown on some sides only, semi-transparent, so the studs stay visible |
| Open (shared) sides | not specified | corner posts and one header beam, no studs |

Insulation and outer layers are left out. T1 and T2 differ in R7, but modules carry no tier yet, so v1 draws one representative frame (T3).

### 3 Interior
Current whole-house scene: floors, walls, furniture, no roof, no ceiling. Add: correct low height, shadows fitted to the house, tap a room to open it in view 4. Walls stay full height in v1 (see question 7).

### 4 Rooms
- Chip row above the switcher, one per module, scrolls sideways; names from `roomLabel`.
- Camera: `freeSpotWorld` + `lookTargetWorld`, eye 1.6 m, ceiling on, `orbitPropsFor(true)` to drag and look. Short tween between rooms (off with `prefers-reduced-motion`).
- No walking in v1. Walking stays in the Walkthrough step.
- Low modules: eye 1.6 m under 1.90 m clear is correct but tight; use a wider lens, same eye height.

## 5. Phases and effort

| Phase | Content | Effort (sessions) | Done when |
|---|---|---|---|
| P1 Shell + Interior | folder, one Canvas, switcher, light look, fitted shadows, heights fix + merge wall builders, i18n | 1 | view 3 replaces "All Modules"; low module drawn low; mobile screenshot |
| P2 Rooms | chips, first-person pose, ceiling, tween | 0.5–1 | every module reachable by chip on 375 px |
| P3 Finished | roof, cladding, windows, doors, terrace, raised base | 1–1.5 | all building presets look closed from outside |
| P4 Structure | `frameModel` + instanced layer + label | 1.5 | tests for member placement around openings and shared sides |
| P5 Polish | mobile measurements, tuning, snapshot for presentation/render if wanted | 0.5–1 | targets in §6 measured on a real phone |

Total about 4.5–6 sessions. Each phase ships on its own; the switcher shows only finished views. P1 goes first, the rest can be reordered.

Before P1: pull `master` and check that no open design branch is changing `VisualizePage.tsx` or `module3d.tsx`.

## 6. Performance on mobile

**Targets** (proposed): ≥ 30 fps while dragging on a mid-range Android, < 300 draw calls and < 500 k triangles with 12 modules, usable view within about 3 s on 4G after the page loads. Read with `gl.info`; nothing measured yet.

- `frameloop="demand"` for views 1–3; render on interaction and tween only.
- `dpr={[1, 1.5]}`.
- One shadow-casting sun, frustum fitted to the house bounds, map 1024 on phones and 2048 on desktop, redrawn only when design or view changes. Contact shadows baked once (`frames={1}`).
- No post-processing, no HDRI download, no per-room point lights on phones.
- Frame members as `InstancedMesh` (a few draw calls for several hundred members).
- Walls, cladding and roof: shared geometry and materials; merge per material if the draw-call target is missed.
- Textures from canvas, ≤ 512 px: nothing new to download.
- Furniture is not mounted in view 2; hidden in view 1. Current models: about 4 MB generic + 3.7 MB real-size in total, loaded only as used.
- Fallback if WebGL fails: existing `CanvasErrorBoundary` with translated text.

**Layout on phones:** the switcher must sit above `MobileStepFooter` and the bottom navigation; the floating panel buttons and the keyboard-hint pill of the current view are hidden in the viewer.

## 7. i18n (next-intl, namespace `viewer3d`)

| Key | EN | RO | NL |
|---|---|---|---|
| `view.finished` | Finished | Finisat | Afgewerkt |
| `view.structure` | Structure | Structură | Constructie |
| `view.interior` | Interior | Interior | Interieur |
| `view.rooms` | Rooms | Camere | Kamers |
| `resetCamera` | Reset view | Resetează vederea | Beeld herstellen |
| `structureNote` | Schematic drawing, not a structural design. | Desen schematic, nu proiect de rezistență. | Schematische tekening, geen constructief ontwerp. |
| `dragToLook` | Drag to look around | Trage ca să privești în jur | Sleep om rond te kijken |
| `loadError` | The 3D view could not load. | Vederea 3D nu s-a putut încărca. | De 3D-weergave kon niet laden. |
| `toggle.editRoom` | Edit room | Editează camera | Kamer bewerken |
| `toggle.house` | 3D house | Casa în 3D | Huis in 3D |

Switcher buttons need `aria-pressed`; chips are keyboard reachable. NL wording should be checked by a native speaker.

## 8. Found while reading (not fixed here)

1. `WALL_THICKNESS_SPECS` in `design/store.ts` lists **steel** frames (C-studs, SIP); R7 and Costin's models are **timber**. A user would see a timber frame in 3D and steel elsewhere. Should be aligned before or with P4.
2. Standard height: `moduleHeight.ts` says about 3.0 m total with 2.70 m clear. With R7's floor (about 0.25 m), roof (0.15–0.35 m) and 0.15 m clearance, the total comes to about 3.25–3.45 m. View 1 would show this.
3. Walkthrough on phones: the hint says "use buttons below to walk", but the buttons only start the pointer-lock tour or the auto tour; I found no touch walking.
4. Whole-house 3D draws low modules at standard height (fixed in P1).

## 9. Open questions for Costin

1. **Place:** ~~where?~~ decided 4 Dec: replaces "All Modules" in Visualize. Still open: should visitors of a shared project see it too?
2. **Facade:** which default cladding (vertical timber, plaster, metal)? Should the user pick colour/material (needs a saved field, later phase)?
3. **Frame:** are 45 × 100 mm at 625 mm, 200 mm floor and 160 mm roof joists fine for a schematic? Better numbers in your ArchiCAD models?
4. **Shared sides:** two full module frames side by side (volumetric transport) or one open span with a beam?
5. **Wall thickness:** keep the drawn 25 cm, or move to your 30 cm (changes interiors and the rule checker; separate task)?
6. **Height:** which total is right for the standard module (see §8.2)?
7. **Interior view:** full-height walls, or cut at about 1.2–1.5 m to see furniture better?
8. **Plans:** are all four views free, or is Structure (or another) a paid feature?
