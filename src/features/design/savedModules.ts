/**
 * The ONE way saved modules are read back: browser copy (store), cloud copy
 * (projectSnapshot), sales server (permit-package/sales/server) and dashboard
 * cost (projectCost). Pure, no browser needed; never changes the saved data.
 *
 * Projects saved before A2 (8 Dec 2026) had every side toward a neighbour open;
 * walls nobody touched are moved to today's defaults (closed bathrooms, doors).
 * Walls set by hand stay.
 */
import { upgradeAutomaticWalls } from "./defaultLayout";
import { cleanDoorSpec } from "./door";
import { cellKey, OFFSET, OPPOSITE, SIDES } from "./houseWalls";
import { normalizeRotation } from "./layoutRotation";
import { computeWallConfigs } from "./moduleDefaults";
import type { FurnitureOverride, ModuleConfig } from "./store";

/**
 * Saved next to the modules: "these walls are already the A2 ones", so an open
 * side is the user's choice ("same room") and is not repaired on the next load.
 */
export const WALLS_VERSION = 2;

const MODULE_SZ = 3;

/** 5.29: stored door choices, invalid values dropped (non-destructive load). */
function cleanDoors(v: unknown): ModuleConfig["doors"] {
  const out: NonNullable<ModuleConfig["doors"]> = {};
  if (!v || typeof v !== "object") return out;
  for (const s of SIDES) {
    const spec = cleanDoorSpec((v as Record<string, unknown>)[s]);
    if (Object.keys(spec).length) out[s] = spec;
  }
  return out;
}

/** Remove any corrupted position values. */
function cleanOverrides(v: ModuleConfig["furnitureOverrides"] | undefined): ModuleConfig["furnitureOverrides"] {
  const inRange = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= -0.5 && n <= MODULE_SZ + 0.5;
  const out: Record<string, Record<string, FurnitureOverride>> = {};
  for (const [preset, items] of Object.entries(v ?? {})) {
    out[preset] = {};
    for (const [id, ov] of Object.entries(items)) {
      const clean: FurnitureOverride = {};
      if (inRange(ov.x)) clean.x = ov.x;
      if (inRange(ov.z)) clean.z = ov.z;
      if (typeof ov.rotation === "number" && Number.isFinite(ov.rotation)) clean.rotation = ov.rotation;
      if (typeof ov.color === "string") clean.color = ov.color;
      if (Object.keys(clean).length > 0) out[preset][id] = clean;
    }
  }
  return out;
}

/** Old 20 cm walls → 25 cm. */
function cleanThickness(t: ModuleConfig["wallThicknessConfigs"]): ModuleConfig["wallThicknessConfigs"] {
  if (!t || !SIDES.some((s) => (t[s] as number) === 20)) return t;
  const out = { ...t };
  for (const s of SIDES) if ((out[s] as number) === 20) out[s] = 25;
  return out;
}

/**
 * A door set on both modules of a pair. The old defaults never made one, and the
 * old editor changed one module at a time: the house already has A2 walls.
 */
function hasDoorBetweenRooms(modules: ModuleConfig[]): boolean {
  const byKey = new Map(modules.map((m) => [cellKey(m.row, m.col), m]));
  return modules.some((m) => SIDES.some((s) => {
    const next = byKey.get(cellKey(m.row + OFFSET[s][0], m.col + OFFSET[s][1]));
    return m.wallConfigs?.[s] === "door" && next?.wallConfigs?.[OPPOSITE[s]] === "door";
  }));
}

/** @param wallsVersion `wallsVersion` saved with the modules (missing on older projects). */
export function readSavedModules(saved: unknown, wallsVersion?: unknown): ModuleConfig[] {
  if (!Array.isArray(saved) || saved.length === 0) return [];
  const modules = saved as ModuleConfig[];
  // very old or damaged rows without a place or a room type: nothing to work out, left as saved
  if (!modules.every((m) => Number.isInteger(m?.row) && Number.isInteger(m?.col) && typeof m?.moduleType === "string")) return modules;
  const occupied = new Set(modules.map((m) => cellKey(m.row, m.col)));
  const settled = (typeof wallsVersion === "number" && wallsVersion >= WALLS_VERSION) || hasDoorBetweenRooms(modules);
  const cleaned = modules.map((m): ModuleConfig => {
    // all solid / shared in an old project = never configured
    const untouched = !m.wallConfigs || (!settled && SIDES.every((s) => m.wallConfigs[s] === "solid" || m.wallConfigs[s] === "shared"));
    return {
      ...m,
      wallConfigs: untouched ? computeWallConfigs(m.row, m.col, occupied, m.moduleType) : { ...m.wallConfigs },
      furnitureOverrides: cleanOverrides(m.furnitureOverrides),
      wallThicknessConfigs: cleanThickness(m.wallThicknessConfigs),
      layoutRotation: normalizeRotation(m.layoutRotation),
      ...(m.doors ? { doors: cleanDoors(m.doors) } : {}),
    };
  });
  return settled ? cleaned : upgradeAutomaticWalls(cleaned);
}
