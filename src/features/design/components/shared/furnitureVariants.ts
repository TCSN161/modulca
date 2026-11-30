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
 * Sources: docs/research/blender-3d/3.11/build_bedroom.py, 3.12/build_variants.py.
 */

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
  | "stool";

export interface FurnitureVariant {
  id: string;
  type: FurnitureType;
  label: Record<Locale, string>;
  /** real bbox in metres, model frame (w = x, d = z incl. handles, h = y) */
  w: number;
  d: number;
  h: number;
  glb: string;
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
): FurnitureVariant => ({ id, type, label: { ro, en, nl }, w, d, h, glb: `${R}${id}.glb` });

/** type → variants, smallest first */
export const FURNITURE_VARIANTS: Record<FurnitureType, FurnitureVariant[]> = {
  bed: [
    v("bed-single-80", "bed", "Pat single 80×200", "Single bed 80×200", "Eenpersoonsbed 80×200", 0.8, 2.0, 0.85),
    v("bed-single-90", "bed", "Pat single 90×200", "Single bed 90×200", "Eenpersoonsbed 90×200", 0.9, 2.0, 0.85),
    v("bed-double-140", "bed", "Pat dublu 140×200", "Double bed 140×200", "Tweepersoonsbed 140×200", 1.4, 2.0, 0.95),
    v("bed-double-160", "bed", "Pat dublu 160×200", "Double bed 160×200", "Tweepersoonsbed 160×200", 1.6, 2.0, 0.95),
  ],
  nightstand: [
    v("nightstand-40", "nightstand", "Noptieră mică", "Small nightstand", "Klein nachtkastje", 0.4, 0.35, 0.45),
    v("nightstand-45", "nightstand", "Noptieră", "Nightstand", "Nachtkastje", 0.45, 0.4, 0.5),
    v("nightstand-55", "nightstand", "Noptieră mare", "Large nightstand", "Groot nachtkastje", 0.55, 0.4, 0.55),
  ],
  wardrobe: [v("wardrobe-80", "wardrobe", "Dulap 2 uși 80", "Wardrobe 2-door 80", "Kledingkast 2-deurs 80", 0.8, 0.51, 2.2)],
  fridge: [v("fridge-60", "fridge", "Frigider 60", "Fridge 60", "Koelkast 60", 0.6, 0.625, 1.85)],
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
};

/** variant used when a label comes without a slot size */
export const LABEL_DEFAULT: Record<string, string> = {
  "single bed": "bed-single-90",
  "double bed": "bed-double-140",
  nightstand: "nightstand-45",
  "dining table": "table-4-120",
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
