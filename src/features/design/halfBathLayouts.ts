/**
 * Half-module bathroom (Costin, 26 Dec 2026): one 3 × 3 m module split by an
 * inner wall into a small hall with a wardrobe (100 cm) and a compact bathroom
 * (140 cm). The bathroom door opens into the hall and the hall opens to the
 * living room or the kitchen, so the bathroom may stand against the kitchen
 * (one wet wall) without a bathroom door in the kitchen.
 *
 * As drawn here: hall west, bathroom east, entrance in the south wall. The room
 * turns and mirrors it like every other layout (layoutRotation.ts).
 *
 * Measures, cm (R14 = docs/research/2026-12-12-R14-principii-amplasare-camere.md, R1b
 * = docs/research/2026-12-02-R1b-neufert-page-refs.md; N = Neufert page):
 *  - hall 100 wide: passage ≥ 90 (N p. 147); entrance door 90;
 *  - bathroom door 80 clear: ≥ 70 (N p. 113);
 *  - shower 80 × 90 on the short wall, the one that can be shared with the
 *    kitchen: ≥ 80 × 80 (N p. 160), 60–75 free in front (N p. 161); the 60 cm
 *    left beside it stay free;
 *  - WC axis 45 from the wall: ≥ 40 (N p. 160); 80 free in front: ≥ 75 (N p. 161);
 *  - basin 60 wide, 94 free in front: ≥ 60 wide, 60–75 in front (N p. 161);
 *  - wardrobe 100 × 60: 55–65 deep, 100 per person (N p. 159).
 * Under the book: the bathroom is 140 × 250, a shower room is ≥ 160 × 200
 * (N p. 161). It is longer and larger (3.5 against 3.2 m²) but 20 narrower, so
 * the layout says so (`note`).
 * The inner wall is 10 cm; its build-up and price are not decided yet.
 */
import type { FurnitureItem, LayoutPreset } from "./layouts";

export const HALF_BATH_ID = "half-hall";
/** Walls and door leaf of a module that is split in two: part of the building, not furniture. */
export const INNER_WALL = "Partition Wall";
export const INNER_DOOR = "Inner Door";

const WALL = { height: 2.7, color: "#F0EDE5" };
const DOOR_HEAD = 2.05;

export const HALF_BATH_PRESETS: LayoutPreset[] = [{
  id: HALF_BATH_ID,
  label: "Compact Bathroom + Hall",
  description: "Small hall with a wardrobe, then a door to the shower, basin and WC",
  name: { ro: "Baie compactă + hol", en: "Compact Bathroom + Hall", nl: "Compacte badkamer + hal" },
  about: {
    ro: "Hol mic cu dulap, apoi ușă spre duș, lavoar și WC. Baia poate sta lângă bucătărie.",
    en: "Small hall with a wardrobe, then a door to the shower, basin and WC. The bathroom can stand next to the kitchen.",
    nl: "Kleine hal met kast, dan een deur naar douche, wastafel en toilet. De badkamer mag naast de keuken liggen.",
  },
  note: {
    ro: "Baia are 1,40 m lățime (recomandat 1,60 m), dar 2,50 m lungime: 3,5 m².",
    en: "The bathroom is 1.40 m wide (1.60 m is recommended) but 2.50 m long: 3.5 m².",
    nl: "De badkamer is 1,40 m breed (1,60 m is aanbevolen) maar 2,50 m lang: 3,5 m².",
  },
  tier: "free",
  byChoice: true,
  needsSolidWall: ["north", "south", "east"],
  doorSide: "south",
  door: { position: "left", swing: "in", hinge: "left" },
  furniture: [
    { id: "wall-n", label: INNER_WALL, x: 1.25, z: 0.25, width: 0.1, ...WALL, depth: 0.7 },
    { id: "wall-s", label: INNER_WALL, x: 1.25, z: 1.75, width: 0.1, ...WALL, depth: 1.0 },
    { id: "wall-top", label: INNER_WALL, x: 1.25, z: 0.95, width: 0.1, ...WALL, depth: 0.8, mountY: DOOR_HEAD, height: WALL.height - DOOR_HEAD },
    // drawn open, in front of the wardrobe; `facing` = the way it closes
    { id: "inner-door", label: INNER_DOOR, x: 0.45, z: 0.95, width: 0.8, depth: 0.04, height: DOOR_HEAD, color: "#C8A678", facing: "south" },
    { id: "wardrobe", label: "Wardrobe", x: 0.25, z: 0.25, width: 1.0, depth: 0.6, height: 2.2, color: "#A0926B" },
    { id: "toilet", label: "Toilet", x: 2.15, z: 0.5, width: 0.6, depth: 0.4, height: 1.14, color: "#F5F5F5", facing: "west" },
    { id: "vanity", label: "Vanity", x: 2.29, z: 1.2, width: 0.46, depth: 0.6, height: 0.85, color: "#E8E0D0", facing: "west" },
    { id: "mirror", label: "Mirror", x: 2.72, z: 1.2, width: 0.03, depth: 0.6, height: 0.6, color: "#B8D4E3", facing: "west", mountY: 1.05 },
    { id: "shower", label: "Rain Shower", x: 1.35, z: 1.85, width: 0.8, depth: 0.9, height: 2.1, color: "#D4E6F1", facing: "north" },
  ],
}];

/** A bathroom behind its own small hall: its entrance may be in the kitchen. */
export const hasOwnHall = (m: { moduleType: string | null; layoutPreset?: string }) =>
  m.moduleType === "bathroom" && m.layoutPreset === HALF_BATH_ID;

/** Floor under the inner wall (the doorway stays floor), m². */
export const INNER_WALL_AREA = 0.17;

export const isInnerWall = (label: string) => label === INNER_WALL;
export const isInnerDoor = (label: string) => label === INNER_DOOR;

/** Does the back corner of the piece, at its own right or left hand end (seen from above, front down), touch an inner wall? */
export function endAtInnerWall(f: FurnitureItem, items: FurnitureItem[], end: "right" | "left"): boolean {
  const [x0, x1, z0, z1] = [f.x, f.x + f.width, f.z, f.z + f.depth];
  const [right, left] = { south: [[x1, z0], [x0, z0]], north: [[x0, z1], [x1, z1]], east: [[x0, z0], [x0, z1]], west: [[x1, z1], [x1, z0]] }[f.facing ?? "south"];
  const [x, z] = end === "right" ? right : left;
  return items.some((w) => isInnerWall(w.label) && !w.mountY
    && x > w.x - 0.05 && x < w.x + w.width + 0.05 && z > w.z - 0.05 && z < w.z + w.depth + 0.05);
}

/** A mirrored room needs the shower with its screen on the other hand: the 80 × 80 model (furnitureVariants.ts), 10 cm less deep. */
function otherHand(f: FurnitureItem): FurnitureItem {
  const less = { south: { depth: f.depth - 0.1 }, north: { z: f.z + 0.1, depth: f.depth - 0.1 }, east: { width: f.width - 0.1 }, west: { x: f.x + 0.1, width: f.width - 0.1 } }[f.facing ?? "south"];
  return { ...f, label: "Shower", ...Object.fromEntries(Object.entries(less).map(([k, v]) => [k, Math.round(v * 1000) / 1000])) };
}

/**
 * A split module as it is built: inner walls end at the ceiling and the door
 * leaf under it (no lintel where the room is not higher than the door), and the
 * screen of the shower stands on its open side.
 */
export function fitInnerWalls(items: FurnitureItem[], ceilingM: number): FurnitureItem[] {
  if (!items.some((f) => isInnerWall(f.label))) return items;
  return items
    .map((f) => (f.label === "Rain Shower" && endAtInnerWall(f, items, "left") ? otherHand(f) : f))
    .filter((f) => !isInnerWall(f.label) || (f.mountY ?? 0) < ceilingM)
    .map((f) => (isInnerWall(f.label) || isInnerDoor(f.label)
      ? { ...f, height: Math.round(Math.min(f.height, ceilingM - (f.mountY ?? 0)) * 100) / 100 } : f));
}

export interface RoomPart { type: "bathroom" | "hallway"; x: number; z: number; width: number; depth: number; area: number }

/** The two rooms of a split module where they stand (module frame, m), from its placed furniture; null = one room. */
export function roomParts(items: FurnitureItem[]): RoomPart[] | null {
  const walls = items.filter((f) => isInnerWall(f.label));
  const wc = items.find((f) => /toilet/i.test(f.label));
  if (!walls.length || !wc) return null;
  const lo = 0.25, hi = 2.75;
  const x0 = Math.min(...walls.map((f) => f.x)), x1 = Math.max(...walls.map((f) => f.x + f.width));
  const z0 = Math.min(...walls.map((f) => f.z)), z1 = Math.max(...walls.map((f) => f.z + f.depth));
  const boxes = z1 - z0 > x1 - x0
    ? [{ x: lo, z: lo, width: x0 - lo, depth: hi - lo }, { x: x1, z: lo, width: hi - x1, depth: hi - lo }]
    : [{ x: lo, z: lo, width: hi - lo, depth: z0 - lo }, { x: lo, z: z1, width: hi - lo, depth: hi - z1 }];
  const cx = wc.x + wc.width / 2, cz = wc.z + wc.depth / 2;
  return boxes.map((b) => ({
    ...b,
    type: cx > b.x && cx < b.x + b.width && cz > b.z && cz < b.z + b.depth ? "bathroom" as const : "hallway" as const,
    area: Math.round(b.width * b.depth * 100) / 100,
  }));
}
