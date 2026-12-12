/**
 * Predefined houses of the Land step. Names and descriptions: messages
 * `quickPresets.<id>`. 8.05: they follow the placement principles
 * (features/design/placement, checked in templates.test.ts). Row 0 is north.
 */
import type { GridCell } from "./store";

export interface QuickPreset {
  id: string;
  icon: string;
  modules: number;
  area: string;
  cells: GridCell[];
}

/** Rows of module types, north first; null = no module. */
function preset(id: string, icon: string, rows: (string | null)[][]): QuickPreset {
  const cells = rows.flatMap((line, row) => line.flatMap((moduleType, col) => (moduleType ? [{ row, col, moduleType }] : [])));
  return { id, icon, modules: cells.length, area: `${cells.length * 9}m²`, cells };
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
