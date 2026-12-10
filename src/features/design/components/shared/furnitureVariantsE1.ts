/**
 * 3.18 — E1 small-space furniture (5.16 / 5.19 presets, R8 §4.1) + P3 left-overs
 * (garden lounge sofa / coffee / side table, bathroom water heater / towel radiator / mirror cabinet).
 * Real size, generic shapes. Source: docs/research/blender-3d/3.18/build_e1_kit.py; sizes from
 * furniturePlaceholders.ts, smallSpaceLayouts.ts, R8 (docs/research/2026-12-03-R8-tiny-houses.md §3)
 * and B0 (docs/research/2026-12-02-B0-real-furniture-sources.md).
 * Merged into FURNITURE_VARIANTS / LABEL_TO_TYPE / LABEL_DEFAULT by furnitureVariants.ts
 * (same pattern as furnitureVariantsP2.ts). Type-only import: no runtime cycle.
 */
import type { Clearance, FurnitureVariant } from "./furnitureVariants";

export type E1Type =
  | "storage-bench"
  | "bunk-bed"
  | "headboard-shelf"
  | "fold-table"
  | "window-seat"
  | "wall-shelf"
  | "armchair"
  | "side-table"
  | "sideboard"
  | "outdoor-sofa"
  | "coffee-table"
  | "water-heater"
  | "towel-radiator"
  | "mirror-cabinet";

const R = "/models/real/";
const v = (
  id: string,
  type: E1Type,
  ro: string,
  en: string,
  nl: string,
  w: number,
  d: number,
  h: number,
  clearance?: Clearance,
): FurnitureVariant => ({ id, type, label: { ro, en, nl }, w, d, h, glb: `${R}${id}.glb`, ...(clearance ? { clearance } : {}) });

const R8 = "R8 2026-12-03";
const B0 = "B0 2026-12-02";
const BENCH = `${R8} PT-11: seat 0.45, 0.45–0.55 deep; about 1.00 free above to open the lid`;

const bench = (cm: number) =>
  v(`storage-bench-${cm}`, "storage-bench", `Bancă cu ladă ${cm}`, `Storage bench ${cm}`, `Opbergbank ${cm}`, cm / 100, 0.45, 0.45, {
    use: 0.6,
    src: BENCH,
  });

/** type → variants, smallest first */
export const E1_VARIANTS: Record<E1Type, FurnitureVariant[]> = {
  // ---- E1 small-space (R8 §4.1 order)
  "storage-bench": [100, 120, 140, 160, 180].map(bench),
  "bunk-bed": [
    v("bunk-bed-90", "bunk-bed", "Pat supraetajat 2 × 90×200", "Bunk bed 2 × 90×200", "Stapelbed 2 × 90×200", 0.94, 2.04, 1.75, {
      use: 0.6,
      src: `${R8} PT-04: lower mattress top ~0.46, upper ~1.50, guard rail to 1.75 (EN 747 not read); ladder on the +X long side at the foot end; not for the low module`,
    }),
  ],
  "headboard-shelf": [
    v("headboard-shelf-90", "headboard-shelf", "Raft la capul patului 90", "Headboard shelf 90", "Hoofdbordkast 90", 0.9, 0.312, 0.9, {
      src: `${R8} PT-03: 0.20–0.40 deep, 0.90–1.20 high, replaces the nightstand`,
    }),
    v("headboard-shelf-140", "headboard-shelf", "Raft la capul patului 140", "Headboard shelf 140", "Hoofdbordkast 140", 1.4, 0.312, 0.9, {
      src: `${R8} PT-03: for a 140 bed`,
    }),
  ],
  "fold-table": [
    v("fold-table-70", "fold-table", "Masă rabatabilă de perete (deschisă)", "Fold-down wall table (open)", "Klaptafel aan de wand (open)", 0.7, 0.6, 0.75, {
      use: 0.6,
      needsSolidWall: true,
      src: `${R8} PT-09: 0.74 × 0.60 open, top ~0.74, ~0.15 folded; open state modelled, path ≥ 0.60 in front`,
    }),
  ],
  "window-seat": [
    v("window-seat-200", "window-seat", "Banchetă la fereastră 200", "Window seat 200", "Vensterbank 200", 2.0, 0.614, 0.45, {
      src: `${R8} PT-12: 0.50–0.60 deep, ≤ 0.45 high, stays under the sill (GEN-07), drawers 0.40 pull-out`,
    }),
    v("window-seat-250", "window-seat", "Banchetă la fereastră 250", "Window seat 250", "Vensterbank 250", 2.5, 0.614, 0.45, {
      src: `${R8} PT-12: 0.50–0.60 deep, ≤ 0.45 high, stays under the sill (GEN-07), drawers 0.40 pull-out`,
    }),
  ],
  "wall-shelf": [
    v("wall-shelf-120", "wall-shelf", "Raft de perete 120", "Wall shelf 120", "Wandplank 120", 1.2, 0.25, 0.3, {
      mountY: 1.4,
      needsSolidWall: true,
      src: `${R8} PT-18: 0.20–0.35 deep, solid wall only (GEN-13), hung at 1.40`,
    }),
    v("wall-shelf-160", "wall-shelf", "Raft de perete 160", "Wall shelf 160", "Wandplank 160", 1.6, 0.25, 0.3, {
      mountY: 1.4,
      needsSolidWall: true,
      src: `${R8} PT-18: 0.20–0.35 deep, solid wall only (GEN-13), hung at 1.40`,
    }),
  ],
  armchair: [
    v("armchair-75", "armchair", "Fotoliu de lectură", "Reading armchair", "Leesfauteuil", 0.75, 0.75, 0.8, {
      use: 0.6,
      src: `${R8} §4.1 #5 (est.): legs need 0.60 in front`,
    }),
  ],
  "side-table": [
    v("outdoor-side-40", "side-table", "Măsuță laterală de grădină 40", "Garden side table 40", "Tuinbijzettafel 40", 0.4, 0.4, 0.5),
    v("side-table-45", "side-table", "Măsuță laterală rotundă", "Round side table", "Ronde bijzettafel", 0.45, 0.45, 0.5),
    v("outdoor-side-50", "side-table", "Măsuță laterală de grădină 50", "Garden side table 50", "Tuinbijzettafel 50", 0.5, 0.5, 0.45),
  ],
  sideboard: [
    v("sideboard-70", "sideboard", "Comodă joasă 70", "Sideboard 70", "Dressoir 70", 0.7, 0.412, 0.85, {
      use: 0.8,
      src: `${B0} (est.): doors and drawers need ~0.80 in front`,
    }),
    v("sideboard-80", "sideboard", "Comodă joasă 80", "Sideboard 80", "Dressoir 80", 0.8, 0.412, 0.8, {
      use: 0.8,
      src: `${B0} (est.): doors and drawers need ~0.80 in front`,
    }),
  ],
  // ---- P3 left-overs: garden lounge (5.12 Gazebo Lounge, 5.19 garden lounge, house terrace)
  "outdoor-sofa": [
    v("outdoor-sofa-180", "outdoor-sofa", "Canapea de grădină 180", "Outdoor sofa 180", "Loungebank 180", 1.8, 0.8, 0.7, {
      use: 0.45,
      src: `${B0} §1.1 (est.): 0.40–0.45 to the coffee table`,
    }),
  ],
  "coffee-table": [
    v("outdoor-coffee-80", "coffee-table", "Măsuță de cafea de grădină 80×50", "Garden coffee table 80×50", "Tuinsalontafel 80×50", 0.8, 0.5, 0.4),
    v("outdoor-coffee-80x60", "coffee-table", "Măsuță de cafea de grădină 80×60", "Garden coffee table 80×60", "Tuinsalontafel 80×60", 0.8, 0.6, 0.4),
  ],
  // ---- P3 left-overs: bathroom
  "water-heater": [
    v("water-heater-50", "water-heater", "Boiler electric", "Electric water heater", "Elektrische boiler", 0.5, 0.45, 0.9, {
      mountY: 1.2,
      needsSolidWall: true,
      use: 0.6,
      src: `${B0} (est.): wall-hung ~80 L, ~100 kg full → solid wall / anchored frame; service access 0.60 in front`,
    }),
  ],
  "towel-radiator": [
    v("towel-radiator-50", "towel-radiator", "Calorifer port-prosop", "Towel radiator", "Handdoekradiator", 0.49, 0.1, 1.2, {
      mountY: 0.15,
      src: `${B0} (est.): bottom ~0.15 above the floor, pipes from below`,
    }),
  ],
  "mirror-cabinet": [
    v("mirror-cabinet-60", "mirror-cabinet", "Dulap cu oglindă 60", "Mirror cabinet 60", "Spiegelkast 60", 0.6, 0.15, 0.7, {
      mountY: 1.2,
      src: `${B0} (est.): above the vanity, bottom ~1.20, mirror centre ~1.55`,
    }),
  ],
};

/** layout labels (lower case) and tags → type */
export const E1_LABELS: Record<string, E1Type> = {
  "storage bench": "storage-bench",
  "storage-bench": "storage-bench",
  "bunk bed": "bunk-bed",
  "bunk-bed": "bunk-bed",
  "headboard shelf": "headboard-shelf",
  "headboard-shelf": "headboard-shelf",
  "fold-down table": "fold-table",
  "fold-table": "fold-table",
  "window seat": "window-seat",
  "window-seat": "window-seat",
  "wall shelf": "wall-shelf",
  "wall-shelf": "wall-shelf",
  armchair: "armchair",
  "side table": "side-table",
  "side-table": "side-table",
  sideboard: "sideboard",
  "outdoor sofa": "outdoor-sofa",
  "outdoor-sofa": "outdoor-sofa",
  "coffee table": "coffee-table",
  "coffee-table": "coffee-table",
  "water heater": "water-heater",
  "water-heater": "water-heater",
  boiler: "water-heater",
  "towel radiator": "towel-radiator",
  "towel rail": "towel-radiator",
  "mirror cabinet": "mirror-cabinet",
};

/** variant used when a label comes without a slot size */
export const E1_DEFAULTS: Record<string, string> = {
  "storage bench": "storage-bench-120",
  "headboard shelf": "headboard-shelf-90",
  "window seat": "window-seat-250",
  "wall shelf": "wall-shelf-120",
  "side table": "side-table-45",
  sideboard: "sideboard-80",
  "coffee table": "outdoor-coffee-80",
};
