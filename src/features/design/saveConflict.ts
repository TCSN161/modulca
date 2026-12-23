/**
 * Projects this tab must not save any more: another tab saved them after this
 * tab loaded its copy. Shown by SaveConflictNotice until the page is reloaded.
 */

import { create } from "zustand";

interface SaveConflictState {
  projectIds: string[];
  report: (projectId: string) => void;
}

export const useSaveConflictStore = create<SaveConflictState>((set) => ({
  projectIds: [],
  report: (projectId) =>
    set((s) => (s.projectIds.includes(projectId) ? s : { projectIds: [...s.projectIds, projectId] })),
}));

export const hasSaveConflict = (projectId: string | undefined): boolean =>
  !!projectId && useSaveConflictStore.getState().projectIds.includes(projectId);
