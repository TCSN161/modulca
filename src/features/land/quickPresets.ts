/**
 * Predefined houses of the Land step. Names and descriptions: messages
 * `quickPresets.<id>`. 8.05: they follow the placement principles
 * (features/design/placement, checked in templates.test.ts). Row 0 is north.
 */
import { builtAreaM2 } from "@/features/design/sharedWalls";
import type { GridCell } from "./store";

export interface QuickPreset {
  id: string;
  icon: string;
  modules: number;
  /** Built area with shared walls, m² (the same number as later in the project). */
  areaM2: number;
  cells: GridCell[];
}

/** Rows of module types, north first; null = no module. */
function preset(id: string, icon: string, rows: (string | null)[][]): QuickPreset {
  const cells = rows.flatMap((line, row) => line.flatMap((moduleType, col) => (moduleType ? [{ row, col, moduleType }] : [])));
  return { id, icon, modules: cells.length, areaM2: builtAreaM2(cells), cells };
}

export const QUICK_PRESETS: QuickPreset[] = [
  preset("studio", "🏠", [["living", "bathroom"]]),
  preset("small-house", "🏡", [
    ["bathroom", "bedroom"],
    ["kitchen", "living"],
  ]),
  preset("family-home", "🏘️", [
    ["bathroom", "hallway", "bedroom"],
    ["kitchen", "living", "bedroom"],
  ]),
  preset("large-home", "🏛️", [
    ["bedroom", "hallway", "bedroom", "bathroom"],
    ["bathroom", "hallway", "bedroom", null],
    ["kitchen", "living", "office", null],
  ]),
  preset("villa", "🏰", [
    ["bedroom", "hallway", "bedroom"],
    ["bedroom", "hallway", "bedroom"],
    ["bathroom", "living", "bathroom"],
    ["kitchen", "living", "office"],
  ]),
];
