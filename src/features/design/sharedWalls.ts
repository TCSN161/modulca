/**
 * 5.33 — shared walls between adjacent modules (Costin, 11 Dec 2026;
 * docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md §1a). One source of truth
 * for every drawer, cost and area: which module sides are exterior, which are
 * one shared wall, which are open (same room), and who draws a shared wall.
 *
 * Geometry: every module stays a 3.00 × 3.00 m box in its own coordinates,
 * placed on a 2.75 m pitch (`moduleOrigin`), so two neighbours overlap by one
 * 25 cm wall: that strip is the ONE shared wall, drawn by its owner only.
 * A single module is therefore exactly as before (origin 0, 3.00 m).
 * Positions stay row / col indices in the saved data: no migration.
 */
import { hasOwnHall, INNER_WALL_AREA } from "./halfBathLayouts";
import { isOutdoor, OFFSET, cellKey } from "./houseWalls";
import type { ModuleConfig, WallSide, WallType } from "./store";
import type { TierId } from "./specs/tierBuildUps";

/** Module outside, m (one module alone). */
export const MODULE_OUTER_M = 3;
/** MVP wall (exterior asymmetric, shared symmetric), m. */
export const WALL_M = 0.25;
/** 5.36: the 30 cm symmetric wall (10 + 10 + 10, tier T4, after the MVP), m. */
export const WALL_30_M = 0.3;

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

/**
 * 5.36: axis-to-axis pitch for a wall thickness, m. Every module keeps its
 * 3.00 m box and neighbours overlap by one wall, so pitch = 3.00 − wall:
 * 0.25 → 2.75; 0.30 → 2.70 (two modules 5.70 m, as in Costin's ArchiCAD plan).
 */
export function gridPitchM(wallM: number = WALL_M): number {
  return r6(MODULE_OUTER_M - wallM);
}

/** Axis-to-axis pitch between neighbouring modules, m: 3.00 − 0.25 = 2.75. */
export const GRID_PITCH_M = gridPitchM();
/** Clear room side, m: 2.50. */
export const ROOM_INTERIOR_M = MODULE_OUTER_M - 2 * WALL_M;

/**
 * 5.36: wall thickness of a build-up tier, m (T4 = 30 cm symmetric, the rest
 * 25 cm). TODO(30 cm tier): the tier is only a Technical-tab view today
 * (specs + Wall Detail); once a project stores its tier, pass
 * `wallMForTier(tier)` to moduleOrigin / rowLength / footprint so the whole
 * geometry moves to the 30 cm pitch.
 */
export function wallMForTier(tier: TierId): number {
  return tier === "T4" ? WALL_30_M : WALL_M;
}

/** North-west corner of a module's 3 × 3 m box, m (x west → east, z north → south). */
export function moduleOrigin(row: number, col: number): { x: number; z: number } {
  return { x: r6(col * GRID_PITCH_M), z: r6(row * GRID_PITCH_M) };
}

/** Outside length of n modules in a row: n × 2.75 + 0.25 (1 → 3.00, 2 → 5.75, 3 → 8.50); 30 cm: n × 2.70 + 0.30. */
export function rowLength(n: number, wallM: number = WALL_M): number {
  return n <= 0 ? 0 : r6(n * gridPitchM(wallM) + wallM);
}

/**
 * exterior: no module there, or an outdoor one (terrace, open gazebo).
 * shared: one closed wall between two modules.
 * open: same room, no wall (both sides open).
 */
export type WallRole = "exterior" | "shared" | "open";

export interface SideWall {
  role: WallRole;
  /** The wall type to build here: own type (exterior / open) or the resolved one (shared). */
  type: WallType;
  /** This module builds the wall on this side (shared: the owner only). */
  draws: boolean;
  /** Module on the other side, if any. */
  neighbour?: { row: number; col: number; outdoor: boolean };
}

export type ModuleWalls = Record<WallSide, SideWall>;

type Placed = Pick<ModuleConfig, "row" | "col" | "moduleType" | "wallConfigs">;

const SIDES: WallSide[] = ["north", "east", "south", "west"];
const OPPOSITE: Record<WallSide, WallSide> = { north: "south", south: "north", east: "west", west: "east" };

/** Which type wins on a shared wall: door > window > high window > solid > open. */
const STRENGTH: Record<WallType, number> = { none: 0, shared: 0, solid: 1, "window-high": 2, window: 3, door: 4 };
const strength = (t: WallType | undefined) => (t ? STRENGTH[t] ?? 1 : 1);

/** Walls of one side of a module. `byKey` = every module by "row,col". */
export function sideWall(mod: Placed, side: WallSide, byKey: Map<string, Placed>): SideWall {
  const own = mod.wallConfigs?.[side] ?? "solid";
  const [dr, dc] = OFFSET[side];
  const next = byKey.get(cellKey(mod.row + dr, mod.col + dc));
  if (!next) return { role: "exterior", type: own, draws: true };
  const neighbour = { row: next.row, col: next.col, outdoor: isOutdoor(next.moduleType) };
  const meOutdoor = isOutdoor(mod.moduleType);
  // outdoor module against a room: the room's exterior wall, built by the room
  if (meOutdoor && !neighbour.outdoor) return { role: "exterior", type: "none", draws: false, neighbour };
  if (meOutdoor) return { role: "open", type: own, draws: false, neighbour };
  if (neighbour.outdoor) return { role: "exterior", type: own, draws: true, neighbour };

  const theirs = next.wallConfigs?.[OPPOSITE[side]] ?? "solid";
  const a = strength(own), b = strength(theirs);
  if (a === 0 && b === 0) return { role: "open", type: own, draws: false, neighbour };
  // owner: stronger type; tie → the north / west module (its side is south / east)
  const owner = a > b || (a === b && (side === "south" || side === "east"));
  return { role: "shared", type: a >= b ? own : theirs, draws: owner, neighbour };
}

/** Every module's four sides, keyed "row,col". */
export function deriveWalls(modules: Placed[]): Map<string, ModuleWalls> {
  const byKey = new Map(modules.map((m) => [cellKey(m.row, m.col), m]));
  const out = new Map<string, ModuleWalls>();
  for (const m of modules) {
    out.set(cellKey(m.row, m.col), Object.fromEntries(SIDES.map((s) => [s, sideWall(m, s, byKey)])) as ModuleWalls);
  }
  return out;
}

/**
 * 5.36: what a plan draws on one side of a module so that every wall appears
 * once: an exterior wall as itself, a shared wall only on its owner (resolved
 * type), an open joint once from the north / west module (its own type,
 * "shared" = dashed joint); otherwise "none" (the neighbour draws it).
 */
export function drawnWallType(w: SideWall, side: WallSide): WallType {
  if (w.role === "open") return side === "south" || side === "east" ? w.type : "none";
  return w.draws ? w.type : "none";
}

/** The wall types a module builds itself: shared sides it does not own → "none" (the neighbour builds them). */
export function builtWallConfigs(walls: ModuleWalls): Record<WallSide, WallType> {
  return Object.fromEntries(SIDES.map((s) => [s, walls[s].draws || walls[s].role === "open" ? walls[s].type : "none"])) as Record<WallSide, WallType>;
}

/**
 * 5.33 cost: every wall priced once. Closed modules: an exterior side as
 * itself; a shared wall only on its owner, with the resolved type (an
 * interior door written on both modules is one door); an open joint once,
 * from the north / west module. Outdoor modules keep their own sides as before.
 */
export function pricedSides<T extends Placed>(modules: T[]): { module: T; side: WallSide; type: WallType }[] {
  const walls = deriveWalls(modules);
  const out: { module: T; side: WallSide; type: WallType }[] = [];
  for (const m of modules) {
    const w = walls.get(cellKey(m.row, m.col))!;
    const outdoor = isOutdoor(m.moduleType);
    for (const s of SIDES) {
      const own = m.wallConfigs?.[s];
      if (outdoor || w[s].role === "exterior") { if (own) out.push({ module: m, side: s, type: own }); continue; }
      if (w[s].role === "shared" && w[s].draws) out.push({ module: m, side: s, type: w[s].type });
      if (w[s].role === "open" && (s === "south" || s === "east") && own) out.push({ module: m, side: s, type: own });
    }
  }
  return out;
}

interface R { x0: number; x1: number; z0: number; z1: number }

/** Exact area of a union of axis-aligned rectangles (coordinate compression). */
export function unionArea(rects: R[]): number {
  if (rects.length === 0) return 0;
  const xs = [...new Set(rects.flatMap((r) => [r.x0, r.x1]))].sort((a, b) => a - b);
  const zs = [...new Set(rects.flatMap((r) => [r.z0, r.z1]))].sort((a, b) => a - b);
  let area = 0;
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < zs.length - 1; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
      if (rects.some((r) => cx > r.x0 && cx < r.x1 && cz > r.z0 && cz < r.z1)) area += (xs[i + 1] - xs[i]) * (zs[j + 1] - zs[j]);
    }
  }
  return area;
}

export interface Footprint {
  /** Outside footprint of all modules (overlapping 3 × 3 boxes), m². One module: 9.00. */
  builtArea: number;
  /** Clear floor of the closed modules, including the strips of open joints, m². One module: 6.25. */
  usableArea: number;
  /** Closed module sides with no closed neighbour. */
  exteriorSides: number;
  /** Closed walls between two modules, each counted once. */
  sharedWalls: number;
  /** Open joints between two closed modules (same room), each counted once. */
  openJoints: number;
  /** Outside extent, m. */
  width: number;
  depth: number;
}

const round2 = (v: number) => Math.round(v * 100) / 100;

export function footprint(modules: (Placed & { layoutPreset?: string })[]): Footprint {
  const walls = deriveWalls(modules);
  const boxes: R[] = [], floors: R[] = [];
  let exteriorSides = 0, sharedWalls = 0, openJoints = 0, innerWalls = 0;
  const closed = new Set(modules.filter((m) => !isOutdoor(m.moduleType)).map((m) => cellKey(m.row, m.col)));
  for (const m of modules) {
    const { x, z } = moduleOrigin(m.row, m.col);
    boxes.push({ x0: x, x1: x + MODULE_OUTER_M, z0: z, z1: z + MODULE_OUTER_M });
    if (!closed.has(cellKey(m.row, m.col))) continue;
    const w = walls.get(cellKey(m.row, m.col))!;
    floors.push({ x0: x + WALL_M, x1: x + MODULE_OUTER_M - WALL_M, z0: z + WALL_M, z1: z + MODULE_OUTER_M - WALL_M });
    if (hasOwnHall(m)) innerWalls += INNER_WALL_AREA;
    for (const s of SIDES) {
      if (w[s].role === "exterior") exteriorSides++;
      // each joint once: from the north / west module
      if (s !== "south" && s !== "east") continue;
      if (w[s].role === "shared") sharedWalls++;
      if (w[s].role === "open") {
        openJoints++;
        floors.push(s === "east"
          ? { x0: x + MODULE_OUTER_M - WALL_M, x1: x + MODULE_OUTER_M, z0: z + WALL_M, z1: z + MODULE_OUTER_M - WALL_M }
          : { x0: x + WALL_M, x1: x + MODULE_OUTER_M - WALL_M, z0: z + MODULE_OUTER_M - WALL_M, z1: z + MODULE_OUTER_M });
      }
    }
  }
  // the node square between four modules joined by open sides
  for (const m of modules) {
    const k = (dr: number, dc: number) => cellKey(m.row + dr, m.col + dc);
    if (![k(0, 0), k(0, 1), k(1, 0), k(1, 1)].every((c) => closed.has(c))) continue;
    const role = (dr: number, dc: number, s: WallSide) => walls.get(k(dr, dc))![s].role;
    if (role(0, 0, "east") === "open" && role(0, 0, "south") === "open" && role(1, 1, "west") === "open" && role(1, 1, "north") === "open") {
      const { x, z } = moduleOrigin(m.row, m.col);
      floors.push({ x0: x + GRID_PITCH_M, x1: x + MODULE_OUTER_M, z0: z + GRID_PITCH_M, z1: z + MODULE_OUTER_M });
    }
  }
  const xs = boxes.flatMap((b) => [b.x0, b.x1]), zs = boxes.flatMap((b) => [b.z0, b.z1]);
  return {
    builtArea: round2(unionArea(boxes)),
    usableArea: round2(unionArea(floors) - innerWalls),
    exteriorSides, sharedWalls, openJoints,
    width: boxes.length ? r6(Math.max(...xs) - Math.min(...xs)) : 0,
    depth: boxes.length ? r6(Math.max(...zs) - Math.min(...zs)) : 0,
  };
}

/**
 * 5.34 — built area (outside footprint) of modules at these grid cells, m²,
 * for labels that only know positions (land grid, wizard, locked summary).
 * One module 9.00, two in a row 17.25. Same number as footprint().builtArea.
 */
export function builtAreaM2(cells: { row: number; col: number }[]): number {
  return round2(unionArea(cells.map(({ row, col }) => {
    const { x, z } = moduleOrigin(row, col);
    return { x0: x, x1: x + MODULE_OUTER_M, z0: z, z1: z + MODULE_OUTER_M };
  })));
}

/**
 * 5.36: built area of n modules when only the count is known (quiz, wizard
 * text, marketing sizes): the most compact block, filled row by row
 * (2 → 1 × 2 = 17.25 m², 4 → 2 × 2 = 33.06 m²). One module 9.00.
 */
export function estimatedBuiltAreaM2(n: number): number {
  if (n <= 0) return 0;
  const cols = Math.ceil(Math.sqrt(n));
  return builtAreaM2(Array.from({ length: n }, (_, i) => ({ row: Math.floor(i / cols), col: i % cols })));
}
