/**
 * 5.18 — wall / floor / roof build-ups per tier T1–T5, from R7
 * (`docs/research/2026-11-30-R7-module-build-ups.md` §1, §3–§5).
 *
 * One source for every screen that lists layers (Technical → Specifications,
 * Wall Detail drawing). Draft values: not checked by an engineer or an
 * architect, so every screen that shows them says "orientativ".
 * `mm: null` = thickness not set yet (R7 leaves it to the engineer);
 * `mm: 0` = a membrane or film (no thickness that matters).
 */
import type { LocalText } from "../rules/types";

export type TierId = "T1" | "T2" | "T3" | "T4" | "T5";

/** Drives the hatch in the Wall Detail drawing. */
export type LayerKind =
  | "board" | "osb" | "frame" | "joist" | "wool" | "fibre" | "pir"
  | "membrane" | "cavity" | "batten" | "cladding" | "deck";

export interface Layer {
  mm: number | null;
  kind: LayerKind;
  name: LocalText;
}

export interface TierBuildUp {
  id: TierId;
  use: LocalText;
  /** Wall, inside → outside. */
  wall: Layer[];
  /** Floor, top → bottom. */
  floor: Layer[];
  /** Roof, inside → outside. */
  roof: Layer[];
  /** U, W/(m²·K), parallel-path estimate (R7 §2: add 10–15 %). */
  u: { wall: number; floor: number; roof: number };
}

const L = (mm: number | null, kind: LayerKind, ro: string, en: string, nl: string): Layer => ({ mm, kind, name: { ro, en, nl } });

// Shared layers (same words in every tier).
const OSB_AIR = L(15, "osb", "OSB/3 15 mm, îmbinări bandate (etanș)", "OSB/3, taped joints (airtight)", "OSB/3, afgeplakte naden (luchtdicht)");
const FRAME_MW = L(100, "frame", "Cadru lemn C24 + vată minerală", "Timber frame C24 + mineral wool", "Houtskelet C24 + minerale wol");
const BATTEN = L(24, "batten", "Șipci, strat de aer ventilat", "Battens, ventilated air gap", "Regels, geventileerde spouw");
const CLAD = L(20, "cladding", "Lambriu exterior din lemn", "Timber cladding", "Houten gevelbekleding");
const FIBRE60 = L(60, "fibre", "Plăci fibră de lemn", "Wood fibre board", "Houtvezelplaat");
const FLOOR_TOP = L(22, "osb", "OSB / dușumea", "OSB / floorboards", "OSB / vloerdelen");
const EPDM = L(0, "membrane", "Membrană EPDM", "EPDM membrane", "EPDM-membraan");
const DECK = L(22, "deck", "Astereală / OSB", "Deck (OSB / boards)", "Dakbeschot (OSB / planken)");
const VCL = L(0, "membrane", "Barieră de vapori", "Vapour control layer", "Dampremmende laag");
const JOISTS_EMPTY = L(null, "joist", "Grinzi lemn (goale)", "Timber joists (empty)", "Houten balken (leeg)");

export const TIERS: TierBuildUp[] = [
  {
    id: "T1",
    use: { ro: "Vară: foișor, magazie, bucătărie de vară, carport", en: "Summer: gazebo, shed, summer kitchen, carport", nl: "Zomer: prieel, schuur, zomerkeuken, carport" },
    wall: [
      L(18, "osb", "Plăci OSB sau scânduri", "OSB or boards", "OSB of planken"),
      L(100, "frame", "Cadru lemn C24, neizolat", "Timber frame C24, no insulation", "Houtskelet C24, niet geïsoleerd"),
      L(0, "membrane", "Folie respirantă (opțional)", "Breather membrane (optional)", "Dampopen folie (optioneel)"),
      L(27, "batten", "Șipci, strat de aer ventilat", "Battens, ventilated air gap", "Regels, geventileerde spouw"),
      CLAD,
    ],
    floor: [
      L(28, "deck", "Dușumea / deck", "Decking / boards", "Vlonder / planken"),
      L(160, "joist", "Grinzi lemn, dedesubt deschis cu plasă", "Timber joists, open underside with mesh", "Houten balken, open onderzijde met gaas"),
    ],
    roof: [
      L(22, "deck", "Scânduri pe grinzi", "Boards on joists", "Planken op balken"),
      L(0, "membrane", "Membrană bituminoasă / EPDM sau tablă", "Bitumen / EPDM membrane or metal sheet", "Bitumen- / EPDM-membraan of plaatstaal"),
    ],
    u: { wall: 1.6, floor: 1.8, roof: 3.2 },
  },
  {
    id: "T2",
    use: { ro: "Sezonier: atelier, depozitare, cameră tehnică, garaj", en: "Seasonal: workshop, storage, technical room, garage", nl: "Seizoen: werkplaats, opslag, technische ruimte, garage" },
    wall: [
      L(12.5, "board", "Gips-carton sau lambriu", "Gypsum board or wood boards", "Gipsplaat of houten planken"),
      OSB_AIR, FRAME_MW,
      L(16, "fibre", "Fibră de lemn 16 mm sau membrană", "Wood fibre 16 mm or membrane", "Houtvezel 16 mm of membraan"),
      BATTEN, CLAD,
    ],
    floor: [
      FLOOR_TOP,
      L(160, "joist", "Grinzi lemn + vată minerală", "Timber joists + mineral wool", "Houten balken + minerale wol"),
      L(16, "fibre", "Fibră de lemn / placă cimentoasă + plasă", "Wood fibre / cement board + mesh", "Houtvezel / cementplaat + gaas"),
    ],
    roof: [
      L(12.5, "board", "Placare interioară", "Inner lining", "Binnenafwerking"),
      VCL,
      L(160, "joist", "Grinzi lemn + vată minerală", "Timber joists + mineral wool", "Houten balken + minerale wol"),
      L(50, "cavity", "Strat de aer ventilat (acoperiș rece)", "Vented gap (cold roof)", "Geventileerde spouw (koud dak)"),
      DECK, EPDM,
    ],
    u: { wall: 0.34, floor: 0.23, roof: 0.26 },
  },
  {
    id: "T3",
    use: { ro: "Tot anul: birou de grădină, sală de sport, baie", en: "All-year: garden office, gym, bathroom", nl: "Heel het jaar: tuinkantoor, fitnessruimte, badkamer" },
    wall: [
      L(12.5, "board", "Gips-fibră", "Gypsum fibre board", "Gipsvezelplaat"),
      L(40, "cavity", "Spațiu pentru instalații (gol)", "Service cavity (empty)", "Installatiezone (leeg)"),
      OSB_AIR, FRAME_MW, FIBRE60, BATTEN, CLAD,
    ],
    floor: [
      FLOOR_TOP,
      L(200, "joist", "Grinzi lemn + vată minerală", "Timber joists + mineral wool", "Houten balken + minerale wol"),
      L(16, "fibre", "Placă de protecție + plasă", "Protection board + mesh", "Beschermplaat + gaas"),
    ],
    roof: [JOISTS_EMPTY, DECK, VCL, L(100, "pir", "PIR în pantă (acoperiș cald)", "Tapered PIR (warm roof)", "PIR op afschot (warm dak)"), EPDM],
    u: { wall: 0.23, floor: 0.18, roof: 0.21 },
  },
  {
    id: "T4",
    use: { ro: "Nivel nZEB: camere folosite tot anul, oaspeți, birou", en: "nZEB level: all-year rooms, guests, office", nl: "BENG-niveau: kamers voor heel het jaar, gasten, kantoor" },
    wall: [
      L(15, "board", "Gips-fibră", "Gypsum fibre board", "Gipsvezelplaat"),
      L(60, "wool", "Spațiu pentru instalații + vată minerală", "Service cavity + mineral wool", "Installatiezone + minerale wol"),
      OSB_AIR, FRAME_MW, FIBRE60, BATTEN, CLAD,
    ],
    floor: [
      FLOOR_TOP,
      L(200, "joist", "Grinzi lemn + vată minerală", "Timber joists + mineral wool", "Houten balken + minerale wol"),
      L(60, "fibre", "Fibră de lemn", "Wood fibre board", "Houtvezelplaat"),
    ],
    roof: [JOISTS_EMPTY, DECK, VCL, L(140, "pir", "PIR (acoperiș cald)", "PIR (warm roof)", "PIR (warm dak)"), EPDM],
    u: { wall: 0.18, floor: 0.15, roof: 0.15 },
  },
  {
    id: "T5",
    use: { ro: "Aproape pasiv + opțiuni: fotovoltaic, pompă de căldură, ventilare cu recuperare", en: "Near-passive + add-ons: PV, heat pump, MVHR", nl: "Bijna passief + opties: PV, warmtepomp, WTW-ventilatie" },
    wall: [
      L(15, "board", "Gips-fibră", "Gypsum fibre board", "Gipsvezelplaat"),
      L(60, "wool", "Spațiu pentru instalații + vată minerală", "Service cavity + mineral wool", "Installatiezone + minerale wol"),
      OSB_AIR, FRAME_MW,
      L(60, "pir", "PIR 60 mm (sau 120 mm fibră de lemn, ~36 cm)", "PIR 60 mm (or 120 mm wood fibre, ~36 cm)", "PIR 60 mm (of 120 mm houtvezel, ~36 cm)"),
      BATTEN, CLAD,
    ],
    floor: [
      FLOOR_TOP,
      L(240, "joist", "Grinzi I + izolație", "I-joists + insulation", "I-liggers + isolatie"),
      L(100, "fibre", "Fibră de lemn", "Wood fibre board", "Houtvezelplaat"),
    ],
    roof: [
      L(160, "joist", "Grinzi lemn izolate", "Insulated timber joists", "Geïsoleerde houten balken"),
      DECK, VCL, L(140, "pir", "PIR (hibrid)", "PIR (hybrid)", "PIR (hybride)"), EPDM,
    ],
    u: { wall: 0.14, floor: 0.11, roof: 0.09 },
  },
];

/** Default tier shown first: T3 "all-year" (garden office, the MVP's main use). */
export const DEFAULT_TIER: TierId = "T3";

export function tierBuildUp(id: TierId): TierBuildUp {
  return TIERS.find((t) => t.id === id) ?? TIERS[2];
}

/** Sum of the layers that have a thickness, mm (≈: R7 gives ranges). */
export function totalMm(layers: Layer[]): number {
  return Math.round(layers.reduce((s, l) => s + (l.mm ?? 0), 0));
}
