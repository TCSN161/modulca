/**
 * Furniture variant registry (3.12, stage A of "chosen furniture = seen furniture").
 *
 * Every real-size Blender model in /public/models/real/ is listed here once, grouped by
 * furniture type. Each variant carries its real dimensions (metres, model frame:
 * w = x width, d = z depth, h = y height, front = +Z) and labels in RO / EN / NL, so a
 * picker (Chat 5) can offer "small bed / big bed" and the 3D shows the chosen size.
 *
 * Today the renderer still picks by layout label + slot size (realModels.ts): the label
 * maps to a type below and the variant whose footprint fits the slot ±5 % wins.
 * Sources: docs/research/blender-3d/3.11/build_bedroom.py, 3.12/build_variants.py,
 * 3.15/build_annex_kit.py (annex kit B0 P1: sauna, summer kitchen, workshop, garden office),
 * 3.16/build_bathroom.py, 3.17/build_p2_kit.py (terrace + gym, registered in furnitureVariantsP2.ts),
 * 3.18/build_e1_kit.py (E1 small-space + lounge + bathroom left-overs, registered in furnitureVariantsE1.ts).
 */

import { P2_DEFAULTS, P2_LABELS, P2_VARIANTS, type P2Type } from "./furnitureVariantsP2";
import { E1_DEFAULTS, E1_LABELS, E1_VARIANTS, type E1Type } from "./furnitureVariantsE1";
import { BUSINESS_LABELS, BUSINESS_VARIANTS, type BusinessType } from "./furnitureVariantsBusiness";

export type Locale = "ro" | "en" | "nl";

export type FurnitureType =
  | "bed"
  | "nightstand"
  | "wardrobe"
  | "fridge"
  | "washer"
  | "bookshelf"
  | "dining-table"
  | "chair"
  | "stool"
  // 3.15 annex kit (tags shared with the 5.12 annex presets)
  | "sauna-bench"
  | "sauna-heater"
  | "sauna-rail"
  | "sauna-backrest"
  | "sauna-door"
  | "kitchen-counter"
  | "kitchen-sink"
  | "grill"
  | "workbench"
  | "shelving"
  | "pegboard"
  | "tool-cabinet"
  | "desk"
  | "office-chair"
  | "monitor"
  | "drawer-unit"
  // 3.16 bathroom set (separate types where two pieces share a footprint)
  | "toilet"
  | "toilet-raised"
  | "vanity"
  | "basin-low"
  | "mirror"
  | "shower"
  | "shower-left"
  | "shower-rollin"
  // 3.17 B0 P2: gazebo / terrace + private gym (furnitureVariantsP2.ts)
  | P2Type
  // 3.18 E1 small-space + P3 left-overs (furnitureVariantsE1.ts)
  | E1Type
  // business templates (furnitureVariantsBusiness.ts)
  | BusinessType;

/**
 * 3.15: placement hints from B0 (docs/research/2026-12-02-B0-real-furniture-sources.md §1).
 * Optional and advisory: the renderer ignores them; rules / pickers may read them.
 * Metres, model frame (front = +Z). An absent field means "no known rule", not zero.
 */
export interface Clearance {
  /** free zone in front of the front face for use (aisle, drawer pull-out, door swing, sitting) */
  use?: number;
  /** distance to combustible material per side (product data: heater, grill) */
  safety?: { front?: number; side?: number; back?: number; above?: number; floor?: number };
  /** false = must stand outside any roof line (e.g. a gas grill not under a timber roof) */
  underRoof?: boolean;
  /** wall-mounted piece: typical height of the model's bottom above the floor */
  mountY?: number;
  /** must hang on / be anchored to a solid wall */
  needsSolidWall?: boolean;
  /** where the numbers come from (B0 row, manual, estimate) */
  /** 3.17: whole footprint while in use (piece included, centred on it). Wider or deeper than the
   *  2.5 m module interior → diagonal or 2 modules (B0 §0 #4–5: rower 2.74, barbell 2.20). */
  inUse?: { w: number; d: number };
  src: string;
}

export interface FurnitureVariant {
  id: string;
  type: FurnitureType;
  label: Record<Locale, string>;
  /** real bbox in metres, model frame (w = x, d = z incl. handles, h = y) */
  w: number;
  d: number;
  h: number;
  glb: string;
  /** 3.15, optional: B0 placement hints */
  clearance?: Clearance;
}

const R = "/models/real/";
const v = (
  id: string,
  type: FurnitureType,
  ro: string,
  en: string,
  nl: string,
  w: number,
  d: number,
  h: number,
  clearance?: Clearance,
): FurnitureVariant => ({ id, type, label: { ro, en, nl }, w, d, h, glb: `${R}${id}.glb`, ...(clearance ? { clearance } : {}) });

const B0 = "B0 2026-12-02";

/** type → variants, smallest first */
export const FURNITURE_VARIANTS: Record<FurnitureType, FurnitureVariant[]> = {
  bed: [
    v("bed-single-80", "bed", "Pat single 80×200", "Single bed 80×200", "Eenpersoonsbed 80×200", 0.8, 2.0, 0.85),
    v("bed-single-90", "bed", "Pat single 90×200", "Single bed 90×200", "Eenpersoonsbed 90×200", 0.9, 2.0, 0.85),
    v("bed-double-120", "bed", "Pat dublu mic 120×200", "Small double bed 120×200", "Klein tweepersoonsbed 120×200", 1.2, 2.0, 0.95), // 5.10b
    v("bed-double-140", "bed", "Pat dublu 140×200", "Double bed 140×200", "Tweepersoonsbed 140×200", 1.4, 2.0, 0.95),
    v("bed-double-160", "bed", "Pat dublu 160×200", "Double bed 160×200", "Tweepersoonsbed 160×200", 1.6, 2.0, 0.95),
  ],
  nightstand: [
    v("nightstand-40", "nightstand", "Noptieră mică", "Small nightstand", "Klein nachtkastje", 0.4, 0.35, 0.45),
    v("nightstand-45", "nightstand", "Noptieră", "Nightstand", "Nachtkastje", 0.45, 0.4, 0.5),
    v("nightstand-55", "nightstand", "Noptieră mare", "Large nightstand", "Groot nachtkastje", 0.55, 0.4, 0.55),
  ],
  wardrobe: [v("wardrobe-80", "wardrobe", "Dulap 2 uși 80", "Wardrobe 2-door 80", "Kledingkast 2-deurs 80", 0.8, 0.51, 2.2)],
  fridge: [
    v("fridge-60", "fridge", "Frigider 60", "Fridge 60", "Koelkast 60", 0.6, 0.625, 1.85), // first = default for a label without size
    v("fridge-55-uc", "fridge", "Frigider sub blat 55", "Under-counter fridge 55", "Onderbouwkoelkast 55", 0.55, 0.58, 0.85, {
      src: `${B0} §1.2 (est.): vent gap as per the product manual`,
    }),
  ],
  washer: [v("washer-60", "washer", "Mașină de spălat 60", "Washing machine 60", "Wasmachine 60", 0.6, 0.615, 0.85)],
  bookshelf: [
    v("bookshelf-100", "bookshelf", "Bibliotecă 100", "Bookshelf 100", "Boekenkast 100", 1.0, 0.35, 1.8),
    v("bookshelf-160", "bookshelf", "Bibliotecă 160", "Bookshelf 160", "Boekenkast 160", 1.6, 0.4, 1.8),
  ],
  "dining-table": [
    v("table-2-80", "dining-table", "Masă 2 persoane 80×80", "Table for 2, 80×80", "Tafel 2 pers. 80×80", 0.8, 0.8, 0.75),
    v("table-4-120", "dining-table", "Masă 4 persoane 120×75", "Table for 4, 120×75", "Tafel 4 pers. 120×75", 1.2, 0.75, 0.75),
    v("table-6-180", "dining-table", "Masă 6 persoane 180×90", "Table for 6, 180×90", "Tafel 6 pers. 180×90", 1.8, 0.9, 0.75),
  ],
  chair: [v("chair-back-41", "chair", "Scaun cu spătar", "Chair with backrest", "Stoel met rugleuning", 0.41, 0.41, 0.82)],
  stool: [v("stool-bar-35", "stool", "Taburet de bar", "Bar stool", "Barkruk", 0.35, 0.35, 0.7)],
  // ---- 3.15 sauna (aspen, generic shapes; bench seat 0.45 = lower bench, upper benches sit at 0.90–1.00)
  "sauna-bench": [
    v("sauna-bench-50-120", "sauna-bench", "Bancă saună 120×50", "Sauna bench 120×50", "Saunabank 120×50", 1.2, 0.5, 0.45),
    v("sauna-bench-60-120", "sauna-bench", "Bancă saună 120×60", "Sauna bench 120×60", "Saunabank 120×60", 1.2, 0.6, 0.45),
    v("sauna-bench-50-180", "sauna-bench", "Bancă saună 180×50", "Sauna bench 180×50", "Saunabank 180×50", 1.8, 0.5, 0.45),
    v("sauna-bench-60-180", "sauna-bench", "Bancă saună 180×60", "Sauna bench 180×60", "Saunabank 180×60", 1.8, 0.6, 0.45),
    v("sauna-bench-set-180", "sauna-bench", "Bănci saună pe 2 niveluri 180", "Two-level sauna benches 180", "Saunabanken 2 niveaus 180", 1.8, 1.1, 1.35, {
      needsSolidWall: true,
      src: `${B0} §1.3: upper seat 0.95 (90–100), lower 0.45, upper bench to ceiling 1.10–1.20`,
    }),
  ],
  "sauna-heater": [
    v("sauna-heater-48", "sauna-heater", "Sobă saună electrică de perete", "Wall-mounted electric sauna heater", "Elektrische wandsaunakachel", 0.48, 0.31, 0.54, {
      safety: { front: 0.03, side: 0.05, floor: 0.1, above: 1.1 },
      needsSolidWall: true,
      src: `${B0} §1.3 (6 kW wall heater manual): room 5–8 m³, height ≥ 2.0 m; unknown heater → block placement (GEN-12)`,
    }),
  ],
  "sauna-rail": [
    v("sauna-rail-66", "sauna-rail", "Balustradă de protecție sobă", "Heater guard rail", "Kachelbeschermrek", 0.66, 0.42, 0.8, {
      needsSolidWall: true,
      src: `${B0} §1.3: around the heater, open to the wall, keeps the heater's own distances`,
    }),
  ],
  "sauna-backrest": [
    v("sauna-backrest-120", "sauna-backrest", "Spătar saună 120", "Sauna backrest 120", "Sauna-rugleuning 120", 1.2, 0.1, 0.3, {
      needsSolidWall: true,
      src: `${B0} §1.3 (est.): on the wall, bottom ~0.10 above the bench seat`,
    }),
  ],
  // ---- 3.15 summer kitchen (oak fronts, stone top 30 mm, generic grill)
  "kitchen-counter": [
    v("kitchen-counter-60", "kitchen-counter", "Corp bucătărie 60", "Kitchen base unit 60", "Keukenonderkast 60", 0.6, 0.6, 0.9, {
      use: 1.0,
      src: `${B0} §1.2: aisle ≥ 1.00 in front (KIT-01)`,
    }),
    v("kitchen-counter-80", "kitchen-counter", "Corp bucătărie 80", "Kitchen base unit 80", "Keukenonderkast 80", 0.8, 0.6, 0.9, {
      use: 1.0,
      src: `${B0} §1.2: aisle ≥ 1.00 in front (KIT-01)`,
    }),
  ],
  "kitchen-sink": [
    v("kitchen-sink-80", "kitchen-sink", "Corp chiuvetă 80", "Sink unit 80", "Spoelkast 80", 0.8, 0.6, 1.16, {
      use: 1.0,
      src: `${B0} §1.2: aisle ≥ 1.00 (KIT-01), counter ≥ 0.60 beside it (KIT-04); h 1.16 = tap, counter top 0.90`,
    }),
  ],
  grill: [
    v("grill-gas-126", "grill", "Grătar pe gaz 3 arzătoare", "Gas grill, 3 burners", "Gasbarbecue, 3 branders", 1.26, 0.61, 1.16, {
      safety: { front: 0.61, side: 0.61, back: 0.61, above: 0.61 },
      underRoof: false,
      use: 1.0,
      src: `${B0} §0 #2, §1.2 (grill manuals): 61 cm from combustibles on all sides and above; never under a timber roof or overhang`,
    }),
  ],
  // ---- 3.15 workshop / shed
  workbench: [
    v("workbench-120", "workbench", "Banc de lucru 120", "Workbench 120", "Werkbank 120", 1.2, 0.6, 0.84, {
      use: 0.9,
      src: `${B0} §1.4: 0.90 free in front (est.); 4 drawers`,
    }),
    v("workbench-170", "workbench", "Banc de lucru 170", "Workbench 170", "Werkbank 170", 1.7, 0.6, 0.84, {
      use: 0.9,
      src: `${B0} §1.4: 0.90 free in front (est.)`,
    }),
  ],
  shelving: [
    v("shelving-steel-85", "shelving", "Raft metalic 85", "Steel shelving 85", "Stalen stellingkast 85", 0.85, 0.55, 1.9, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.4: aisle ≥ 0.60, comfort 0.80 (STO-01); anchored to the wall (GEN-13)`,
    }),
    v("shelving-wood-89", "shelving", "Raft din lemn 89", "Wood shelving 89", "Houten stellingkast 89", 0.89, 0.5, 1.79, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.4: aisle ≥ 0.60, comfort 0.80 (STO-01); anchored to the wall (GEN-13)`,
    }),
  ],
  pegboard: [
    v("pegboard-120", "pegboard", "Panou perforat pentru scule", "Pegboard tool wall", "Gereedschapswand", 1.2, 0.05, 0.8, {
      mountY: 1.0,
      needsSolidWall: true,
      src: `${B0} §1.4 (est.): hung at 1.00 above the floor, above the workbench, solid wall`,
    }),
  ],
  "tool-cabinet": [
    v("tool-cabinet-70", "tool-cabinet", "Dulap de scule pe roți", "Rolling tool cabinet", "Gereedschapswagen", 0.7, 0.45, 0.9, {
      use: 0.85,
      src: `${B0} §1.4: drawer depth + 0.40 in front (GEN-15)`,
    }),
  ],
  // ---- 3.15 garden office
  desk: [
    v("desk-120", "desk", "Birou 120×60", "Desk 120×60", "Bureau 120×60", 1.2, 0.6, 0.74, {
      use: 0.8,
      src: `${B0} §1.5: ≥ 0.80 free behind the desk edge for the chair, comfort 1.00 (OFF-02); 120×60 = minimum`,
    }),
    v("desk-160", "desk", "Birou 160×80", "Desk 160×80", "Bureau 160×80", 1.6, 0.8, 0.74, {
      use: 0.8,
      src: `${B0} §1.5: ≥ 0.80 free behind the desk edge for the chair, comfort 1.00 (OFF-02)`,
    }),
  ],
  "office-chair": [
    v("office-chair-65", "office-chair", "Scaun de birou", "Office chair", "Bureaustoel", 0.66, 0.63, 1.0, {
      src: `${B0} §1.5 (est.): stays inside the desk zone; 5-star base Ø 0.69`,
    }),
  ],
  monitor: [
    v("monitor-27", "monitor", "Monitor 27″", "Monitor 27″", "Monitor 27″", 0.61, 0.2, 0.45, {
      mountY: 0.74,
      src: `${B0} §1.5 (est.): stands on the desk top (0.74); window at 90° to the screen (OFF-03)`,
    }),
  ],
  "drawer-unit": [
    v("drawer-unit-42", "drawer-unit", "Corp cu sertare pe roți", "Mobile drawer unit", "Ladeblok op wielen", 0.42, 0.55, 0.57, {
      use: 0.9,
      src: `${B0} §1.5: drawer depth + 0.40 in front (GEN-15)`,
    }),
  ],
  // ---- 3.16 bathroom (B0 §1.6, Neufert p. 160–161): generic shapes
  toilet: [
    v("wc-wall-40", "toilet", "Vas WC suspendat cu rezervor încastrat", "Wall-hung WC with concealed cistern", "Hangtoilet met inbouwreservoir", 0.4, 0.6, 1.14, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.6: free ≥ 0.60 in front (BTH-01); R1b §3.5: WC with cistern in the wall 40×60`,
    }),
  ],
  "toilet-raised": [
    v("wc-wall-raised-40", "toilet-raised", "Vas WC suspendat înălțat (șezut 48)", "Raised wall-hung WC (seat 48)", "Verhoogd hangtoilet (zit 48)", 0.4, 0.6, 1.14, {
      use: 0.6,
      needsSolidWall: true,
      src: `R1b BTH-09: WC seat 48 cm; ${B0} §1.6`,
    }),
  ],
  vanity: [
    v("vanity-60", "vanity", "Lavoar cu mobilier 60", "Washbasin with cabinet 60", "Wastafelmeubel 60", 0.6, 0.46, 1.02, {
      use: 0.6,
      src: `${B0} §1.6: rim 0.85, free ≥ 0.60 in front (BTH-03)`,
    }),
    v("vanity-80", "vanity", "Lavoar cu mobilier 80", "Washbasin with cabinet 80", "Wastafelmeubel 80", 0.8, 0.5, 1.02, {
      use: 0.6,
      src: `${B0} §1.6: rim 0.85, free ≥ 0.60 in front (BTH-03)`,
    }),
    v("vanity-100", "vanity", "Lavoar cu mobilier 100", "Washbasin with cabinet 100", "Wastafelmeubel 100", 1.0, 0.5, 1.02, {
      use: 0.6,
      src: `${B0} §1.6: rim 0.85, free ≥ 0.60 in front (BTH-03)`,
    }),
  ],
  "basin-low": [
    v("basin-low-100", "basin-low", "Lavoar accesibil, liber dedesubt", "Accessible washbasin, open below", "Aangepaste wastafel, onderrijdbaar", 1.0, 0.5, 0.87, {
      use: 0.75,
      needsSolidWall: true,
      src: "R1b BTH-03/BTH-09 (est.): rim 0.70 as in the 5.06 layout, knees free",
    }),
  ],
  mirror: [
    v("mirror-60", "mirror", "Oglindă 60×80", "Mirror 60×80", "Spiegel 60×80", 0.6, 0.03, 0.8, {
      mountY: 1.05,
      needsSolidWall: true,
      src: `${B0} §1.6 (est.): above the basin`,
    }),
  ],
  shower: [
    v("shower-90x80", "shower", "Duș 90×80 cu paravan", "Shower 90×80 with screen", "Douche 90×80 met wand", 0.9, 0.8, 2.1, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.6: entered over its long side; screen on the right`,
    }),
    v("shower-80x80", "shower", "Duș 80×80 cu paravan", "Shower 80×80 with screen", "Douche 80×80 met wand", 0.8, 0.8, 2.1, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.6: tray ≥ 80×80 (BTH-04), entry ≥ 0.60; screen on the right`,
    }),
    v("shower-90x90", "shower", "Duș 90×90 cu paravan", "Shower 90×90 with screen", "Douche 90×90 met wand", 0.9, 0.9, 2.1, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.6: tray 90×90, entry ≥ 0.60; screen on the right`,
    }),
  ],
  "shower-left": [
    v("shower-90x80-left", "shower-left", "Duș 90×80, paravan stânga", "Shower 90×80, screen left", "Douche 90×80, wand links", 0.9, 0.8, 2.1, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.6: entered over its long side, for the bathroom beside a hall (halfBathLayouts.ts)`,
    }),
    v("shower-80x90-left", "shower-left", "Duș 80×90, paravan stânga", "Shower 80×90, screen left", "Douche 80×90, wand links", 0.8, 0.9, 2.1, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.6: mirrored version for a right-hand corner`,
    }),
    v("shower-80x80-left", "shower-left", "Duș 80×80, paravan stânga", "Shower 80×80, screen left", "Douche 80×80, wand links", 0.8, 0.8, 2.1, {
      use: 0.6,
      needsSolidWall: true,
      src: `${B0} §1.6: the 80×80 tray mirrored, for the bathroom behind a hall (halfBathLayouts.ts)`,
    }),
  ],
  "shower-rollin": [
    v("shower-120-rollin", "shower-rollin", "Duș accesibil 120×120", "Roll-in shower 120×120", "Inrijdouche 120×120", 1.2, 1.2, 2.1, {
      use: 0.75,
      needsSolidWall: true,
      src: "R1b BTH-09 (est.): flush floor, fold-down seat, grab bar",
    }),
  ],
  "sauna-door": [
    v("sauna-door-70", "sauna-door", "Ușă saună din sticlă 70×190", "Glass sauna door 70×190", "Glazen saunadeur 70×190", 0.7, 0.14, 1.9, {
      use: 0.7,
      src: `${B0} §1.3 (est.): opens outward, swing zone outside the cabin; frame 70×190, handle on the swing side (+Z)`,
    }),
  ],
  ...P2_VARIANTS,
  ...E1_VARIANTS,
  ...BUSINESS_VARIANTS,
};

/** layout label (lower case, exact) → furniture type. Other labels keep the old kit path. */
export const LABEL_TO_TYPE: Record<string, FurnitureType> = {
  "single bed": "bed",
  "double bed": "bed",
  nightstand: "nightstand",
  wardrobe: "wardrobe",
  fridge: "fridge",
  washer: "washer",
  bookshelf: "bookshelf",
  "dining table": "dining-table",
  chair: "chair",
  "bar stool": "stool",
  // 3.15 annex kit: 5.12 preset labels + the shared tags
  "sauna bench": "sauna-bench",
  "sauna-bench": "sauna-bench",
  "sauna heater": "sauna-heater",
  "sauna-heater": "sauna-heater",
  "heater guard rail": "sauna-rail",
  "sauna backrest": "sauna-backrest",
  "sauna door": "sauna-door",
  "kitchen counter": "kitchen-counter",
  "kitchen-counter": "kitchen-counter",
  "sink cabinet": "kitchen-sink",
  "sink unit": "kitchen-sink",
  "under-counter fridge": "fridge",
  "gas grill": "grill",
  "bbq grill": "grill",
  grill: "grill",
  workbench: "workbench",
  shelving: "shelving",
  "steel shelving": "shelving",
  "wood shelving": "shelving",
  "tool wall": "pegboard",
  "tool-wall": "pegboard",
  pegboard: "pegboard",
  "tool cabinet": "tool-cabinet",
  desk: "desk",
  "office desk": "desk",
  "office chair": "office-chair",
  "office-chair": "office-chair",
  monitor: "monitor",
  "drawer unit": "drawer-unit",
  // 3.16 bathroom
  toilet: "toilet",
  wc: "toilet",
  "raised toilet": "toilet-raised",
  vanity: "vanity",
  washbasin: "vanity",
  "low vanity": "basin-low",
  mirror: "mirror",
  shower: "shower",
  "rain shower": "shower-left",
  "roll-in shower": "shower-rollin",
  ...P2_LABELS,
  ...E1_LABELS,
  ...BUSINESS_LABELS,
};

/** variant used when a label comes without a slot size */
export const LABEL_DEFAULT: Record<string, string> = {
  "single bed": "bed-single-90",
  "double bed": "bed-double-140",
  nightstand: "nightstand-45",
  "dining table": "table-4-120",
  "sauna bench": "sauna-bench-50-180",
  "sauna-bench": "sauna-bench-50-180",
  "kitchen counter": "kitchen-counter-60",
  "kitchen-counter": "kitchen-counter-60",
  workbench: "workbench-120",
  shelving: "shelving-wood-89",
  desk: "desk-120",
  "office desk": "desk-120",
  vanity: "vanity-80",
  washbasin: "vanity-60",
  shower: "shower-90x90",
  ...P2_DEFAULTS,
  ...E1_DEFAULTS,
};

export function variantsForLabel(label: string): FurnitureVariant[] {
  const type = LABEL_TO_TYPE[label.toLowerCase()];
  return type ? FURNITURE_VARIANTS[type] : [];
}

export function variantById(id: string): FurnitureVariant | undefined {
  for (const list of Object.values(FURNITURE_VARIANTS)) {
    const hit = list.find((x) => x.id === id);
    if (hit) return hit;
  }
  return undefined;
}
