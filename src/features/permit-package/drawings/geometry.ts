/**
 * Pure geometry for the P2 drawing set: scale, vertical build-up, supports
 * per foundation variant, openings per façade. Metres unless noted.
 * Draft values (R10 §2, moduleHeight.ts), not checked by an engineer.
 */
import { heightSpec, isSunk } from "@/features/design/annex/moduleHeight";
import type { ModuleConfig, WallSide, WallType } from "@/features/design/store";
import { getModuleLayout } from "@/features/design/layoutRotation";
import type { FoundationVariant, PackageLevel, ProjectData } from "../types";
import { MODULE_EXT_M } from "../projectData";
import { FLAT_ROOF_M, FLOOR_CASSETTE_M, GROUND_GAP_M, MODULE_WALL_M } from "@/features/design/specs/moduleSpec";

/**
 * Scale denominator for the whole set.
 * P3 / P4 (notification, permit): always 1:50 — CATUC Anexa 3 asks the
 * plans at 1:50, and the architect signs them.
 * P0–P2: the legal text sets no scale, so the drawing stays ~120 mm on A3:
 * a one-module annex (3 m) at 1:25 (the reused plan's texts stay readable),
 * up to 7.5 m at 1:50, larger at 1:100.
 */
export function setScale(p: Pick<ProjectData, "gridCols" | "gridRows">, level: PackageLevel = "P2"): number {
  if (level === "P3" || level === "P4") return 50;
  const extent = Math.max(p.gridCols, p.gridRows) * MODULE_EXT_M;
  if (extent <= 3.5) return 25;
  if (extent <= 7.5) return 50;
  return 100;
}

/** Real metres → paper millimetres at 1:denom. */
export const paper = (m: number, denom: number) => (m * 1000) / denom;

export const WALL_M = MODULE_WALL_M; // 5.18: one source (specs/moduleSpec.ts)

export interface BuildUp {
  /** Ground → underside of the floor cassette (supports zone); negative when sunk (5.28). */
  groundGap: number;
  /** 5.28: sunk low module in a drained gravel dish (sunkBase.ts). */
  sunk: boolean;
  floor: number;
  clear: number;
  roof: number;
  total: number;
  /** Levels relative to ±0,00 = finished floor. */
  groundLevel: number;
  topLevel: number;
}

/**
 * Vertical build-up from the one stack in moduleHeight.ts (5.23): 0.15 gap +
 * 0.25 floor + clear (1.90 / 2.40 / 2.70) + 0.20 flat roof = 2.50 / 3.00 / 3.30 m.
 * Pads and screw piles leave 0.15 m under the floor; a concrete slab 0.10 m.
 * 5.28 sunk: the cassette underside is 0.15 m BELOW the natural ground
 * (groundGap −0.15 → ground at −0.10 under the finished floor, top +2.50).
 */
export function buildUp(p: Pick<ProjectData, "heightVariant" | "foundation">): BuildUp {
  const h = heightSpec(p.heightVariant);
  const sunk = isSunk(p.heightVariant) && p.foundation !== "concrete";
  const groundGap = sunk ? h.baseM : p.foundation === "concrete" ? 0.1 : GROUND_GAP_M; // piles are cut to the same level as pads
  const floor = FLOOR_CASSETTE_M;
  const roof = FLAT_ROOF_M;
  const total = Math.round((groundGap + floor + h.clearM + roof) * 100) / 100;
  return {
    groundGap, sunk, floor, clear: h.clearM, roof, total,
    groundLevel: -(groundGap + floor),
    topLevel: Math.round((h.clearM + roof) * 100) / 100,
  };
}

/** Bounding box of the modules in grid units. */
export function gridBox(modules: ModuleConfig[]) {
  const rows = modules.map((m) => m.row);
  const cols = modules.map((m) => m.col);
  return { minRow: Math.min(...rows), maxRow: Math.max(...rows), minCol: Math.min(...cols), maxCol: Math.max(...cols) };
}

export interface Support {
  /** Centre, m, from the north-west corner of the footprint. */
  x: number;
  y: number;
}

/**
 * Point supports under every module: a 3 × 3 grid, 0.20 m in from the edge
 * (≤ 1.30 m spacing). Shared edges reuse the same line of supports.
 * Concrete variant has no point supports (raft drawn as one slab).
 */
export function supports(modules: ModuleConfig[], f: FoundationVariant): Support[] {
  if (f === "concrete" || modules.length === 0) return [];
  const b = gridBox(modules);
  const seen = new Set<string>();
  const out: Support[] = [];
  const offs = [0.2, MODULE_EXT_M / 2, MODULE_EXT_M - 0.2];
  for (const m of modules) {
    const ox = (m.col - b.minCol) * MODULE_EXT_M;
    const oy = (m.row - b.minRow) * MODULE_EXT_M;
    for (const dx of offs) for (const dy of offs) {
      const x = Math.round((ox + dx) * 100) / 100;
      const y = Math.round((oy + dy) * 100) / 100;
      const k = `${x},${y}`;
      if (!seen.has(k)) { seen.add(k); out.push({ x, y }); }
    }
  }
  return out;
}

export interface Opening {
  kind: "door" | "window";
  /** Left edge from the façade's left end as seen from outside, m. */
  x: number;
  width: number;
  /** Sill and head above finished floor, m. */
  sill: number;
  head: number;
  /** 5.27 A7: hinge side as seen from outside (the dashed opening lines meet there). */
  hinge: "left" | "right";
}

/**
 * 5.27 (A8): door centre offset from the middle of the wall, m, along the
 * grid axis (x west → east for north / south walls). From the layout preset
 * (doorOffsetM, authored for a south door); applies only when the preset is
 * not rotated and the door is south.
 */
export function doorOffset(m: ModuleConfig, side: WallSide): number {
  if (side !== "south") return 0;
  const { preset, rotation } = getModuleLayout(m);
  return rotation ? 0 : preset?.doorOffsetM ?? 0;
}

/** Façade seen from outside: which modules face it and in which order (left → right). */
export function facadeModules(modules: ModuleConfig[], side: WallSide): ModuleConfig[] {
  const b = gridBox(modules);
  const edge = (m: ModuleConfig) =>
    side === "north" ? m.row === b.minRow : side === "south" ? m.row === b.maxRow : side === "west" ? m.col === b.minCol : m.col === b.maxCol;
  const order = (m: ModuleConfig) =>
    side === "south" ? m.col : side === "north" ? -m.col : side === "east" ? -m.row : m.row;
  return modules.filter(edge).sort((a, c) => order(a) - order(c));
}

/** Façade width, m. */
export function facadeWidth(modules: ModuleConfig[], side: WallSide): number {
  const b = gridBox(modules);
  const n = side === "north" || side === "south" ? b.maxCol - b.minCol + 1 : b.maxRow - b.minRow + 1;
  return n * MODULE_EXT_M;
}

export function openings(modules: ModuleConfig[], side: WallSide, p: Pick<ProjectData, "heightVariant">): Opening[] {
  const h = heightSpec(p.heightVariant);
  const b = gridBox(modules);
  const out: Opening[] = [];
  const horizontal = side === "north" || side === "south";
  for (const m of facadeModules(modules, side)) {
    const wt: WallType = m.wallConfigs?.[side] ?? "solid";
    if (wt !== "door" && wt !== "window") continue;
    const idx = horizontal ? m.col - b.minCol : m.row - b.minRow;
    const fromWestOrNorth = idx * MODULE_EXT_M;
    const width = wt === "door" ? 0.9 : 1.2;
    const off = wt === "door" ? doorOffset(m, side) : 0;
    const centre = fromWestOrNorth + MODULE_EXT_M / 2 + off;
    const total = facadeWidth(modules, side);
    // Seen from outside: south and west run with the grid, north and east mirrored.
    const withGrid = side === "south" || side === "west";
    const c = withGrid ? centre : total - centre;
    // Hinge towards the nearer corner (a centred door hinges on the grid-start side).
    const hinge: Opening["hinge"] = (off <= 0) === withGrid ? "left" : "right";
    out.push({
      kind: wt,
      x: Math.round((c - width / 2) * 100) / 100,
      width,
      sill: wt === "door" ? 0 : Math.max(0.6, Math.round((h.windowTopM - 1.0) * 100) / 100),
      head: wt === "door" ? h.doorM : h.windowTopM,
      hinge,
    });
  }
  return out;
}

export const SIDE_RO: Record<WallSide, string> = { north: "Nord", south: "Sud", east: "Est", west: "Vest" };

/**
 * 5.27 (A9): entrance steps from the ground to ±0,00 (finished floor), risers
 * ≤ 20 cm. Ground at −0,40 → one tread at −0,20. 5.28: the sunk module has
 * its floor only +0,10 above the natural ground → no step, a door grating
 * over the gravel strip instead (sunkBase.ts), so no treads.
 */
export function entranceSteps(bu: Pick<BuildUp, "groundLevel"> & { sunk?: boolean }): { risers: number; riser: number; treads: number[]; depth: number; extraWidth: number } {
  if (bu.sunk) return { risers: 0, riser: 0, treads: [], depth: 0.35, extraWidth: 0.3 };
  const drop = -bu.groundLevel;
  const risers = Math.max(1, Math.ceil(drop / 0.2 - 1e-6));
  const riser = drop / risers;
  const treads = Array.from({ length: risers - 1 }, (_, i) => Math.round(-(i + 1) * riser * 100) / 100);
  return { risers, riser, treads, depth: 0.35, extraWidth: 0.3 };
}

/**
 * 5.27 (A5): section A-A runs north–south (looking west) so it shows the roof
 * fall towards the north gutter; it cuts through the south door when there is
 * one (A9: the step), else through the middle column. x = m from the west edge.
 */
export function sectionCut(modules: ModuleConfig[]): { col: number; x: number } {
  const b = gridBox(modules);
  const door = modules.find((m) => m.row === b.maxRow && m.wallConfigs?.south === "door");
  if (door) {
    const col = door.col - b.minCol;
    return { col, x: Math.round((col * MODULE_EXT_M + MODULE_EXT_M / 2 + doorOffset(door, "south")) * 100) / 100 };
  }
  const col = Math.floor((b.maxCol - b.minCol) / 2);
  return { col, x: col * MODULE_EXT_M + MODULE_EXT_M / 2 };
}

/** 5.27 (A5): downpipes on the north gutter: one up to 6 m of gutter, two beyond (at the ends). */
export function downpipeCount(modules: ModuleConfig[]): number {
  return facadeWidth(modules, "north") > 6 ? 2 : 1;
}
