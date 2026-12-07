/**
 * The last plan-limit refusal, shown by PlanBlockedNotice (5.15). Written by the save and render paths; stays
 * empty while the server enforces nothing.
 */

import { create } from "zustand";
import type { PlanBlock } from "./errors";

interface PlanBlockState {
  block: PlanBlock | null;
  /** The refused project; undefined when a new one was refused. */
  projectId?: string;
  report: (block: PlanBlock, projectId?: string) => void;
  clear: () => void;
}

export const usePlanBlockStore = create<PlanBlockState>((set) => ({
  block: null,
  projectId: undefined,
  report: (block, projectId) => set({ block, projectId }),
  clear: () => set({ block: null, projectId: undefined }),
}));
