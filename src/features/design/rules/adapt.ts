/**
 * Adapter: today's single-module presets (meters, module coords, labels)
 * → checker input (cm, room-interior coords, tags).
 *
 * Default room = one standalone module as the store's smart defaults build it
 * (store.ts computeWallConfigs): interior 250 × 250, ceiling 270, a 90 cm door
 * centred in the south wall swinging in (the contract of layouts.overlap.test),
 * windows on every other exterior wall for bedroom / living / office / kitchen,
 * one north window for the bathroom, none for storage / hallway, terrace open on
 * all sides. Window glass = 70 % of the 3 m wall (module3d.tsx) → interior
 * 20–230 cm, sill 90, head 210.
 */
import { INTERIOR_MIN, type Facing, type FurnitureItem } from "../layouts";
import type { ItemTag, Opening, RoomInput, RoomType, RuleItem, Vec2 } from "./types";

export const MODULE_INTERIOR = 250;
export const CEILING = 270;
export const DOOR = { width: 90, head: 210 };
export const WINDOW = { from: 20, to: 230, sill: 90, head: 210 };

/** Label → tags. Order matters only for readability; all matches are merged. */
const TAG_RULES: [RegExp, ItemTag[]][] = [
  [/\b(bed|daybed)\b/i, ["bed"]],
  [/wardrobe/i, ["wardrobe"]],
  [/desk/i, ["desk"]],
  [/\b(chair|stool)\b/i, ["seat"]],
  [/\btable\b/i, ["table"]],
  [/sofa/i, ["sofa"]],
  [/\b(tv|screen)\b/i, ["tv"]],
  [/fridge/i, ["fridge", "fixture"]],
  [/kitchen sink/i, ["sink", "worktop", "fixture"]],
  [/counter/i, ["counter", "worktop"]],
  [/stove|\bhob\b/i, ["hob", "worktop", "fixture"]],
  [/island/i, ["island"]],
  [/shower/i, ["shower", "fixture"]],
  [/vanity|utility sink|basin/i, ["basin", "fixture"]],
  [/toilet/i, ["toilet", "fixture"]],
  [/\btub\b/i, ["tub", "fixture"]],
  [/washer/i, ["washer", "fixture"]],
  [/dryer/i, ["dryer", "fixture"]],
  [/water heater|boiler/i, ["boiler"]],
  [/grill|bbq/i, ["grill"]],
];

export function tagsForLabel(label: string): ItemTag[] {
  const out = new Set<ItemTag>();
  for (const [re, tags] of TAG_RULES) if (re.test(label)) tags.forEach((t) => out.add(t));
  return [...out];
}

const cm = (m: number) => Math.round(m * 1000) / 10;
const toRoom = (m: number) => cm(m - INTERIOR_MIN);

export function presetItemToRuleItem(f: FurnitureItem): RuleItem {
  const base = cm(f.mountY ?? 0);
  return {
    id: f.id, label: f.label, tags: tagsForLabel(f.label),
    x0: toRoom(f.x), x1: toRoom(f.x + f.width), z0: toRoom(f.z), z1: toRoom(f.z + f.depth),
    base, top: Math.round((base + cm(f.height)) * 10) / 10,
    front: (f.facing ?? "south") as Facing,
  };
}

/** Square module polygon: side 0 north, 1 east, 2 south, 3 west. */
export function modulePolygon(): Vec2[] {
  const s = MODULE_INTERIOR;
  return [{ x: 0, z: 0 }, { x: s, z: 0 }, { x: s, z: s }, { x: 0, z: s }];
}

const SIDE = { north: 0, east: 1, south: 2, west: 3 } as const;

export function defaultModuleRoom(type: RoomType): RoomInput {
  const openings: Opening[] = [];
  const mid = MODULE_INTERIOR / 2;
  const win = (side: number): Opening => ({ kind: "window", side, ...WINDOW });
  if (type === "terrace") {
    for (const side of [0, 1, 2, 3]) openings.push({ kind: "open", side, from: 0, to: MODULE_INTERIOR, sill: 0, head: CEILING });
  } else {
    openings.push({ kind: "door", side: SIDE.south, from: mid - DOOR.width / 2, to: mid + DOOR.width / 2, sill: 0, head: DOOR.head, swing: "in" });
    if (["bedroom", "living", "office", "kitchen"].includes(type)) openings.push(win(SIDE.north), win(SIDE.east), win(SIDE.west));
    if (type === "bathroom") openings.push(win(SIDE.north));
  }
  return { type, polygon: modulePolygon(), openings, ceiling: CEILING, modules: 1 };
}

export function presetToCheckInput(moduleType: string, furniture: FurnitureItem[]): { room: RoomInput; items: RuleItem[] } {
  return { room: defaultModuleRoom(moduleType as RoomType), items: furniture.map(presetItemToRuleItem) };
}
