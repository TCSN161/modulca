import { applyCells } from "@/features/design/projectTemplate";
import { useDesignStore } from "@/features/design/store";
import { useLandStore } from "@/features/land/store";
import { cellsOf, type UseCase } from "@/features/showcase/uses";

/** The modules of a public model (/uses/[slug]) with the layout and the height shown on its page. */
export const cellsWithLayout = (use: UseCase) =>
  cellsOf(use).map((cell, i) => ({ ...cell, moduleType: use.modules[i].type, layoutPreset: use.modules[i].preset }));

/** Put a public model on the open visitor project and keep it in this browser. */
export function startUseProject(use: UseCase): void {
  useDesignStore.setState({ moduleFixtures: {}, selectedModule: null, selectedFurniture: null });
  applyCells(cellsWithLayout(use), use.height);
  useLandStore.getState().setGridRotation(0);
  useDesignStore.getState().saveToLocalStorage();
}
