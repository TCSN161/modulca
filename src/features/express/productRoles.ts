/**
 * 8.05: what each catalog product is for in an Express house, and how many the
 * house needs. One product is picked per role; products without a role here are
 * never picked automatically (part of the finish level, or bought per project).
 */
export type ProductRole =
  | "floor-dry" | "floor-wet" | "worktop"
  | "sofa" | "dining-table" | "dining-chairs" | "bench" | "tv-unit" | "shelving" | "chest"
  | "bed" | "curtains" | "blanket" | "rug" | "runner"
  | "pendant" | "floor-lamp" | "wall-lamp" | "mirror" | "wall-decor" | "stove" | "basin";

export const PRODUCT_ROLES: Record<string, ProductRole> = {
  "fin-01": "floor-dry", "trd-01": "floor-dry", "trd-02": "floor-dry",
  "fin-08": "floor-wet", "fin-09": "floor-wet", "trd-04": "floor-wet",
  "fin-12": "worktop", "trd-06": "worktop",
  "fur-01": "sofa", "fur-12": "tv-unit", "fur-05": "shelving", "trd-15": "chest",
  "fur-09": "dining-table", "trd-16": "dining-table", "fur-08": "dining-chairs", "trd-17": "bench",
  "fur-10": "bed", "trd-14": "bed", "fur-03": "curtains", "trd-13": "blanket",
  "fur-02": "rug", "trd-11": "rug", "trd-12": "runner",
  "fur-06": "pendant", "trd-09": "pendant", "fur-11": "floor-lamp", "trd-10": "wall-lamp",
  "fur-07": "mirror", "trd-07": "wall-decor", "trd-08": "stove", "trd-18": "basin",
};

/** Rooms with a hard, washable floor; every other closed room gets the warm floor. */
export const WET_ROOMS = ["bathroom", "kitchen", "storage"];
export const DRY_ROOMS = ["living", "bedroom", "hallway", "office"];

/** Kitchen worktop of the standard L-shaped layout, running metres. */
const WORKTOP_M = 3;
/** The 160 × 90 table seats six; chairs are sold in sets of two. */
const CHAIR_SETS = 3;

/** Pieces (or floor coverages) the house needs. 0 = the house has no room for it. */
export function quantityFor(role: ProductRole, rooms: string[]): number {
  const n = (type: string) => rooms.filter((r) => r === type).length;
  const has = (type: string) => (n(type) > 0 ? 1 : 0);
  switch (role) {
    case "bed": case "wall-lamp": case "blanket": return n("bedroom");
    case "curtains": return n("bedroom") + has("living");
    case "mirror": case "basin": return n("bathroom");
    case "dining-chairs": return has("kitchen") * CHAIR_SETS;
    case "bench": return has("kitchen") * 2; // one on each side of the table
    case "pendant": return has("kitchen") + has("living"); // over the worktop and over the table
    case "worktop": return has("kitchen") * WORKTOP_M;
    case "floor-dry": return DRY_ROOMS.some((r) => n(r) > 0) ? 1 : 0;
    case "floor-wet": return WET_ROOMS.some((r) => n(r) > 0) ? 1 : 0;
    case "dining-table": case "runner": return has("kitchen");
    default: return has("living"); // sofa, TV unit, rug, shelving, chest, floor lamp, decor, stove
  }
}
