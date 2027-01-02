/**
 * 5.17 — "Vreau o anexă" entry: start an annex project without painting
 * modules on the map (W50 goal 1, test-2 finding 4 Dec 2026).
 *
 * The user picks an annex type → module height → furnished preset; this file
 * places the one module automatically and hands over to the normal design
 * flow (layout, PermitTracker route, render, presentation). Data comes from
 * annexTypes.ts / moduleHeight.ts / layouts.ts — nothing is duplicated here.
 */
import { useDesignStore } from "../store";
import { useLandStore, type GridCell } from "@/features/land/store";
import { getPresetsForType } from "../layouts";
import { ANNEX_TYPES, type AnnexType } from "./annexTypes";
import { HEIGHT_ORDER, type HeightVariant } from "./moduleHeight";

/** Kinds that exist only as permit-question options, not as something to design. */
const PERMIT_ONLY = new Set(["terrace-pergola", "other"]);

/** Annex types offered by the entry: the ones with presets first, then the "coming soon" ones. */
export const ANNEX_ENTRY_TYPES: AnnexType[] = [
  ...ANNEX_TYPES.filter((a) => a.status === "active" && a.roomType && !PERMIT_ONLY.has(a.kind)),
  ...ANNEX_TYPES.filter((a) => a.status === "soon"),
];

/** The layouts offered for a type: the ones made for a ready model (`onAsk`) stay with that model. */
export const annexPresets = (a: AnnexType) => (a.roomType ? getPresetsForType(a.roomType).filter((p) => !p.onAsk) : []);

/** Can the user start this type now (a room type with at least one preset, or a ready model)? */
export function isAnnexStartable(a: AnnexType): boolean {
  return !!a.model || (a.status === "active" && annexPresets(a).length > 0);
}

/** Height variants allowed for a type: low only when the type's clear height allows it. */
export function allowedHeights(a: AnnexType): HeightVariant[] {
  return a.lowModuleOk ? HEIGHT_ORDER : HEIGHT_ORDER.filter((v) => v !== "low");
}

/**
 * The land grid with exactly one module of `roomType`. If the land already
 * has a grid (a drawn plot), every module is cleared and the annex goes on
 * its first cell (north-west); otherwise a one-cell grid is made at 0,0.
 */
export function annexStartCells(existing: GridCell[], roomType: string): GridCell[] {
  if (existing.length === 0) return [{ row: 0, col: 0, moduleType: roomType }];
  const first = [...existing].sort((a, b) => a.row - b.row || a.col - b.col)[0];
  return existing.map((c) => ({
    row: c.row,
    col: c.col,
    moduleType: c.row === first.row && c.col === first.col ? roomType : null,
  }));
}

/** How many modules the current project already has (the entry warns before replacing them). */
export function placedModuleCount(): number {
  const land = useLandStore.getState().gridCells.filter((c) => c.moduleType !== null).length;
  return Math.max(land, useDesignStore.getState().modules.length);
}

export interface AnnexStart {
  roomType: string;
  height: HeightVariant;
  presetId: string;
}

/**
 * Put the annex on the design + land stores (design first, then land, so the
 * land → design sync finds them in agreement) and save the design locally.
 */
export function startAnnexProject({ roomType, height, presetId }: AnnexStart): void {
  const land = useLandStore.getState();
  const cells = annexStartCells(land.gridCells, roomType);
  const placed = cells.find((c) => c.moduleType !== null)!;

  const design = useDesignStore.getState();
  useDesignStore.setState({ moduleFixtures: {}, selectedModule: null, selectedFurniture: null });
  design.setModulesFromGrid(cells, land.gridRotation);
  design.updateModuleConfig(placed.row, placed.col, {
    layoutPreset: presetId,
    heightVariant: height === "standard" ? undefined : height,
  });
  useDesignStore.getState().saveToLocalStorage();

  const hadGrid = land.gridCells.length > 0;
  land.setGridCells(cells);
  if (!hadGrid) land.setGridRotation(0);
}
