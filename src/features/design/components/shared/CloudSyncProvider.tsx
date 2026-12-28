"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAuthStore } from "@/features/auth/store";
import { useDesignStore } from "../../store";
import { applyProjectSnapshot, knownProjectName, rememberLoadedProject, saveActiveProject } from "../../projectSnapshot";
import { switchProjectScope } from "../../switchProject";
import { useLandStore } from "@/features/land/store";
import { hasPendingSelectedProducts, subscribeSelectedProducts } from "../../productSelection";
import { loadProject, saveProject, listProjects } from "@/features/auth/projectService";
import { PlanBlockedNotice } from "@/features/plan-limits/components/PlanBlockedNotice";
import SaveConflictNotice from "./SaveConflictNotice";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { GUEST_SCOPE, isBrowserOnlyProject } from "@/shared/lib/projectScope";
import GuestProjectLayer from "@/features/guest-project/components/GuestProjectLayer";
import { ProjectLoadingContext } from "../../hooks/useProjectReady";

/**
 * CloudSyncProvider — wraps the project layout to handle:
 * 1. Loading project data from Supabase on mount (cloud → store)
 * 2. Migrating localStorage projects to Supabase on first auth
 * 3. Debounced auto-save on store changes
 *
 * Render this inside the project [id] layout.
 */

const MIGRATION_KEY = "modulca-cloud-migrated";
const DEBOUNCE_MS = 5000; // auto-save after 5s of inactivity

/** What the auto-save watches, as it is in the stores now. */
const watchedNow = () => {
  const d = useDesignStore.getState();
  return [d.modules, d.finishLevel, d.styleDirection, d.savedRenders, d.viewerPrefs, useLandStore.getState().gridCells] as const;
};

export default function CloudSyncProvider({ children }: { children: React.ReactNode }) {
  const projectId = useProjectId();
  const { isAuthenticated, userId } = useAuthStore();
  const loadedRef = useRef(false);
  const startedKeyRef = useRef<string | null>(null);
  // The project as just read from the cloud (old walls repaired): not a change to save
  const asLoadedRef = useRef<ReturnType<typeof watchedNow> | null>(null);
  const [hydrated, setHydrated] = useState(false);
  // 1.10: the user:project whose cloud load has settled; pages show a skeleton until then
  const [cloudDoneKey, setCloudDoneKey] = useState<string | null>(null);
  const cloudKey = `${userId ?? ""}:${projectId}`;
  const cloudLoading =
    isAuthenticated && !!userId && !isBrowserOnlyProject(projectId) && cloudDoneKey !== cloudKey;

  // ── 0. Stores hold this project's local data, before any page effect runs ──
  useLayoutEffect(() => {
    switchProjectScope(projectId);
  }, [projectId]);

  // ── 1. Cloud Load: Hydrate design store from Supabase on mount ──
  useEffect(() => {
    if (loadedRef.current) {
      // Only one cloud load per mount: a different user:project will not load, so don't wait on it
      const k = `${userId ?? ""}:${projectId}`;
      if (k !== startedKeyRef.current) setCloudDoneKey(k);
      return;
    }
    if (!isAuthenticated || !userId) {
      setHydrated(true);
      return;
    }
    if (isBrowserOnlyProject(projectId)) {
      setHydrated(true);
      return;
    }

    loadedRef.current = true;
    const key = `${userId}:${projectId}`;
    startedKeyRef.current = key;

    loadProject(userId, projectId)
      .then((result) => {
        if (!result.ok) {
          setHydrated(true);
          setCloudDoneKey(key);
          return;
        }

        const d = result.value.data as Record<string, unknown>;

        // Hydrate design + land + products (single restore path)
        applyProjectSnapshot(d, { projectId });
        // The version this tab edits: a save never writes over a newer one from another tab
        rememberLoadedProject(result.value);
        if (Array.isArray(d.modules) && d.modules.length > 0) asLoadedRef.current = watchedNow();
        // BUG-ST06: local product edits newer than the cloud copy were kept; send them up.
        if (hasPendingSelectedProducts(projectId)) setProductsVersion((v) => v + 1);

        setHydrated(true);
        setCloudDoneKey(key);
      })
      .catch(() => {
        setHydrated(true);
        setCloudDoneKey(key);
      });
  }, [isAuthenticated, userId, projectId]);

  // ── 2. localStorage → Supabase migration on first auth ──
  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    // Only migrate once
    try {
      if (localStorage.getItem(MIGRATION_KEY)) return;
    } catch {
      return;
    }

    (async () => {
      try {
        // Check if user already has cloud projects
        const existing = await listProjects(userId);
        if (existing.length > 0) {
          // User already has cloud projects, skip migration
          localStorage.setItem(MIGRATION_KEY, "1");
          return;
        }

        // Load local projects
        const localRaw = localStorage.getItem("modulca-projects");
        if (!localRaw) {
          localStorage.setItem(MIGRATION_KEY, "1");
          return;
        }

        const localProjects = JSON.parse(localRaw);
        if (!Array.isArray(localProjects) || localProjects.length === 0) {
          localStorage.setItem(MIGRATION_KEY, "1");
          return;
        }

        // Migrate each local project to Supabase
        for (const lp of localProjects) {
          if (!lp.name || !lp.data) continue;
          await saveProject(userId, { name: lp.name, data: lp.data });
        }

        localStorage.setItem(MIGRATION_KEY, "1");
        console.info(`[CloudSync] Migrated ${localProjects.length} local project(s) to cloud`);
      } catch (err) {
        console.warn("[CloudSync] Migration failed:", err);
      }
    })();
  }, [isAuthenticated, userId]);

  // ── 3. Debounced auto-save on design store changes ──
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modules = useDesignStore((s) => s.modules);
  const finishLevel = useDesignStore((s) => s.finishLevel);
  const styleDirection = useDesignStore((s) => s.styleDirection);
  // BUG-ST27: a new or removed render must reach the project row too
  const savedRenders = useDesignStore((s) => s.savedRenders);
  const viewerPrefs = useDesignStore((s) => s.viewerPrefs);
  // Rooms changed on Land must reach the row too, or a reload brings the old ones back
  const gridCells = useLandStore((s) => s.gridCells);
  // BUG-ST06: products live outside the design store; a user change bumps this
  const [productsVersion, setProductsVersion] = useState(0);
  useEffect(
    () =>
      subscribeSelectedProducts((source) => {
        if (source === "user") setProductsVersion((v) => v + 1);
      }),
    [],
  );

  useEffect(() => {
    // Skip if not authenticated, or a demo / visitor project
    if (!isAuthenticated || !userId || isBrowserOnlyProject(projectId)) return;
    if (!hydrated) return; // don't save before initial load
    if (modules.length === 0) return; // nothing to save
    // Opening a project never writes it back; the first real change does
    if (asLoadedRef.current && productsVersion === 0) {
      const now = [modules, finishLevel, styleDirection, savedRenders, viewerPrefs, gridCells];
      if (asLoadedRef.current.every((v, i) => v === now[i])) return;
    }
    asLoadedRef.current = null;

    // Clear previous timer
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    // Debounced save
    saveTimerRef.current = setTimeout(() => {
      // This project's own name; unknown → the row keeps its name (the shared
      // active-project key may belong to a project open in another tab)
      // Single save path: snapshot (design + land + products) + active-project binding
      saveActiveProject(userId, knownProjectName(projectId), projectId).catch((err) => {
        console.warn("[CloudSync] Auto-save failed:", err);
      });
    }, DEBOUNCE_MS);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [isAuthenticated, userId, projectId, hydrated, modules, finishLevel, styleDirection, savedRenders, productsVersion, gridCells, viewerPrefs]);

  return (
    <ProjectLoadingContext.Provider value={cloudLoading}>
      {children}
      <PlanBlockedNotice />
      <SaveConflictNotice />
      {projectId === GUEST_SCOPE && <GuestProjectLayer />}
    </ProjectLoadingContext.Provider>
  );
}
