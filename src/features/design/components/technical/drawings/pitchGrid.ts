/**
 * 5.36: Technical-tab drawings on the shared-wall grid (sharedWalls.ts,
 * decision §1a): modules keep their 3.00 m box on a 2.75 m pitch, so
 * neighbours overlap by one 25 cm wall. All values in mm along one run of
 * n grid cells (columns or rows); a single module is 0 … 3000 as before.
 */
import { GRID_PITCH_M, MODULE_OUTER_M, WALL_M, rowLength } from "../../../sharedWalls";

const mm = (m: number) => Math.round(m * 1000);

/** Outside length of n cells, mm: 3000 · 5750 · 8500. */
export const gridSpanMm = (n: number): number => mm(rowLength(n));

/** Start of cell i (north / west face of its 3 m box), mm: 0 · 2750 · 5500. */
export const cellStartMm = (i: number): number => mm(i * GRID_PITCH_M);

/** Centre of cell i, mm: 1500 · 4250. */
export const cellCentreMm = (i: number): number => mm(i * GRID_PITCH_M + MODULE_OUTER_M / 2);

/**
 * Dimension stops along n cells, mm: the outer faces and the axis of every
 * shared wall between them (2 cells → 0 · 2875 · 5750; 1 cell → 0 · 3000).
 */
export function gridAxesMm(n: number): number[] {
  if (n <= 0) return [];
  const inner = Array.from({ length: n - 1 }, (_, k) => mm((k + 1) * GRID_PITCH_M + WALL_M / 2));
  return [0, ...inner, gridSpanMm(n)];
}

/**
 * Position of a grid line for piles / supports, mm, in cell units g ∈ [0, n]
 * (halves = cell centres): 0 and n are the outer faces, an integer between
 * them is a shared-wall axis, g + 0.5 the centre of cell g.
 */
export function gridLineMm(g: number, n: number): number {
  if (g <= 0) return 0;
  if (g >= n) return gridSpanMm(n);
  if (!Number.isInteger(g)) return cellCentreMm(Math.floor(g));
  return mm(g * GRID_PITCH_M + WALL_M / 2);
}
