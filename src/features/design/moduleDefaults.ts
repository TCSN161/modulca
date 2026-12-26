/**
 * Defaults for a freshly placed module (label, walls, thickness, style
 * materials). Shared by the design store and the land → design sync.
 */

import { MODULE_TYPES } from "@/shared/types";
import { ANNEX_DEFAULT_WALLS } from "./annex/annexTypes";
import { computeHouseWalls, type HouseCell } from "./houseWalls";
import type { WallConfigs, WallSide, WallThickness, WallThicknessConfigs, WallType } from "./store";

export function generateLabel(moduleType: string, index: number): string {
  const mt = MODULE_TYPES.find((m) => m.id === moduleType);
  const base = mt ? mt.label.toUpperCase().replace(/\s+/g, "") : moduleType.toUpperCase();
  return index > 0 ? `${base}${String(index + 1).padStart(2, "0")}` : base;
}

/** Compute default wall thickness from wall type */
export function defaultThicknessForWallType(wallType: WallType): WallThickness {
  switch (wallType) {
    case "shared":  return 15; // interior shared wall — thinnest
    case "none":    return 15; // placeholder, no physical wall
    case "solid":   return 25; // standard exterior
    case "window":  return 25; // exterior with window
    case "window-high": return 25; // exterior with a small high window
    case "door":    return 25; // exterior with door
    default:        return 25;
  }
}

/** Auto-compute thickness configs from wall types */
export function computeWallThicknessDefaults(wallConfigs: WallConfigs): WallThicknessConfigs {
  return {
    north: defaultThicknessForWallType(wallConfigs.north),
    south: defaultThicknessForWallType(wallConfigs.south),
    east: defaultThicknessForWallType(wallConfigs.east),
    west: defaultThicknessForWallType(wallConfigs.west),
  };
}

/**
 * Default walls of one module.
 * - `house` = Map "row,col" → module type: A2 house-aware defaults
 *   (houseWalls.ts: closed bathrooms, partitions between rooms, doors toward
 *   circulation, one entrance per room on the access side).
 * - `house` = Set of occupied cells (no types): the pre-A2 defaults
 *   (`legacyWallConfigs`), kept to recognise walls that were still automatic
 *   in saved designs.
 */
export function computeWallConfigs(
  row: number,
  col: number,
  house: Set<string> | Map<string, string>,
  moduleType?: string,
  access?: WallSide,
): WallConfigs {
  if (house instanceof Set) return legacyWallConfigs(row, col, house, moduleType);
  const types = new Map(house);
  if (moduleType) types.set(`${row},${col}`, moduleType);
  return houseWallConfigs(types, access).get(`${row},${col}`)!;
}

/** "row,col" → layout, for the modules that have one. */
export const chosenLayouts = (modules: { row: number; col: number; layoutPreset?: string }[]): Map<string, string> =>
  new Map(modules.flatMap((m) => (m.layoutPreset ? [[`${m.row},${m.col}`, m.layoutPreset] as [string, string]] : [])));

/** A2 defaults for every module of a house ("row,col" → type). `layouts`: a bathroom with its own hall may open to the kitchen. */
export function houseWallConfigs(types: Map<string, string>, access?: WallSide, layouts?: Map<string, string>): Map<string, WallConfigs> {
  const cells: HouseCell[] = [...types].map(([k, moduleType]) => {
    const [row, col] = k.split(",").map(Number);
    return { row, col, moduleType, layoutPreset: layouts?.get(k) };
  });
  return computeHouseWalls(cells, access);
}

/** Pre-A2 defaults: open toward every neighbour, door south, windows everywhere. */
export function legacyWallConfigs(
  row: number,
  col: number,
  occupiedSet: Set<string>,
  moduleType?: string
): WallConfigs {
  const sides: WallSide[] = ["north", "south", "east", "west"];
  const deltas: Record<WallSide, string> = {
    north: `${row - 1},${col}`,
    south: `${row + 1},${col}`,
    west: `${row},${col - 1}`,
    east: `${row},${col + 1}`,
  };

  // Base: shared if neighbor, solid if exterior
  const cfg: WallConfigs = {
    north: occupiedSet.has(deltas.north) ? "shared" : "solid",
    south: occupiedSet.has(deltas.south) ? "shared" : "solid",
    west: occupiedSet.has(deltas.west) ? "shared" : "solid",
    east: occupiedSet.has(deltas.east) ? "shared" : "solid",
  };

  // Smart defaults: assign door + windows on exterior walls
  const exteriorSides = sides.filter((s) => cfg[s] === "solid");
  if (exteriorSides.length === 0) return cfg; // fully interior module

  // Rooms that don't get an exterior door (accessed via hallway/interior)
  const noExteriorDoor = ["bathroom", "storage"];
  // Rooms that prefer windows on all exterior walls
  const prefersWindows = ["bedroom", "living", "office", "kitchen"];
  // Terrace: open walls (none)
  const isOpenType = moduleType === "terrace";

  // 5.12 annex room types: fixed defaults (annex/annexTypes.ts ANNEX_DEFAULT_WALLS)
  const annex = ANNEX_DEFAULT_WALLS[moduleType || ""];

  if (isOpenType || annex === "open") {
    // Terrace / gazebo: exterior walls become "none" (open)
    for (const s of exteriorSides) cfg[s] = "none";
    return cfg;
  }
  if (annex) {
    for (const s of exteriorSides) cfg[s] = annex[s] ?? "solid";
    // the default door side is shared with a neighbour → door on another exterior wall
    const wantsDoor = Object.values(annex).includes("door");
    if (wantsDoor && !sides.some((s) => cfg[s] === "door")) {
      const s = (["south", "east", "west", "north"] as WallSide[]).find((d) => cfg[d] === "solid");
      if (s) cfg[s] = "door";
    }
    return cfg;
  }

  // Pick one exterior wall for the door (prefer south > east > west > north)
  const doorPriority: WallSide[] = ["south", "east", "west", "north"];
  if (!noExteriorDoor.includes(moduleType || "")) {
    for (const s of doorPriority) {
      if (cfg[s] === "solid") {
        cfg[s] = "door";
        break;
      }
    }
  }

  // Assign windows on remaining solid exterior walls for room types that want them
  if (prefersWindows.includes(moduleType || "")) {
    for (const s of exteriorSides) {
      if (cfg[s] === "solid") cfg[s] = "window";
    }
  }

  // Bathroom: one small window if it has an exterior wall (not the door one)
  if (moduleType === "bathroom") {
    for (const s of exteriorSides) {
      if (cfg[s] === "solid") { cfg[s] = "window"; break; }
    }
  }

  return cfg;
}

/** Maps style direction → default floor/wall materials */
export const STYLE_DEFAULTS: Record<string, { floor: string; wall: string }> = {
  scandinavian: { floor: "oak", wall: "alabaster" },
  industrial: { floor: "concrete", wall: "slate" },
  "warm-contemporary": { floor: "walnut", wall: "sage" },
  mediterranean: { floor: "terracotta", wall: "cream" },
  "japanese-wabi-sabi": { floor: "bamboo", wall: "parchment" },
  "traditional-romanian": { floor: "oak", wall: "ivory" },
  "biophilic-organic": { floor: "oak", wall: "moss" },
  "eclectic-mixed": { floor: "walnut", wall: "sand" },
};
