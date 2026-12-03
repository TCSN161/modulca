"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useAuthReady } from "./useAuthReady";

/**
 * True while CloudSyncProvider is still fetching this project from the cloud.
 * Outside the provider nothing is pending, so the default is false.
 */
export const ProjectLoadingContext = createContext(false);

/**
 * True once the page can trust the design store for this project (1.10):
 * mounted on the client (localStorage read), auth session known, and the
 * cloud copy loaded. Use it to show a neutral skeleton instead of an
 * "empty project" state that flashes before the project arrives.
 */
export function useProjectReady(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const authReady = useAuthReady();
  const cloudLoading = useContext(ProjectLoadingContext);
  return mounted && authReady && !cloudLoading;
}
