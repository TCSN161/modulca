import { applyCells, findPreset, presetCells } from "@/features/design/projectTemplate";
import { useDesignStore } from "@/features/design/store";
import { useLandStore } from "@/features/land/store";
import { ANNEX_TYPES } from "@/features/design/annex/annexTypes";
import type { HeightVariant } from "@/features/design/annex/moduleHeight";
import type { GridCell } from "@/features/land/types";
import { findBusinessUse } from "@/features/showcase/business";
import { cellsOf, findUse, type UseCase } from "@/features/showcase/uses";

/** The modules of a public model (/uses/[slug]) with the layout and the height shown on its page. */
export const cellsWithLayout = (use: UseCase) =>
  cellsOf(use).map((cell, i) => ({ ...cell, moduleType: use.modules[i].type, layoutPreset: use.modules[i].preset }));

/** What a public page opens as a project. */
export interface StartModel { slug: string; cells: GridCell[]; height?: HeightVariant; /** Rendered plan: public/images/plans/<plan>.webp */ plan: string }

/** The model behind ?use=<slug>: an annex use, a concept that has a template, or the model of an annex type (annexTypes.ts). */
export function findStartModel(slug: string | null | undefined): StartModel | undefined {
  const use = findUse(slug);
  if (use) return { slug: use.slug, cells: cellsWithLayout(use), height: use.height, plan: `uses/${use.slug}` };
  const preset = findPreset(findBusinessUse(slug)?.template ?? ANNEX_TYPES.find((a) => a.model === slug)?.model);
  return preset && slug ? { slug, cells: presetCells(preset), plan: preset.id } : undefined;
}

/** Put a public model on the open visitor project and keep it in this browser. */
export function startUseProject(model: StartModel): void {
  useDesignStore.setState({ moduleFixtures: {}, selectedModule: null, selectedFurniture: null });
  applyCells(model.cells, model.height);
  useLandStore.getState().setGridRotation(0);
  useDesignStore.getState().saveToLocalStorage();
}
