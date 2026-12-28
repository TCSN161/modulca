"use client";

/**
 * Project snapshot — the ONE place that assembles / restores projects.data.
 * ────────────────────────────────────────────────────────────────────────
 * Replaces the 4 hand-built payloads that used to live in FinalizePage,
 * useSaveDesign, CloudSaveButton and CloudSyncProvider
 * (MCA-SPEC-EXPRESS-MODE-v1 §5, MAIN row). Express uses the same functions.
 *
 * Lives in features/design (not auth/projectService) so the persistence
 * service stays free of store imports.
 */

import { useDesignStore } from "./store";
import {
  getSelectedProducts,
  setSelectedProducts,
  parseSelectedProducts,
  hasPendingSelectedProducts,
  clearPendingSelectedProducts,
} from "./productSelection";
import { toPersistedRender } from "./renderStorage";
import { hasSaveConflict, useSaveConflictStore } from "./saveConflict";
import { cleanViewerPrefs } from "./viewerPrefs";
import { readSavedModules, WALLS_VERSION } from "./savedModules";
import { copyStoresToProject } from "./switchProject";
import { isCloudProjectId, migrateInlineRenders } from "./renderSync";
import { useLandStore } from "@/features/land/store";
import { DEMO_SCOPE, DRAFT_SCOPE, GUEST_SCOPE, getProjectScope } from "@/shared/lib/projectScope";
import { planBlockFromSaveError } from "@/features/plan-limits/errors";
import { usePlanBlockStore } from "@/features/plan-limits/blockStore";
import { landToProjectData, landFromProjectData } from "@/features/land/persistence";
import { revOf, REV_KEY } from "./projectRev";
import {
  saveProject,
  type ProjectDesignData,
  type ProjectRecord,
  type ProjectResult,
} from "@/features/auth/projectService";

export const ACTIVE_PROJECT_KEY = "modulca-active-project";

/** design store + land (BUG-X02) + selected products (BUG-X03) */
export function getProjectSnapshot(): ProjectDesignData {
  const d = useDesignStore.getState();
  return {
    modules: d.modules,
    wallsVersion: WALLS_VERSION,
    finishLevel: d.finishLevel,
    styleDirection: d.styleDirection ?? undefined,
    styleDescription: d.styleDescription,
    stylePhoto: d.stylePhoto,
    moodboardPins: d.moodboardPins,
    // Stored renders go out as { storagePath, meta } with no image bytes (5.11)
    savedRenders: d.savedRenders.map(toPersistedRender),
    moduleFixtures: d.moduleFixtures as Record<string, unknown>,
    viewerPrefs: d.viewerPrefs,
    landBaseline: d.landBaseline,
    orientation: d.orientation,
    ...landToProjectData(useLandStore.getState().getSnapshot()),
    selectedProducts: getSelectedProducts(),
  };
}

/**
 * Inverse of getProjectSnapshot: hydrate design + land + products from projects.data.
 * BUG-ST06: products edited locally and not yet saved for `opts.projectId` are kept
 * (the cloud copy is older); the next auto-save sends them up.
 */
export function applyProjectSnapshot(
  data: Record<string, unknown>,
  opts: { projectId?: string } = {},
): void {
  const patch: Record<string, unknown> = {};
  if (Array.isArray(data.modules) && data.modules.length > 0) {
    // same reading as the browser copy: old automatic walls are repaired
    patch.modules = readSavedModules(data.modules, data.wallsVersion);
    // Missing on projects saved before the land sync / orientation fix
    patch.landBaseline = data.landBaseline && typeof data.landBaseline === "object" ? data.landBaseline : null;
    patch.orientation = typeof data.orientation === "number" ? data.orientation : 1;
  }
  if (typeof data.finishLevel === "string") patch.finishLevel = data.finishLevel;
  if (typeof data.gridRotation === "number") patch.gridRotation = data.gridRotation;
  if (typeof data.styleDirection === "string") patch.styleDirection = data.styleDirection;
  if (typeof data.styleDescription === "string") patch.styleDescription = data.styleDescription;
  if (typeof data.stylePhoto === "string") patch.stylePhoto = data.stylePhoto;
  if (Array.isArray(data.moodboardPins)) patch.moodboardPins = data.moodboardPins;
  if (Array.isArray(data.savedRenders)) patch.savedRenders = data.savedRenders;
  if (data.moduleFixtures && typeof data.moduleFixtures === "object") patch.moduleFixtures = data.moduleFixtures;
  if (data.viewerPrefs) patch.viewerPrefs = cleanViewerPrefs(data.viewerPrefs);
  if (Object.keys(patch).length > 0) useDesignStore.setState(patch);

  useLandStore.getState().hydrate(landFromProjectData(data));
  if (Array.isArray(data.selectedProducts) && !hasPendingSelectedProducts(opts.projectId)) {
    setSelectedProducts(parseSelectedProducts(data.selectedProducts), { source: "cloud" });
  }
}

export interface ActiveProjectRef {
  id?: string;
  name?: string;
}

export function getActiveProject(): ActiveProjectRef {
  if (typeof window === "undefined") return {};
  // The saved ref is an account's project (maybe of someone who used this browser before)
  if (getProjectScope() === GUEST_SCOPE) return {};
  try {
    const raw = localStorage.getItem(ACTIVE_PROJECT_KEY);
    const p = raw ? JSON.parse(raw) : null;
    if (!p || typeof p !== "object") return {};
    return {
      id: typeof p.id === "string" ? p.id : undefined,
      name: typeof p.name === "string" ? p.name : undefined,
    };
  } catch {
    return {};
  }
}

/** The project made by saving the demo, until it is saved from its own pages */
let demoCopyId: string | null = null;

/**
 * What this tab knows of each project's row: the revision it loaded or last saved, and the name.
 * Module memory, so every tab has its own; the active-project key in localStorage is shared by all.
 */
const known = new Map<string, { rev: string | null; name?: string; record?: ProjectRecord; baseline?: string }>();

/** Call with the row a page loaded, right after applying it to the stores. */
export function rememberLoadedProject(record: ProjectRecord): void {
  known.set(record.id, { rev: revOf(record.data), name: record.name, record, baseline: JSON.stringify(getProjectSnapshot()) });
}

/** Only for tests: a fresh tab (module state otherwise lives as long as the test file) */
export function forgetLoadedProjects(): void {
  known.clear();
  useSaveConflictStore.setState({ projectIds: [] });
}

/** The project's name as this tab knows it; the shared active-project key only when it is the same project. */
export function knownProjectName(id: string | undefined): string | undefined {
  if (!id) return undefined;
  const active = getActiveProject();
  return known.get(id)?.name ?? (active.id === id ? active.name : undefined);
}

/**
 * The project a save without an id may update: the one this tab has open. Another tab
 * may have changed the active-project key since, so it counts only in the demo (for the
 * demo's own copy). A draft has no project yet: its first save makes one. A visitor's
 * project has no row either: it gets one only through claimGuestProject.
 */
export function getSaveTarget(): ActiveProjectRef {
  const scope = getProjectScope();
  if (scope === DEMO_SCOPE) {
    const active = getActiveProject();
    return active.id && active.id === demoCopyId ? active : {};
  }
  if (scope === DRAFT_SCOPE || scope === GUEST_SCOPE) return {};
  return { id: scope, name: knownProjectName(scope) };
}

const newRev = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/** One save at a time in a tab, so its own saves never look like another tab's. */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Save the current snapshot and bind it as the active project.
 * `id` defaults to the project this tab has open (update); none → insert. In the demo the
 * first save makes a new project, never an update of the user's own one.
 * `name` left out keeps the row's name. A project another tab saved after this tab
 * loaded it is not written (error CONFLICT), and this tab saves it no more.
 */
export function saveActiveProject(
  userId: string,
  name: string | undefined,
  id?: string,
): Promise<ProjectResult<ProjectRecord>> {
  const run = queue.then(() => saveNow(userId, name, id));
  queue = run.catch(() => undefined);
  return run;
}

async function saveNow(
  userId: string,
  name: string | undefined,
  id?: string,
): Promise<ProjectResult<ProjectRecord>> {
  // The visitor project has one way into an account: claimGuestProject
  if (getProjectScope() === GUEST_SCOPE) {
    return { ok: false, error: { code: "STORAGE_ERROR", message: "This project is kept only in this browser" } };
  }
  const startedAt = Date.now();
  const targetId = id ?? getSaveTarget().id;
  if (targetId && hasSaveConflict(targetId)) {
    return { ok: false, error: { code: "CONFLICT", message: "Saved in another tab; reload to continue" } };
  }
  // Lazy migration (5.11): old inline renders move to Storage before the row is written.
  if (isCloudProjectId(targetId)) {
    try {
      await migrateInlineRenders(userId, targetId);
    } catch {
      /* best effort: the row keeps the inline image */
    }
  }
  const rev = newRev();
  const seen = targetId ? known.get(targetId) : undefined;
  const snapshot = getProjectSnapshot();
  const baseline = JSON.stringify(snapshot);
  // Nothing changed since this tab loaded or saved it (e.g. the auto-save right after opening):
  // writing would only turn a second open tab into a conflict
  if (
    targetId && seen?.record && seen.baseline === baseline &&
    (name === undefined || name === seen.name) && !hasPendingSelectedProducts(targetId)
  ) {
    return { ok: true, value: seen.record };
  }
  const result = await saveProject(userId, {
    id: targetId,
    name,
    data: { ...snapshot, [REV_KEY]: rev },
    // A row this tab never loaded is written as before
    expectedRev: seen ? seen.rev : undefined,
  });
  if (!result.ok && result.error.code === "CONFLICT" && targetId) {
    useSaveConflictStore.getState().report(targetId);
    return result;
  }
  // 5.15: every editor save passes here, so a plan refusal is reported once for all of them
  const planBlock = result.ok ? null : planBlockFromSaveError(result.error);
  if (planBlock) usePlanBlockStore.getState().report(planBlock, targetId || undefined);
  else if (result.ok && usePlanBlockStore.getState().block !== "renderBlocked") usePlanBlockStore.getState().clear();
  if (result.ok) known.set(result.value.id, { rev, name: result.value.name ?? name, record: result.value, baseline });
  if (result.ok && typeof window !== "undefined") {
    // A newly created project gets its own local copy before we navigate to it
    if (result.value.id !== targetId) copyStoresToProject(result.value.id);
    // The saved project's marker, and the open one's when a copy was saved
    clearPendingSelectedProducts(startedAt, result.value.id);
    clearPendingSelectedProducts(startedAt);
    if (getProjectScope() === DEMO_SCOPE) demoCopyId = result.value.id;
    else if (result.value.id === demoCopyId) demoCopyId = null;
    try {
      localStorage.setItem(
        ACTIVE_PROJECT_KEY,
        JSON.stringify({ id: result.value.id, name: result.value.name ?? name }),
      );
    } catch {
      /* non-fatal */
    }
  }
  return result;
}
