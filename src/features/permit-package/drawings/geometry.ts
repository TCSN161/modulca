/**
 * Pure geometry for the P2 drawing set: scale, vertical build-up, supports
 * per foundation variant, openings per façade. Metres unless noted.
 * Draft values (R7 §5, moduleHeight.ts), not checked by an engineer.
 */
import { heightSpec } from "@/features/design/annex/moduleHeight";
import type { ModuleConfig, WallSide, WallType } from "@/features/design/store";
import type { FoundationVariant, PackageLevel, ProjectData } from "../types";
import { MODULE_EXT_M } from "../projectData";
import { FLOOR_CASSETTE_M, GROUND_GAP_M, MODULE_WALL_M } from "@/features/design/specs/moduleSpec";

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
  /** Ground → underside of the floor cassette (supports zone). */
  groundGap: number;
  floor: number;
  clear: number;
  roof: number;
  total: number;
  /** Levels relative to ±0,00 = finished floor. */
  groundLevel: number;
  topLevel: number;
}

/**
 * Vertical build-up. Low module: 0.15 + 0.25 + 1.90 + 0.20 = 2.50 m (R7 §5).
 * Pads and screw piles leave 0.15 m under the floor; a concrete slab 0.10 m.
 */
export function buildUp(p: Pick<ProjectData, "heightVariant" | "foundation">): BuildUp {
  const h = heightSpec(p.heightVariant);
  const groundGap = p.foundation === "concrete" ? 0.1 : GROUND_GAP_M; // piles are cut to the same level as pads
  const floor = FLOOR_CASSETTE_M;
  const roofNominal = h.totalM - GROUND_GAP_M - floor - h.clearM;
  const roof = Math.max(0.2, Math.round(roofNominal * 100) / 100);
  const total = Math.round((groundGap + floor + h.clearM + roof) * 100) / 100;
  return {
    groundGap, floor, clear: h.clearM, roof, total,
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
    const centre = fromWestOrNorth + MODULE_EXT_M / 2;
    const total = facadeWidth(modules, side);
    // Seen from outside: south and west run with the grid, north and east mirrored.
    const c = side === "south" || side === "west" ? centre : total - centre;
    out.push({
      kind: wt,
      x: Math.round((c - width / 2) * 100) / 100,
      width,
      sill: wt === "door" ? 0 : Math.max(0.6, Math.round((h.windowTopM - 1.0) * 100) / 100),
      head: wt === "door" ? h.doorM : h.windowTopM,
    });
  }
  return out;
}

export const SIDE_RO: Record<WallSide, string> = { north: "Nord", south: "Sud", east: "Est", west: "Vest" };
