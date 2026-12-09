/**
 * 5.28 — the "jos îngropat" (sunk low module) base: ONE data source for the
 * drawings (section, elevations, foundation plan, 1:10 detail A-07), the
 * memoriu and the materials. R11 §2 (docs/research/2026-12-09-R11-modul-
 * ingropat-baza.md): a drained gravel "dish", no concrete. Levels are
 * relative to the NATURAL ground (TN = ±0,00), the reference of CATUC
 * art. 299 for the 2,50 m limit. Orientative, to be confirmed by an engineer.
 */
import { heightSpec } from "@/features/design/annex/moduleHeight";

const s = heightSpec("sunk");

/** Levels vs the natural ground (TN), m. */
export const SUNK_LEVELS = {
  /** Bottom of the dig (geotextile on it). */
  dishBottom: -0.55,
  /** Top of the compacted crushed stone 0/32 (2 × 10 cm). */
  stoneTop: -0.35,
  /** Top of the 16/32 gravel bed and perimeter strip. */
  gravelTop: -0.3,
  /** Underside of the floor cassette (= heightSpec("sunk").baseM). */
  cassetteBottom: s.baseM,
  /** Top of the floor cassette = finished floor ±0,00 of the drawings. */
  floorTop: s.floorTopM,
  /** Door grating over the gravel strip. */
  grating: 0.05,
  /** Top of the flat roof (≤ 2,50 m, P2). */
  roofTop: s.totalM,
} as const;

/** Plan sizes, m. */
export const SUNK_PLAN = {
  /** Dig beyond the module footprint on every side (R11 §2 row 1). */
  overhang: 0.6,
  /** Gravel strip 16/32 on the outline (≥ 0,30, ideal 0,50). */
  strip: 0.5,
  /** Door grating width (≥ 0,30). */
  grating: 0.4,
  /** Perforated drain pipe, m. */
  drainDia: 0.1,
  /** Drip edge of the base flashing outside the cladding, m (2–3 cm). */
  drip: 0.025,
  /** Supports height (plots / HDPE / larch on EPDM pads), m. */
  supportH: Math.round((s.baseM - -0.3) * 100) / 100,
  /** Soakaway at least this far from the module, m. */
  soakawayM: 3,
} as const;

/**
 * Dig volume for a footprint of `w` × `d` m, m³: vertical edges held by a
 * metal L edging (the drawn variant; R11: 3 × 3 m → ≈ 9–10 m³). A 1:2 bank
 * instead of the edging adds about 60 %.
 */
export function digVolumeM3(w: number, d: number): number {
  const depth = -SUNK_LEVELS.dishBottom;
  return Math.round((w + 2 * SUNK_PLAN.overhang) * (d + 2 * SUNK_PLAN.overhang) * depth * 10) / 10;
}

/** R11 §2 rows, Romanian, numbered as on the A-07 detail and in the memoriu. */
export const SUNK_LAYERS_RO: string[] = [
  "Săpătură sub amprentă + 0,60 m pe contur, fund la −0,55 (TN); margini cu bordură metalică L (sau taluz 1:2)",
  "Geotextil nețesut ≥ 150 g/m² pe fund și pe taluz",
  "Piatră spartă 0/32 compactată în 2 straturi, 20 cm, până la −0,35",
  "Dren pe contur: țeavă perforată DN100 în piatră 16/32, în geotextil, pantă ≥ 1:50 spre puț de infiltrare (≥ 3 m) sau spre aer liber",
  "Pat și bandă de pietriș 16/32 pe contur, ≥ 30 cm (ideal 50), cu pantă în afară, sus la −0,30",
  "Reazeme reglabile (plots din plastic, HDPE reciclat sau larice clasa 4) pe plăcuțe EPDM, ≈ 15 cm",
  "Bandă hidroizolantă între reazem și casetă (EPDM 1,2 mm sau bitum)",
  "Caseta de pardoseală 25 cm (plasă anti-rozătoare + placă DHF dedesubt): dedesubt −0,15, deasupra +0,10 (TN)",
  "Spațiu ventilat 15 cm sub casetă, fustă din tablă perforată pe contur (≥ 4.500 mm² liber pe latură)",
  "Șorț metalic (Sockelblech) cu lacrimar, 2–3 cm în afara placării, peste muchia casetei; placarea se termină ≥ 15 cm peste pietriș",
  "La ușă: grătar detașabil ≥ 30 cm peste banda de pietriș, la ≈ +0,05; tablă sub prag cu margini ridicate; prag 2–3 cm",
];

/** Maintenance duties of the owner (memoriu + exploatare). */
export const SUNK_MAINTENANCE_RO: string[] = [
  "Grătarul de la ușă se ridică și se curăță (frunze, pământ) de cel puțin 2 ori pe an și după furtuni.",
  "Fusta perforată și gurile de aerisire de pe contur rămân libere: fără frunze, zăpadă strânsă sau obiecte rezemate.",
  "Banda de pietriș nu se acoperă cu pământ, gazon sau dale; terenul din jur rămâne cu pantă spre exterior.",
  "Ieșirea drenului (puțul de infiltrare sau capătul la aer liber) se verifică primăvara și toamna.",
  "Dacă apa stă în cuvă după ploaie, se cheamă constructorul; reazemele reglabile permit readucerea modulului la nivel.",
];
