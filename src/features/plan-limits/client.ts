/**
 * Browser client for the plan-limit routes (5.14 UI over 4.07's server).
 *
 * Every call resolves to `null` when the server cannot answer (demo mode, signed out, network, migration 017
 * missing): the UI then shows no locks, no banners and no "choose" screen, which is the correct behaviour while
 * PLAN_LIMITS_ENFORCE is off.
 *
 * Dev-only test hook: outside production, `localStorage["mca_plan_mock"]` holding a PlanProjectsResponse JSON
 * replaces the GET (used for the 5.14 screenshots; never read in a production build).
 */

import { authHeaders } from "@/shared/lib/authHeaders";
import type { PlanProjectsResponse } from "./api";

export const PLAN_MOCK_STORAGE_KEY = "mca_plan_mock";

export function readPlanMock(): PlanProjectsResponse | null {
  if (process.env.NODE_ENV === "production" || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PLAN_MOCK_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PlanProjectsResponse) : null;
  } catch {
    return null;
  }
}

function writePlanMock(next: PlanProjectsResponse): void {
  try {
    window.localStorage.setItem(PLAN_MOCK_STORAGE_KEY, JSON.stringify(next));
  } catch { /* */ }
}

export async function fetchPlanProjects(): Promise<PlanProjectsResponse | null> {
  const mock = readPlanMock();
  if (mock) return mock;
  try {
    const headers = await authHeaders();
    if (!headers.Authorization) return null;
    const res = await fetch("/api/plan/projects", { headers, cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as PlanProjectsResponse;
  } catch {
    return null;
  }
}

/** Asks the server whether limits are enforced; false in demo, signed out or on error. */
export async function isPlanUiActive(): Promise<boolean> {
  return planUiActive(await fetchPlanProjects());
}

export type SaveActiveResult =
  | { ok: true; data: PlanProjectsResponse }
  | { ok: false; error: "cooldown"; nextSwapAt: string | null }
  | { ok: false; error: "too_many" | "empty" | "unknown_project" | "migration" | "network" | "auth" };

/** POST /api/plan/active with the ids in priority order. */
export async function saveActiveProjects(activeIds: string[]): Promise<SaveActiveResult> {
  const mock = readPlanMock();
  if (mock) {
    const max = mock.maxProjects;
    if (max !== -1 && activeIds.length > max) return { ok: false, error: "too_many" };
    if (!mock.swap.available) return { ok: false, error: "cooldown", nextSwapAt: mock.swap.nextSwapAt };
    const set = new Set(activeIds);
    const now = new Date();
    const next: PlanProjectsResponse = {
      ...mock,
      projects: mock.projects.map((p) => ({
        ...p,
        chosen: set.has(p.id),
        locked: !set.has(p.id) && max !== -1,
        lockedAt: !set.has(p.id) && max !== -1 ? p.lockedAt ?? now.toISOString() : null,
      })),
      swap: {
        ...mock.swap,
        lastSwapAt: now.toISOString(),
        nextSwapAt: new Date(now.getTime() + mock.swap.cooldownDays * 86_400_000).toISOString(),
        available: false,
      },
    };
    next.activeCount = next.projects.filter((p) => !p.locked).length;
    next.lockedCount = next.projects.length - next.activeCount;
    next.canCreate = max === -1 || next.activeCount < max;
    writePlanMock(next);
    return { ok: true, data: next };
  }
  try {
    const headers = await authHeaders();
    if (!headers.Authorization) return { ok: false, error: "auth" };
    const res = await fetch("/api/plan/active", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ activeIds }),
    });
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (res.ok) return { ok: true, data: body as unknown as PlanProjectsResponse };
    if (res.status === 429) return { ok: false, error: "cooldown", nextSwapAt: (body.nextSwapAt as string) ?? null };
    if (res.status === 409) return { ok: false, error: "migration" };
    if (res.status === 404) return { ok: false, error: "unknown_project" };
    if (res.status === 401) return { ok: false, error: "auth" };
    const code = body.error;
    if (code === "too_many" || code === "empty") return { ok: false, error: code };
    return { ok: false, error: "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

/** True when the UI should show plan-limit features at all (enforcement on + schema ready). */
export function planUiActive(p: PlanProjectsResponse | null): p is PlanProjectsResponse {
  return !!p && p.enforced && p.schemaReady;
}

/**
 * Default pick for the "choose" screen = what is active now (or, before a downgrade, what would stay active on
 * Explorer), most recent first, capped at `max`. With nothing active: the most recently updated projects.
 */
export function defaultActivePick(
  projects: PlanProjectsResponse["projects"],
  max: number,
  mode: "current" | "explorer" = "current",
): string[] {
  const byRecent = (a: { updatedAt: string | null }, b: { updatedAt: string | null }) =>
    (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "");
  const isActive = (p: PlanProjectsResponse["projects"][number]) => (mode === "explorer" ? !p.lockedOnExplorer : !p.locked);
  const active = projects.filter(isActive).sort(byRecent);
  const base = active.length > 0 ? active : [...projects].sort(byRecent);
  return (max === -1 ? base : base.slice(0, max)).map((p) => p.id);
}
