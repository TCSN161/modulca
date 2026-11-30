/**
 * Permit tracker persistence (PT-1, MCA-SPEC-PERMITTRACKER-v1 §4).
 *
 * One localStorage entry per project: `modulca-permit-tracker-{projectId}`.
 * Without an active (saved) project the tracker uses the `-draft` entry.
 * The old global key `modulca-permit-tracker` (one tracker for ALL projects)
 * is moved once into the first tracker opened after this change, then deleted.
 * Supabase `permit_trackers` replaces this in PT-5.
 */

import type { RouteInputs } from "./route";

export const LEGACY_STORAGE_KEY = "modulca-permit-tracker";
export const DRAFT_PROJECT_ID = "draft";

export interface PermitStepState {
  completed: boolean;
  docName: string | null;
  notes: string;
  completedDate: string | null;
}

export interface PermitTrackerState {
  steps: Record<string, PermitStepState>;
  selectedCity: string;
  /** PT-3 route check answers; partial until the user answers everything */
  routeInputs?: Partial<RouteInputs>;
}

export const EMPTY_STEP: PermitStepState = {
  completed: false,
  docName: null,
  notes: "",
  completedDate: null,
};

export function emptyTrackerState(): PermitTrackerState {
  return { steps: {}, selectedCity: "" };
}

export function permitStorageKey(projectId?: string | null): string {
  return `${LEGACY_STORAGE_KEY}-${projectId || DRAFT_PROJECT_ID}`;
}

/** Accepts every shape ever written: {steps, selectedCity, routeInputs?} or the oldest bare steps map. */
export function parseTrackerState(raw: string | null): PermitTrackerState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const p = parsed as Record<string, unknown>;
    if (p.steps && typeof p.steps === "object") {
      return {
        steps: p.steps as Record<string, PermitStepState>,
        selectedCity: typeof p.selectedCity === "string" ? p.selectedCity : "",
        routeInputs:
          p.routeInputs && typeof p.routeInputs === "object" && !Array.isArray(p.routeInputs)
            ? (p.routeInputs as Partial<RouteInputs>)
            : {},
      };
    }
    return { steps: p as Record<string, PermitStepState>, selectedCity: "" };
  } catch {
    return null;
  }
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Load the tracker for a project. If the project has no entry yet and the
 * legacy global key exists, the legacy data becomes this project's tracker
 * and the legacy key is removed (one-time migration).
 */
export function loadTrackerState(projectId?: string | null): PermitTrackerState {
  const ls = storage();
  if (!ls) return emptyTrackerState();
  const key = permitStorageKey(projectId);
  const own = parseTrackerState(ls.getItem(key));
  if (own) return own;

  const legacy = parseTrackerState(ls.getItem(LEGACY_STORAGE_KEY));
  if (legacy) {
    try {
      ls.setItem(key, JSON.stringify(legacy));
      ls.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      /* quota: keep the legacy key, try again next time */
    }
    return legacy;
  }
  return emptyTrackerState();
}

export function saveTrackerState(
  projectId: string | null | undefined,
  state: PermitTrackerState,
): void {
  try {
    storage()?.setItem(permitStorageKey(projectId), JSON.stringify(state));
  } catch {
    /* ignore quota errors */
  }
}
