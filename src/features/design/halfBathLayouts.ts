/**
 * "Bathroom with Hall" (Costin, 26 Dec 2026): layouts of the ordinary bathroom,
 * one 3 × 3 m module split by an inner wall into a small hall (100 cm) and a
 * compact bathroom (140 cm). The bathroom is the same in all; the end of the
 * hall is fitted out in four ways: wardrobe, hooks and bench, shelves, drawers.
 * The bathroom door opens into the hall and the hall opens to the living room or
 * the kitchen, so the bathroom may stand against the kitchen (one wet wall)
 * without a bathroom door in the kitchen. A second family has the hall across the
 * whole front (FRONT_HALL_PRESETS, further down).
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
 *  - wardrobe 100 × 60: 55–65 deep, 100 per person (N p. 159);
 *  - coat rail 100: six hooks on 1 m (N p. 147); bench 40 deep, 45 high (as in
 *    the hallway layouts);
 *  - shelves 89 × 50: 40–60 deep (N p. 162);
 *  - chest of drawers 80 × 41: 40 for the drawer + standing room in front.
 * Under the book: the bathroom is 140 × 250, a shower room is ≥ 160 × 200
 * (N p. 161). It is longer and larger (3.5 against 3.2 m²) but 20 narrower, so
 * the layout says so (`note`).
 * The inner wall is 10 cm; its build-up and price are not decided yet.
 */
import type { FurnitureItem, LayoutPreset } from "./layouts";


/** Walls and door leaf of a module that is split in two: part of the building, not furniture. */
export const INNER_WALL = "Partition Wall";
export const INNER_DOOR = "Inner Door";

const WALL = { height: 2.7, color: "#F0EDE5" };
const DOOR_HEAD = 2.05;

type Texts = { ro: string; en: string; nl: string };

const MIRROR = { id: "mirror", label: "Mirror", height: 0.6, color: "#B8D4E3", mountY: 1.05 };
const TOILET = { id: "toilet", label: "Toilet", height: 1.14, color: "#F5F5F5" };
const VANITY = { id: "vanity", label: "Vanity", height: 0.85, color: "#E8E0D0" };
const SHOWER = { id: "shower", height: 2.1, color: "#D4E6F1" };

/** One layout: what stands at the end of the hall (x 0.25–1.25, z 0.25–0.90: behind the open bathroom door). */
const halfBath = (id: string, name: Texts, storage: Texts, fittings: FurnitureItem[], tall = false): LayoutPreset => ({
  id,
  label: name.en,
  description: `Small hall with ${storage.en}, then a door to the shower, basin and WC`,
  name,
  about: {
    ro: `Hol mic cu ${storage.ro}, apoi ușă spre duș, lavoar și WC. Baia poate sta lângă bucătărie.`,
    en: `Small hall with ${storage.en}, then a door to the shower, basin and WC. The bathroom can stand next to the kitchen.`,
    nl: `Kleine hal met ${storage.nl}, dan een deur naar douche, wastafel en toilet. De badkamer mag naast de keuken liggen.`,
  },
  note: {
    ro: "Baia are 1,40 m lățime (recomandat 1,60 m), dar 2,50 m lungime: 3,5 m².",
    en: "The bathroom is 1.40 m wide (1.60 m is recommended) but 2.50 m long: 3.5 m².",
    nl: "De badkamer is 1,40 m breed (1,60 m is aanbevolen) maar 2,50 m lang: 3,5 m².",
  },
  tier: "free",
  byChoice: true,
  // tall storage cannot stand beside a window in the hall's long wall
  needsSolidWall: ["north", "south", "east", ...(tall ? ["west" as const] : [])],
  doorSide: "south",
  door: { position: "left", swing: "in", hinge: "left" },
  furniture: [
    { id: "wall-n", label: INNER_WALL, x: 1.25, z: 0.25, width: 0.1, ...WALL, depth: 0.7 },
    { id: "wall-s", label: INNER_WALL, x: 1.25, z: 1.75, width: 0.1, ...WALL, depth: 1.0 },
    { id: "wall-top", label: INNER_WALL, x: 1.25, z: 0.95, width: 0.1, ...WALL, depth: 0.8, mountY: DOOR_HEAD, height: WALL.height - DOOR_HEAD },
    // drawn open, in front of the wardrobe; `facing` = the way it closes
    { id: "inner-door", label: INNER_DOOR, x: 0.45, z: 0.95, width: 0.8, depth: 0.04, height: DOOR_HEAD, color: "#C8A678", facing: "south" },
    ...fittings,
    { ...TOILET, x: 2.15, z: 0.5, width: 0.6, depth: 0.4, facing: "west" },
    { ...VANITY, x: 2.29, z: 1.2, width: 0.46, depth: 0.6, facing: "west" },
    { ...MIRROR, x: 2.72, z: 1.2, width: 0.03, depth: 0.6, facing: "west" },
    { ...SHOWER, label: "Rain Shower", x: 1.35, z: 1.85, width: 0.8, depth: 0.9, facing: "north" },
  ],
});

export const HALF_BATH_PRESETS: LayoutPreset[] = [
  halfBath("half-hall",
    { ro: "Baie cu hol · dulap", en: "Bathroom with Hall · Wardrobe", nl: "Badkamer met hal · kast" },
    { ro: "dulap închis", en: "a closed wardrobe", nl: "een gesloten kast" },
    [{ id: "wardrobe", label: "Wardrobe", x: 0.25, z: 0.25, width: 1.0, depth: 0.6, height: 2.2, color: "#A0926B" }], true),
  halfBath("half-hall-hooks",
    { ro: "Baie cu hol · cuiere", en: "Bathroom with Hall · Coat Hooks", nl: "Badkamer met hal · kapstok" },
    { ro: "cuiere deschise și bancă pentru încălțat", en: "open coat hooks and a shoe bench", nl: "open kapstok en schoenenbank" },
    [
      { id: "coat-rack", label: "Coat Rack", x: 0.25, z: 0.25, width: 1.0, depth: 0.08, height: 0.25, color: "#8B7355", mountY: 1.6 },
      { id: "shoe-bench", label: "Shoe Bench", x: 0.25, z: 0.25, width: 1.0, depth: 0.4, height: 0.45, color: "#D4A76A" },
    ]),
  halfBath("half-hall-shelves",
    { ro: "Baie cu hol · rafturi", en: "Bathroom with Hall · Shelves", nl: "Badkamer met hal · planken" },
    { ro: "rafturi deschise pentru prosoape și cutii", en: "open shelves for towels and boxes", nl: "open planken voor handdoeken en dozen" },
    [{ id: "shelves", label: "Wood Shelving", x: 0.3, z: 0.25, width: 0.89, depth: 0.5, height: 1.79, color: "#C8A678" }], true),
  halfBath("half-hall-drawers",
    { ro: "Baie cu hol · sertare", en: "Bathroom with Hall · Drawers", nl: "Badkamer met hal · laden" },
    { ro: "comodă cu sertare și cuier pentru jachete deasupra", en: "a chest of drawers and hooks for jackets above it", nl: "een ladekast en haken voor jassen erboven" },
    [
      { id: "coat-rack", label: "Coat Rack", x: 0.35, z: 0.25, width: 0.8, depth: 0.08, height: 0.25, color: "#8B7355", mountY: 1.75 },
      { id: "sideboard", label: "Sideboard", x: 0.35, z: 0.25, width: 0.8, depth: 0.412, height: 0.8, color: "#A0926B" },
    ]),
];

/**
 * The same split turned a quarter (Costin, 26 Dec 2026): the hall takes the whole
 * front (250 × 100) and keeps the bathroom (250 × 140) away from the room it opens
 * to. Door in the middle, storage at both ends, bathroom at the back.
 *
 * As drawn here: hall south, bathroom north, both doors in the middle. Measures, cm:
 *  - hall 100 deep, the least for a hall (N p. 148); no storage along its long
 *    walls, only at the ends: 130 stays free between two wardrobes;
 *  - no door opens into the hall (it would need 140, both doors 240: N p. 148).
 *    The entrance opens into the room in front, the bathroom door into the bathroom:
 *    its leaf turns in front of the basin (94 free there) and does not reach the
 *    shower, its 60 cm in front, or the WC;
 *  - shower, basin, WC on the back wall, which a kitchen behind it can share (N p. 160);
 *  - shower 80 × 80: the least (N p. 160), 60 free in front (N p. 161: 60–75);
 *  - basin 60 wide, 94 free in front; WC axis 40 from the wall: the least (N p. 160), 80 free in front.
 * Under the book: 140 deep, a shower room is ≥ 160 × 200 (N p. 161).
 * A window stands only in the back wall: the inner wall meets the middle of the two others.
 */
const frontHall = (id: string, name: Texts, storage: Texts, fittings: FurnitureItem[]): LayoutPreset => ({
  id,
  label: name.en,
  description: `Hall across the front with ${storage.en}; shower, basin and WC behind it`,
  name,
  about: {
    ro: `Hol pe toată lățimea, cu ușa la mijloc și ${storage.ro}; baia e în spate. Holul desparte baia de camera din față; camerele din stânga și din dreapta ating tot peretele băii.`,
    en: `Hall across the whole front, door in the middle and ${storage.en}; the bathroom is behind it. The hall separates the bathroom from the room in front; rooms to the left and right still touch the bathroom wall.`,
    nl: `Hal over de hele voorkant, deur in het midden en ${storage.nl}; de badkamer ligt erachter. De hal scheidt de badkamer van de kamer ervoor; kamers links en rechts grenzen nog aan de badkamermuur.`,
  },
  note: {
    ro: "Baia are 1,40 m adâncime (recomandat 1,60 m), dar 2,50 m lățime: 3,5 m². Fără fereastră în spate are nevoie de ventilație mecanică.",
    en: "The bathroom is 1.40 m deep (1.60 m is recommended) but 2.50 m wide: 3.5 m². Without a window at the back it needs mechanical ventilation.",
    nl: "De badkamer is 1,40 m diep (1,60 m is aanbevolen) maar 2,50 m breed: 3,5 m². Zonder raam aan de achterkant is mechanische ventilatie nodig.",
  },
  tier: "free",
  byChoice: true,
  needsSolidWall: ["north", "south", "east", "west"],
  doorSide: "south",
  door: { position: "center", swing: "out" },
  furniture: [
    { id: "wall-w", label: INNER_WALL, x: 0.25, z: 1.65, width: 0.85, depth: 0.1, ...WALL },
    { id: "wall-e", label: INNER_WALL, x: 1.9, z: 1.65, width: 0.85, depth: 0.1, ...WALL },
    { id: "wall-top", label: INNER_WALL, x: 1.1, z: 1.65, width: 0.8, depth: 0.1, ...WALL, mountY: DOOR_HEAD, height: WALL.height - DOOR_HEAD },
    // drawn open, between the basin and the WC; `facing` = the way it closes
    { id: "inner-door", label: INNER_DOOR, x: 1.86, z: 0.85, width: 0.04, depth: 0.8, height: DOOR_HEAD, color: "#C8A678", facing: "west" },
    ...fittings,
    { ...SHOWER, label: "Shower", x: 0.25, z: 0.25, width: 0.8, depth: 0.8, facing: "south" },
    { ...VANITY, x: 1.2, z: 0.25, width: 0.6, depth: 0.46, facing: "south" },
    { ...MIRROR, x: 1.2, z: 0.25, width: 0.6, depth: 0.03, facing: "south" },
    { ...TOILET, x: 2.15, z: 0.25, width: 0.4, depth: 0.6, facing: "south" },
  ],
});

const WARDROBE = { label: "Wardrobe", z: 1.75, width: 0.6, depth: 1.0, height: 2.2, color: "#A0926B" };

export const FRONT_HALL_PRESETS: LayoutPreset[] = [
  frontHall("front-hall-wardrobes",
    { ro: "Baie în spatele holului · două dulapuri", en: "Bathroom behind a Hall · Two Wardrobes", nl: "Badkamer achter een hal · twee kasten" },
    { ro: "câte un dulap închis la fiecare capăt", en: "a closed wardrobe at each end", nl: "aan elk eind een gesloten kast" },
    [
      { ...WARDROBE, id: "wardrobe-w", x: 0.25, facing: "east" },
      { ...WARDROBE, id: "wardrobe-e", x: 2.15, facing: "west" },
    ]),
  frontHall("front-hall-hooks",
    { ro: "Baie în spatele holului · dulap și cuiere", en: "Bathroom behind a Hall · Wardrobe and Hooks", nl: "Badkamer achter een hal · kast en kapstok" },
    { ro: "un dulap închis la un capăt, cuiere și bancă la celălalt", en: "a closed wardrobe at one end, hooks and a shoe bench at the other", nl: "aan het ene eind een gesloten kast, aan het andere een kapstok en schoenenbank" },
    [
      { ...WARDROBE, id: "wardrobe", x: 0.25, facing: "east" },
      { id: "coat-rack", label: "Coat Rack", x: 2.67, z: 1.75, width: 0.08, depth: 1.0, height: 0.25, color: "#8B7355", mountY: 1.6, facing: "west" },
      { id: "shoe-bench", label: "Shoe Bench", x: 2.35, z: 1.75, width: 0.4, depth: 1.0, height: 0.45, color: "#D4A76A", facing: "west" },
    ]),
  frontHall("front-hall-drawers",
    { ro: "Baie în spatele holului · rafturi și sertare", en: "Bathroom behind a Hall · Shelves and Drawers", nl: "Badkamer achter een hal · planken en laden" },
    { ro: "rafturi deschise la un capăt, comodă cu sertare și cuier deasupra la celălalt", en: "open shelves at one end, a chest of drawers with hooks above it at the other", nl: "aan het ene eind open planken, aan het andere een ladekast met haken erboven" },
    [
      { id: "shelves", label: "Wood Shelving", x: 0.25, z: 1.8, width: 0.5, depth: 0.89, height: 1.79, color: "#C8A678", facing: "east" },
      { id: "coat-rack", label: "Coat Rack", x: 2.67, z: 1.85, width: 0.08, depth: 0.8, height: 0.25, color: "#8B7355", mountY: 1.75, facing: "west" },
      { id: "sideboard", label: "Sideboard", x: 2.338, z: 1.85, width: 0.412, depth: 0.8, height: 0.8, color: "#A0926B", facing: "west" },
    ]),
];

const FRONT = new Set(FRONT_HALL_PRESETS.map((p) => p.id));
const OWN_HALL = new Set([...HALF_BATH_PRESETS.map((p) => p.id), ...FRONT]);

/** A bathroom behind its own small hall: its entrance may be in the kitchen. */
export const hasOwnHall = (m: { moduleType: string | null; layoutPreset?: string }) =>
  m.moduleType === "bathroom" && !!m.layoutPreset && OWN_HALL.has(m.layoutPreset);

/** Is its hall across the front, with the bathroom behind it? */
export const isFrontHall = (layoutPreset: string | undefined) => !!layoutPreset && FRONT.has(layoutPreset);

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

/** Does the shower stand with its right hand end (where the "Shower" models have their screen) in a corner of the module? */
function rightEndInCorner(f: FurnitureItem): boolean {
  const near = (v: number) => v < 0.26 || v > 2.74;
  return { south: near(f.x + f.width), north: near(f.x), east: near(f.z), west: near(f.z + f.depth) }[f.facing ?? "south"];
}

/** A mirrored room needs the shower with its screen on the other hand (furnitureVariants.ts): from 80 × 90 to the 80 × 80 model, 10 cm less deep; the 80 × 80 has both. */
function otherHand(f: FurnitureItem): FurnitureItem {
  if (f.label === "Shower") return { ...f, label: "Rain Shower" };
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
    .map((f) => ((f.label === "Rain Shower" && endAtInnerWall(f, items, "left")) || (f.label === "Shower" && rightEndInCorner(f)) ? otherHand(f) : f))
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
