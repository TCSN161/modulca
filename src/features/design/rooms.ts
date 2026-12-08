/**
 * A2 (Costin, 8 Dec 2026): rooms of 2+ modules. No new data field: a room is
 * the set of modules joined by open walls ("shared" / "none" on BOTH modules).
 * The wall between two modules IS the decision:
 *   "shared" = same room (open), "door" = wall with a door, "solid" = full wall.
 * Pure helpers; the store wraps them (setInteriorWall / joinModules / separateModules).
 */
import { defaultThicknessForWallType } from "./moduleDefaults";
import { OPPOSITE, SIDES, cellKey, isOpenWall, neighbourKey } from "./houseWalls";
import type { ModuleConfig, WallSide, WallType } from "./store";

type Mod = Pick<ModuleConfig, "row" | "col" | "wallConfigs">;

/** Both modules leave the side between them open. */
export function joinedTo<M extends Mod>(byKey: Map<string, M>, m: M, side: WallSide): M | undefined {
  const n = byKey.get(neighbourKey(m.row, m.col, side));
  if (!n) return undefined;
  return isOpenWall(m.wallConfigs?.[side]) && isOpenWall(n.wallConfigs?.[OPPOSITE[side]]) ? n : undefined;
}

/** Rooms: lists of modules joined by open walls (singletons included), in module order. */
export function roomGroups<M extends Mod>(modules: M[]): M[][] {
  const byKey = new Map(modules.map((m) => [cellKey(m.row, m.col), m]));
  const seen = new Set<string>();
  const out: M[][] = [];
  for (const start of modules) {
    const k0 = cellKey(start.row, start.col);
    if (seen.has(k0)) continue;
    seen.add(k0);
    const room: M[] = [];
    const queue = [start];
    while (queue.length) {
      const m = queue.shift()!;
      room.push(m);
      for (const s of SIDES) {
        const n = joinedTo(byKey, m, s);
        const k = n && cellKey(n.row, n.col);
        if (n && k && !seen.has(k)) { seen.add(k); queue.push(n); }
      }
    }
    out.push(room.sort((a, b) => a.row - b.row || a.col - b.col));
  }
  return out;
}

/** The room (modules) the module at row/col belongs to. */
export function roomOf<M extends Mod>(modules: M[], row: number, col: number): M[] {
  return roomGroups(modules).find((r) => r.some((m) => m.row === row && m.col === col)) ?? [];
}

function setSide(m: ModuleConfig, side: WallSide, type: WallType): ModuleConfig {
  if (m.wallConfigs?.[side] === type) return m;
  const t = m.wallThicknessConfigs;
  return {
    ...m,
    wallConfigs: { ...m.wallConfigs, [side]: type },
    wallThicknessConfigs: t ? { ...t, [side]: defaultThicknessForWallType(type) } : t,
  };
}

/**
 * Set the wall between a module and its neighbour on BOTH modules, so the two
 * sides never disagree (open on one side, wall on the other). Without a
 * neighbour only this module changes.
 */
export function withInteriorWall(
  modules: ModuleConfig[], row: number, col: number, side: WallSide, type: WallType,
): ModuleConfig[] {
  const nk = neighbourKey(row, col, side);
  const open = type === "none" ? "shared" : type;
  return modules.map((m) => {
    if (m.row === row && m.col === col) return setSide(m, side, type);
    if (cellKey(m.row, m.col) === nk) return setSide(m, OPPOSITE[side], open);
    return m;
  });
}

/** Adjacent pairs among the given keys ("row,col"): [key, side toward the other]. */
function adjacentPairs(keys: Set<string>): [string, WallSide][] {
  const out: [string, WallSide][] = [];
  for (const k of keys) {
    const [row, col] = k.split(",").map(Number);
    for (const s of ["east", "south"] as WallSide[]) if (keys.has(neighbourKey(row, col, s))) out.push([k, s]);
  }
  return out.sort(([a], [b]) => a.localeCompare(b));
}

/** "Unește în cameră": open every wall between the selected neighbours. */
export function joinModules(modules: ModuleConfig[], keys: string[]): ModuleConfig[] {
  let next = modules;
  for (const [k, s] of adjacentPairs(new Set(keys))) {
    const [row, col] = k.split(",").map(Number);
    next = withInteriorWall(next, row, col, s, "shared");
  }
  return next;
}

/**
 * "Separă": every open wall between the selected neighbours becomes a wall.
 * The first one gets a door so no part is left without a way in.
 */
export function separateModules(modules: ModuleConfig[], keys: string[]): ModuleConfig[] {
  const byKey = new Map(modules.map((m) => [cellKey(m.row, m.col), m]));
  let next = modules;
  let door = true;
  for (const [k, s] of adjacentPairs(new Set(keys))) {
    const m = byKey.get(k)!;
    if (!joinedTo(byKey, m, s)) continue;
    next = withInteriorWall(next, m.row, m.col, s, door ? "door" : "solid");
    door = false;
  }
  return next;
}

/** Selected modules that touch at least one other selected module. */
export function canJoin(keys: string[]): boolean {
  return adjacentPairs(new Set(keys)).length > 0;
}
