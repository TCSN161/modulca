/**
 * Furniture of the business templates (businessLayouts.ts), real size, generic shapes without brands or text.
 * Source: scripts/blender/business_pieces.py. Same pattern as furnitureVariantsE1.ts.
 */
import type { FurnitureVariant } from "./furnitureVariants";

export type BusinessType = "pastry-case" | "espresso-machine" | "scale-model" | "sample-board" | "plans-board";

const v = (id: string, type: BusinessType, ro: string, en: string, nl: string, w: number, d: number, h: number): FurnitureVariant =>
  ({ id, type, label: { ro, en, nl }, w, d, h, glb: `/models/real/${id}.glb` });

export const BUSINESS_VARIANTS: Record<BusinessType, FurnitureVariant[]> = {
  "pastry-case": [v("pastry-case-90", "pastry-case", "Vitrină pentru patiserie 90", "Pastry case 90", "Gebakvitrine 90", 0.9, 0.6, 0.9)],
  "espresso-machine": [v("espresso-machine-54", "espresso-machine", "Espressor cu două grupuri", "Two-group espresso machine", "Espressomachine met twee groepen", 0.54, 0.5, 0.45)],
  "scale-model": [v("scale-model-100", "scale-model", "Machetă pe soclu 100×100", "Scale model on a stand 100×100", "Maquette op sokkel 100×100", 1.0, 1.0, 0.9)],
  "sample-board": [v("sample-board-120", "sample-board", "Panou cu mostre 120", "Sample board 120", "Stalenbord 120", 1.2, 0.04, 1.0)],
  "plans-board": [v("plans-board-140", "plans-board", "Panou cu planuri 140", "Plans board 140", "Plattegrondenbord 140", 1.4, 0.04, 1.0)],
};

export const BUSINESS_LABELS: Record<string, BusinessType> = {
  "pastry case": "pastry-case",
  "espresso machine": "espresso-machine",
  "scale model": "scale-model",
  "sample board": "sample-board",
  "plans board": "plans-board",
};
