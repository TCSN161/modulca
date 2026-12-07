/**
 * 3.17 — B0 P2 furniture: gazebo / terrace set and private gym set (real size, generic shapes).
 * Source: docs/research/blender-3d/3.17/build_p2_kit.py; sizes from
 * docs/research/2026-12-02-B0-real-furniture-sources.md §1.1, §1.9, §0 #4–5.
 * Merged into FURNITURE_VARIANTS / LABEL_TO_TYPE / LABEL_DEFAULT by furnitureVariants.ts
 * (kept apart so that file stays under 500 lines). Type-only import: no runtime cycle.
 */
import type { Clearance, FurnitureVariant } from "./furnitureVariants";

export type P2Type =
  | "picnic-table"
  | "outdoor-bench"
  | "lounger"
  | "planter"
  | "deck-box"
  | "outdoor-table"
  | "outdoor-chair"
  | "gym-rack"
  | "gym-bench"
  | "dumbbell-rack"
  | "rower"
  | "treadmill"
  | "floor-mat";

const R = "/models/real/";
const v = (
  id: string,
  type: P2Type,
  ro: string,
  en: string,
  nl: string,
  w: number,
  d: number,
  h: number,
  clearance?: Clearance,
): FurnitureVariant => ({ id, type, label: { ro, en, nl }, w, d, h, glb: `${R}${id}.glb`, ...(clearance ? { clearance } : {}) });

const B0 = "B0 2026-12-02";
const KIT11 = `${B0} §1.1: 0.75 behind a seat, 0.90 where people pass (KIT-11)`;

/** type → variants, smallest first */
export const P2_VARIANTS: Record<P2Type, FurnitureVariant[]> = {
  // ---- gazebo / terrace (teak-look slats, fibrestone planters, resin deck box)
  "picnic-table": [
    v("picnic-table-183", "picnic-table", "Masă de grădină 183 (6 persoane)", "Picnic table 183 (6 seats)", "Picknicktafel 183 (6 pers.)", 1.83, 0.76, 0.74, {
      use: 0.75,
      src: `${KIT11}; benches are separate pieces (garden-bench-183)`,
    }),
    v("picnic-set-183", "picnic-table", "Masă de picnic cu bănci 183", "Picnic table with benches 183", "Picknickset met banken 183", 1.83, 1.52, 0.74, {
      use: 0.75,
      inUse: { w: 1.83, d: 3.02 },
      src: `${KIT11}; benches fixed to the A-frame, seat 0.45`,
    }),
  ],
  "outdoor-bench": [
    v("outdoor-bench-120", "outdoor-bench", "Bancă de grădină 120", "Garden bench 120", "Tuinbank 120", 1.2, 0.4, 0.45, {
      use: 0.6,
      src: `${B0} §1.1: seat 0.43–0.48, space at one end (US accessibility)`,
    }),
    v("garden-bench-back-130", "outdoor-bench", "Bancă de grădină cu spătar 130", "Garden bench with backrest 130", "Tuinbank met rugleuning 130", 1.3, 0.58, 0.85, {
      use: 0.6,
      src: `${B0} §1.1: bench 107+ × 51–61, seat 0.45, arms 0.65`,
    }),
    v("garden-bench-183", "outdoor-bench", "Bancă de grădină 183", "Garden bench 183", "Tuinbank 183", 1.83, 0.45, 0.45, {
      use: 0.75,
      src: `${KIT11}; matches picnic-table-183`,
    }),
  ],
  lounger: [
    v("lounger-180", "lounger", "Șezlong 180", "Sun lounger 180", "Ligbed 180", 0.7, 1.8, 0.4, {
      inUse: { w: 1.3, d: 1.8 },
      src: `${B0} §1.1 (est.): 0.60 free on one side`,
    }),
    v("lounger-195", "lounger", "Șezlong 195", "Sun lounger 195", "Ligbed 195", 0.7, 1.95, 0.35, {
      inUse: { w: 1.3, d: 1.95 },
      src: `${B0} §1.1 (est.): 0.60 free on one side`,
    }),
  ],
  planter: [
    v("planter-80", "planter", "Jardinieră lungă 80×30", "Planter box 80×30", "Plantenbak 80×30", 0.8, 0.3, 0.62, {
      src: `${B0} §1.1 (est.): box 0.40 high + plants; keep the door path ≥ 0.90 (TER-01)`,
    }),
    v("planter-50", "planter", "Ghiveci mare 50×50", "Planter 50×50", "Plantenbak 50×50", 0.5, 0.5, 0.97, {
      src: `${B0} §1.1 (est.): box 0.60 high + shrub; keep the door path ≥ 0.90 (TER-01)`,
    }),
    v("planter-80-sq", "planter", "Jardinieră pătrată 80×80", "Large planter 80×80", "Grote plantenbak 80×80", 0.8, 0.8, 0.99, {
      src: `${B0} §1.1 (est.): box 0.50 high + shrub; keep the door path ≥ 0.90 (TER-01)`,
    }),
  ],
  "deck-box": [
    v("deck-box-120", "deck-box", "Ladă de depozitare pentru terasă 120", "Deck storage box 120", "Kussenbox 120", 1.2, 0.55, 0.6, {
      use: 0.6,
      src: `${B0} §1.1 (est.): lid opens up, 1.00 free above`,
    }),
  ],
  "outdoor-table": [
    v("outdoor-table-120", "outdoor-table", "Masă de grădină 120×80", "Garden table 120×80", "Tuintafel 120×80", 1.2, 0.8, 0.74, {
      use: 0.75,
      src: KIT11,
    }),
  ],
  "outdoor-chair": [
    v("outdoor-chair-55", "outdoor-chair", "Scaun de grădină cu brațe", "Garden armchair", "Tuinstoel met armleuningen", 0.55, 0.6, 0.85, {
      use: 0.75,
      src: `${B0} §1.1 (est.): 0.75 to pull out`,
    }),
  ],
  // ---- private gym (B0 §1.9). Impact floor layer (R7 §4, §8); loads on a timber floor need an engineer.
  "gym-rack": [
    v("gym-rack-135", "gym-rack", "Rack compact pentru haltere (scurt)", "Compact power rack (short)", "Compact powerrek (laag)", 1.35, 0.86, 2.14, {
      use: 1.0,
      inUse: { w: 2.2, d: 1.86 },
      src: `${B0} §1.9 + §0 #5: bolted to the floor; a full bar is ~2.20 (est.), so barbell work does not fit one module straight; no bar in the model`,
    }),
  ],
  "gym-bench": [
    v("gym-bench-130", "gym-bench", "Bancă reglabilă pentru exerciții", "Adjustable weight bench", "Verstelbare fitnessbank", 0.6, 1.3, 0.45, {
      inUse: { w: 1.8, d: 2.5 },
      src: `${B0} §1.9 (est.): 0.60 free all round; flat position modelled, pad top 0.45`,
    }),
  ],
  "dumbbell-rack": [
    v("dumbbell-rack-100", "dumbbell-rack", "Suport gantere cu 12 gantere", "Dumbbell rack with 12 dumbbells", "Dumbbellrek met 12 dumbbells", 1.0, 0.5, 0.8, {
      use: 0.8,
      src: `${B0} §1.9 (est.): 0.80 free in front`,
    }),
  ],
  rower: [
    v("rower-244", "rower", "Aparat de vâslit", "Rowing machine", "Roeitrainer", 0.61, 2.44, 1.08, {
      inUse: { w: 1.22, d: 2.74 },
      src: `${B0} §0 #4 + §1.9 (RowErg manual): 61 × 244, in use 122 × 274 → not straight in one 2.5 module (diagonal or 2 modules); front (+Z) = seat end`,
    }),
  ],
  treadmill: [
    v("treadmill-199", "treadmill", "Bandă de alergare", "Treadmill", "Loopband", 0.9, 1.99, 1.5, {
      use: 0.6,
      inUse: { w: 1.5, d: 2.59 },
      src: `${B0} §1.9: 0.60 free behind the deck end (front, +Z), 0.15–0.30 each side → 2.59 deep, more than one 2.5 module`,
    }),
  ],
  "floor-mat": [
    v("yoga-mat-61", "floor-mat", "Saltea de yoga", "Yoga mat", "Yogamat", 0.61, 1.83, 0.1, {
      inUse: { w: 1.0, d: 2.0 },
      src: `${B0} §1.9 (est.): mat zone 100 × 200 kept empty; head end half rolled (h 0.10)`,
    }),
    v("floor-mat-100", "floor-mat", "Pardoseală de cauciuc 100×200", "Rubber floor mat 100×200", "Rubberen vloermat 100×200", 1.0, 2.0, 0.02, {
      src: `${B0} §1.9 (est.): mat zone 100 × 200, 20 mm impact rubber`,
    }),
  ],
};

/** layout labels (lower case) and tags → type */
export const P2_LABELS: Record<string, P2Type> = {
  "picnic table": "picnic-table",
  "picnic-table": "picnic-table",
  "garden bench": "outdoor-bench",
  "outdoor bench": "outdoor-bench",
  "outdoor-bench": "outdoor-bench",
  bench: "outdoor-bench",
  "sun lounger": "lounger",
  lounger: "lounger",
  planter: "planter",
  "large planter": "planter",
  "planter box": "planter",
  "deck box": "deck-box",
  "deck-box": "deck-box",
  "deck storage box": "deck-box",
  "outdoor table": "outdoor-table",
  "garden table": "outdoor-table",
  "outdoor chair": "outdoor-chair",
  // gym
  "power rack": "gym-rack",
  "squat rack": "gym-rack",
  "gym rack": "gym-rack",
  "gym-rack": "gym-rack",
  "weight bench": "gym-bench",
  "adjustable bench": "gym-bench",
  "gym bench": "gym-bench",
  "gym-bench": "gym-bench",
  "dumbbell rack": "dumbbell-rack",
  "dumbbell-rack": "dumbbell-rack",
  "rowing machine": "rower",
  rower: "rower",
  treadmill: "treadmill",
  "floor mat": "floor-mat",
  "floor-mat": "floor-mat",
  "gym mat": "floor-mat",
  "yoga mat": "floor-mat",
  "mat zone": "floor-mat",
};

/** variant used when a label comes without a slot size */
export const P2_DEFAULTS: Record<string, string> = {
  "picnic table": "picnic-table-183",
  "garden bench": "garden-bench-183",
  bench: "outdoor-bench-120",
  "sun lounger": "lounger-195",
  planter: "planter-50",
  "large planter": "planter-80-sq",
  "floor mat": "floor-mat-100",
  "gym mat": "floor-mat-100",
  "mat zone": "floor-mat-100",
  "yoga mat": "yoga-mat-61",
};
