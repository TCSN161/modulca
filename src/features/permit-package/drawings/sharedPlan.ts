/**
 * 5.33e — the shared-wall rule (design/sharedWalls.ts) turned into plan
 * geometry for the permit drawings: which sides of a module are drawn as
 * exterior walls, which shared wall it draws (the owner only, once), where
 * the open joints and the 10 × 10 node posts are, and the axes. Footprint
 * metres from the north-west corner of the bounding box. A single module
 * has only exterior sides, so its drawings are unchanged.
 */
import { deriveWalls, type ModuleWalls } from "@/features/design/sharedWalls";
import { cellKey } from "@/features/design/houseWalls";
import type { ModuleConfig, WallSide } from "@/features/design/store";
import { MODULE_EXT_M } from "../projectData";
import { gridBox, moduleXY, PITCH_M, SHARED_AXIS_M, spanM, WALL_M } from "./geometry";

const SIDES: WallSide[] = ["north", "south", "east", "west"];

export interface PlanSides {
  walls: ModuleWalls;
  /** Exterior walls this module draws (as before: not where its own type is "none"). */
  ext: WallSide[];
  /** Shared walls this module draws (it is the owner). */
  shared: WallSide[];
  /** Open joints (same room) this module marks: south / east only, so each joint once. */
  open: WallSide[];
}

export function planSides(modules: ModuleConfig[]): Map<string, PlanSides> {
  const all = deriveWalls(modules);
  const out = new Map<string, PlanSides>();
  for (const m of modules) {
    const walls = all.get(cellKey(m.row, m.col))!;
    out.set(cellKey(m.row, m.col), {
      walls,
      ext: SIDES.filter((s) => walls[s].role === "exterior" && walls[s].draws && m.wallConfigs?.[s] !== "none"),
      shared: SIDES.filter((s) => walls[s].role === "shared" && walls[s].draws),
      open: SIDES.filter((s) => walls[s].role === "open" && (s === "south" || s === "east") && walls[s].neighbour),
    });
  }
  return out;
}

/** Some wall (exterior or shared, whoever draws it) closes this side. */
export const closedSide = (ps: PlanSides, s: WallSide) => ps.ext.includes(s) || ps.walls[s].role === "shared";

/**
 * Span of a shared wall along its own direction, m from the module's
 * west / north edge. Shared walls stop at the inner face of an exterior
 * wall; a north–south shared wall also stops at an east–west wall (shared
 * or exterior), so east–west walls run through the nodes.
 */
export function sharedSpan(ps: PlanSides, side: WallSide): [number, number] {
  const horizontal = side === "north" || side === "south";
  const [a, b]: WallSide[] = horizontal ? ["west", "east"] : ["north", "south"];
  const stop = (s: WallSide) => (horizontal ? ps.ext.includes(s) : closedSide(ps, s));
  return [stop(a) ? WALL_M : 0, stop(b) ? MODULE_EXT_M - WALL_M : MODULE_EXT_M];
}

/** Frame centre of an exterior wall from its outer face, m (frame 0.10–0.20). */
const EXT_FRAME_M = 0.15;

/**
 * 10 × 10 posts at the ends of every shared wall (decision §1a): on the
 * shared axis across the wall; along it, on the exterior frame line where it
 * meets the façade, else on the axis of the crossing wall. Centres, m.
 */
export function nodePosts(modules: ModuleConfig[]): { x: number; y: number }[] {
  if (!modules.length) return [];
  const b = gridBox(modules);
  const sides = planSides(modules);
  const seen = new Map<string, { x: number; y: number }>();
  const r3 = (v: number) => Math.round(v * 1000) / 1000;
  for (const m of modules) {
    const ps = sides.get(cellKey(m.row, m.col))!;
    const o = moduleXY(m, b);
    const end = (s: WallSide, from: number, sign: 1 | -1) => from + sign * (ps.walls[s].role === "exterior" ? EXT_FRAME_M : SHARED_AXIS_M);
    for (const s of ps.shared) {
      const pts = s === "north" || s === "south"
        ? [0, 1].map((i) => ({
          x: i ? end("east", o.x + MODULE_EXT_M, -1) : end("west", o.x, 1),
          y: s === "north" ? o.y + SHARED_AXIS_M : o.y + MODULE_EXT_M - SHARED_AXIS_M,
        }))
        : [0, 1].map((i) => ({
          x: s === "west" ? o.x + SHARED_AXIS_M : o.x + MODULE_EXT_M - SHARED_AXIS_M,
          y: i ? end("south", o.y + MODULE_EXT_M, -1) : end("north", o.y, 1),
        }));
      for (const p of pts) {
        const q = { x: r3(p.x), y: r3(p.y) };
        seen.set(`${q.x},${q.y}`, q);
      }
    }
  }
  return [...seen.values()];
}

/**
 * Grid axes of a run of n modules, m: the outer faces at both ends (as for
 * one module: 0 and 3.00) and the axis of each shared wall between them.
 * Two modules: 0 · 2.875 · 5.75.
 */
export function axisPositions(n: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : i === n ? spanM(n) : Math.round((i * PITCH_M + SHARED_AXIS_M) * 1000) / 1000));
}

/** Wall / room breakpoints of a run: 0 · 0.25 · 2.75 · 3.00 · 5.50 · 5.75 … (25 | 250 | 25 | 250 | 25). */
export function wallBreaks(n: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => [i * PITCH_M, i * PITCH_M + WALL_M]).flat().map((v) => Math.round(v * 100) / 100);
}
