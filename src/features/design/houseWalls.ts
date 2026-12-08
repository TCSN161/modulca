/**
 * A2 (Costin, 8 Dec 2026): default walls for a whole house, so walls, windows
 * and doors make sense per room. Pure; still editable afterwards.
 *
 * - A room = modules joined by open walls. Neighbours of the same kind of
 *   space (two living modules, kitchen + living, a 2-module garage …) are
 *   joined ("shared" = open on both sides). Bedrooms, bathrooms and storage
 *   rooms are never joined by default.
 * - Different rooms get a partition: "solid", or "door" on BOTH modules when
 *   one room is entered from the other. Never open by default.
 * - Interior doors lead toward circulation: hallway > living > kitchen >
 *   office > bedroom > storage. A bathroom opens to hallway > living >
 *   bedroom > office (never the kitchen). A door is kept only if the furniture
 *   of both rooms still fits (layout checker, any preset / quarter turn);
 *   the hallway always takes it. A room without an interior door (an
 *   entrance) gets an exterior door, on the access side first (south unless
 *   the land says otherwise).
 * - Bathroom: closed, one small high window ("window-high") on an exterior wall.
 * - Living / office / bedroom / kitchen: windows on the free exterior walls,
 *   but enough of them stay solid for the furniture (checker again).
 * - A terrace (or gazebo) next to a room counts as outside for that room.
 */
import { ANNEX_DEFAULT_WALLS } from "./annex/annexTypes";
import { getPresetsForType } from "./layouts";
import { bestLayout, layoutPenalty } from "./rules/suggestRotation";
import { LAYOUT_ROTATIONS } from "./layoutRotation";
import type { WallConfigs, WallSide, WallType } from "./store";

export interface HouseCell { row: number; col: number; moduleType: string }

export const SIDES: WallSide[] = ["north", "south", "east", "west"];
export const OFFSET: Record<WallSide, [number, number]> = { north: [-1, 0], south: [1, 0], west: [0, -1], east: [0, 1] };
export const OPPOSITE: Record<WallSide, WallSide> = { north: "south", south: "north", east: "west", west: "east" };
export const cellKey = (row: number, col: number) => `${row},${col}`;
export const neighbourKey = (row: number, col: number, side: WallSide) =>
  cellKey(row + OFFSET[side][0], col + OFFSET[side][1]);

/** Wall types that leave a side open (no wall between two modules). */
export const isOpenWall = (t: WallType | undefined) => t === "shared" || t === "none";

/** Lower = more of a circulation space. */
const RANK: Record<string, number> = { hallway: 0, living: 1, kitchen: 2, office: 3, bedroom: 4, storage: 5 };
const rank = (type: string) => (type === "bathroom" ? 9 : RANK[type] ?? 6);
/** Where a bathroom door may lead, best first. */
const BATH_TARGETS = ["hallway", "living", "bedroom", "office"];
/** Rooms that are never one space with a neighbour of the same type. */
const ALWAYS_CLOSED = ["bedroom", "bathroom", "storage"];

/** Outdoor modules: no walls of their own toward the house. */
export const isOutdoor = (type: string) => type === "terrace" || ANNEX_DEFAULT_WALLS[type] === "open";
const isAnnexType = (type: string) => typeof ANNEX_DEFAULT_WALLS[type] === "object";

/** Two neighbouring modules are one room by default. */
export function sameSpace(a: string, b: string): boolean {
  if (isOutdoor(a) || isOutdoor(b)) return isOutdoor(a) && isOutdoor(b);
  if (a === b) return !ALWAYS_CLOSED.includes(a);
  return (a === "kitchen" && b === "living") || (a === "living" && b === "kitchen");
}

/** Exterior door side order: the access side, then S, E, W, N. */
function doorOrder(access: WallSide): WallSide[] {
  return [access, ...(["south", "east", "west", "north"] as WallSide[]).filter((s) => s !== access)];
}

/** Union-find over keys. */
function groupsOf(keys: string[], links: [string, string][]): Map<string, string> {
  const parent = new Map(keys.map((k) => [k, k]));
  const find = (k: string): string => (parent.get(k) === k ? k : find(parent.get(k)!));
  for (const [a, b] of links) parent.set(find(a), find(b));
  return new Map(keys.map((k) => [k, find(k)]));
}

/** Checker results are pure in (type, walls): cache them (a house asks the same ones many times). */
const MEMO = new Map<string, number>();
function memo(kind: string, type: string, walls: WallConfigs, run: () => number): number {
  const k = `${kind}|${type}|${walls.north}|${walls.east}|${walls.south}|${walls.west}`;
  let v = MEMO.get(k);
  if (v === undefined) {
    v = run();
    if (MEMO.size > 5000) MEMO.clear();
    MEMO.set(k, v);
  }
  return v;
}

/** Best layout penalty of a module type with these walls (0 = some preset fits clean). */
function fitPenalty(type: string, walls: WallConfigs): number {
  const first = getPresetsForType(type)[0];
  if (!first) return 0;
  return memo("fit", type, walls, () => bestLayout({ moduleType: type, layoutPreset: first.id, wallConfigs: walls }).penalty);
}

interface Door { k: string; s: WallSide; nk: string; room: string }

/**
 * Default walls of every module of the house, keyed "row,col".
 * @param access exterior side the house is entered from (land), default south.
 */
export function computeHouseWalls(cells: HouseCell[], access: WallSide = "south"): Map<string, WallConfigs> {
  const byKey = new Map(cells.map((c) => [cellKey(c.row, c.col), c]));
  const keys = [...byKey.keys()].sort();
  const typeOf = (k: string) => byKey.get(k)!.moduleType;
  const nbKey = (k: string, s: WallSide) => {
    const c = byKey.get(k)!;
    const nk = neighbourKey(c.row, c.col, s);
    return byKey.has(nk) ? nk : undefined;
  };

  // 1. Rooms (groups of joined modules)
  const links: [string, string][] = [];
  for (const k of keys) for (const s of ["east", "south"] as WallSide[]) {
    const nk = nbKey(k, s);
    if (nk && sameSpace(typeOf(k), typeOf(nk))) links.push([k, nk]);
  }
  const group = groupsOf(keys, links);

  // 2. Base: exterior "solid", joined "shared", partition "solid"; outdoor modules open
  const out = new Map<string, WallConfigs>();
  const exterior = new Map<string, WallSide[]>();
  for (const k of keys) {
    const cfg = { north: "solid", south: "solid", east: "solid", west: "solid" } as WallConfigs;
    const ext: WallSide[] = [];
    for (const s of SIDES) {
      const nk = nbKey(k, s);
      if (isOutdoor(typeOf(k))) cfg[s] = nk ? "shared" : "none";
      else if (!nk || isOutdoor(typeOf(nk))) ext.push(s);
      else if (group.get(k) === group.get(nk)) cfg[s] = "shared";
    }
    out.set(k, cfg);
    exterior.set(k, ext);
  }

  const rooms = new Map<string, string[]>();
  for (const k of keys) {
    if (isOutdoor(typeOf(k))) continue;
    const g = group.get(k)!;
    rooms.set(g, [...(rooms.get(g) ?? []), k]);
  }
  const roomRank = (g: string) => Math.min(...rooms.get(g)!.map((k) => rank(typeOf(k))));
  const isBath = (g: string) => rooms.get(g)!.every((k) => typeOf(k) === "bathroom");
  const isAnnex = (g: string) => rooms.get(g)!.some((k) => isAnnexType(typeOf(k)));

  /** Both modules of an interior door can still be furnished clean (hallway: always). */
  const doorFits = (d: Door) =>
    [d.k, d.nk].every((k) => typeOf(k) === "hallway" || fitPenalty(typeOf(k), withWindows(k)) === 0);
  /** The module's walls with its default windows applied. */
  const withWindows = (k: string): WallConfigs => {
    const cfg = { ...out.get(k)! };
    applyWindows(typeOf(k), cfg, exterior.get(k)!);
    return cfg;
  };

  // 3. Rooms from circulation outward (bathrooms last): each opens toward a
  //    better-ranked neighbour room whose walls are final by then; a room with
  //    no such door is an entrance and gets an exterior door at once.
  const order = [...rooms.keys()].sort((a, b) => roomRank(a) - roomRank(b) || a.localeCompare(b));
  for (const g of order) {
    if (isAnnex(g)) {
      for (const k of rooms.get(g)!) applyAnnex(typeOf(k), out.get(k)!, exterior.get(k)!);
      continue;
    }
    const candidates: { score: number; door: Door }[] = [];
    for (const k of rooms.get(g)!) {
      for (const s of SIDES) {
        const nk = nbKey(k, s);
        if (!nk || isOutdoor(typeOf(nk))) continue;
        const ng = group.get(nk)!;
        if (ng === g || isAnnex(ng) || isBath(ng)) continue;
        let score: number;
        if (isBath(g)) {
          score = BATH_TARGETS.indexOf(typeOf(nk));
          if (score < 0) continue;
        } else {
          if (roomRank(ng) >= roomRank(g)) continue;
          score = rank(typeOf(nk));
        }
        candidates.push({ score, door: { k, s, nk, room: g } });
      }
    }
    candidates.sort((x, y) => x.score - y.score);
    // the best target whose furniture still fits with the extra door
    const door = candidates.find(({ door: d }) => {
      setDoor(out, d, "door");
      if (doorFits(d)) return true;
      setDoor(out, d, "solid");
      return false;
    });
    if (door) continue;
    // 4. No interior route: exterior door, access side first, where the room still fits
    const ordered = [...rooms.get(g)!].sort((a, b) => rank(typeOf(a)) - rank(typeOf(b)) || a.localeCompare(b));
    const options: [string, WallSide][] = [];
    for (const s of doorOrder(access)) for (const k of ordered) if (exterior.get(k)!.includes(s)) options.push([k, s]);
    const fits = options.find(([k, s]) => {
      const cfg = { ...out.get(k)!, [s]: "door" as WallType };
      applyWindows(typeOf(k), cfg, exterior.get(k)!);
      return fitPenalty(typeOf(k), cfg) === 0;
    }) ?? options[0];
    if (fits) out.get(fits[0])![fits[1]] = "door";
  }

  // 5. Windows
  for (const k of keys) {
    if (isOutdoor(typeOf(k)) || isAnnexType(typeOf(k))) continue;
    applyWindows(typeOf(k), out.get(k)!, exterior.get(k)!);
  }
  return out;
}

function setDoor(out: Map<string, WallConfigs>, d: Door, type: WallType): void {
  out.get(d.k)![d.s] = type;
  out.get(d.nk)![OPPOSITE[d.s]] = type;
}

/** 5.12 annex types: their fixed exterior walls; the door moves if its side is taken. */
function applyAnnex(type: string, cfg: WallConfigs, ext: WallSide[]): void {
  const annex = ANNEX_DEFAULT_WALLS[type];
  if (typeof annex !== "object") return;
  for (const s of ext) cfg[s] = annex[s] ?? "solid";
  const wantsDoor = Object.values(annex).includes("door");
  if (wantsDoor && !SIDES.some((s) => cfg[s] === "door")) {
    const s = (["south", "east", "west", "north"] as WallSide[]).find((d) => ext.includes(d) && cfg[d] === "solid");
    if (s) cfg[s] = "door";
  }
}

/** Bathroom high-window side order (the access side last). */
const BATH_WINDOW: WallSide[] = ["north", "east", "west", "south"];
const WINDOWED = ["living", "office", "bedroom", "kitchen"];
/** Costin, 8 Dec (a): one exterior wall stays solid (furniture), the default preset must fit; living too (TV / sofa wall). */
const KEEP_SOLID = ["bedroom", "kitchen", "living"];

/** Penalty of the type's default preset at its best quarter turn. */
function firstPresetPenalty(type: string, walls: WallConfigs): number {
  const first = getPresetsForType(type)[0];
  if (!first) return 0;
  return memo("first", type, walls, () => Math.min(...LAYOUT_ROTATIONS.map((layoutRotation) =>
    layoutPenalty({ moduleType: type, layoutPreset: first.id, wallConfigs: walls, layoutRotation }))));
}

/** Windows on the module's free exterior walls (mutates cfg). */
function applyWindows(type: string, cfg: WallConfigs, ext: WallSide[]): void {
  const free = ext.filter((s) => cfg[s] === "solid");
  if (type === "bathroom") {
    const s = BATH_WINDOW.find((d) => free.includes(d));
    if (s) cfg[s] = "window-high";
    return;
  }
  if (!WINDOWED.includes(type) || free.length === 0) return;
  for (const s of free) cfg[s] = "window";
  if (free.length < 2) return;
  for (const s of chooseSolid(type, cfg, free)) cfg[s] = "solid";
}

const SOLID_MEMO = new Map<string, WallSide[]>();

/**
 * Which of the windowed exterior walls stay solid: fewest first (more
 * daylight), stop at the first that lets the furniture fit clean; at least one
 * window stays; bedroom / kitchen keep at least one solid (Costin, 8 Dec (a)).
 */
function chooseSolid(type: string, cfg: WallConfigs, free: WallSide[]): WallSide[] {
  const k = `${type}|${cfg.north}|${cfg.east}|${cfg.south}|${cfg.west}|${free.join(",")}`;
  const hit = SOLID_MEMO.get(k);
  if (hit) return hit;
  const keep = KEEP_SOLID.includes(type);
  const masks = Array.from({ length: (1 << free.length) - 1 }, (_, m) => m) // never all solid
    .filter((m) => !keep || m > 0)
    .sort((x, y) => popcount(x) - popcount(y) || x - y);
  let best: { penalty: number; solid: WallSide[] } | null = null;
  for (const mask of masks) {
    const solid = free.filter((_, i) => mask & (1 << i));
    const walls = { ...cfg };
    for (const s of solid) walls[s] = "solid";
    const penalty = keep ? firstPresetPenalty(type, walls) : fitPenalty(type, walls);
    if (!best || penalty < best.penalty) best = { penalty, solid };
    if (penalty === 0) break;
  }
  const out = best?.solid ?? [];
  if (SOLID_MEMO.size > 2000) SOLID_MEMO.clear();
  SOLID_MEMO.set(k, out);
  return out;
}

const popcount = (n: number) => n.toString(2).replace(/0/g, "").length;
