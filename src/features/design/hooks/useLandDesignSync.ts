"use client";

import { useEffect } from "react";
import { useDesignStore } from "../store";
import { useLandStore } from "@/features/land/store";

/**
 * Every step that shows the design calls this: restore the saved design, then
 * bring it in line with the land grid. Reads the stores inside the effect so it
 * never acts on another project's values left over from an earlier render.
 */
export function useLandDesignSync(): void {
  const gridCells = useLandStore((s) => s.gridCells);
  const gridRotation = useLandStore((s) => s.gridRotation);
  // Re-run when the design is (re)loaded, e.g. from the cloud
  const modules = useDesignStore((s) => s.modules);

  useEffect(() => {
    if (useDesignStore.getState().modules.length === 0) {
      useDesignStore.getState().loadFromLocalStorage();
    }
    const land = useLandStore.getState();
    useDesignStore.getState().syncWithLand(land.gridCells, land.gridRotation, land.northPivot ?? null);
  }, [gridCells, gridRotation, modules]);
}
