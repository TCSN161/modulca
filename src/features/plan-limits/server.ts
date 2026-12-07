/**
 * Server I/O for plan limits (4.07). Service role only — import from API routes, never from the browser.
 * Tolerates a database without migration 017 (missing columns / RPC → { skipped: "migration" }).
 */

import { maxProjectsOf, type BillingProfile } from "@/app/api/stripe/billing";
import { isPlanLimitsEnforced, planLocks, type LockableProject } from "./locks";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sb = any;

export interface PlanProfile extends BillingProfile {
  id: string;
  plan_max_projects?: number | null;
  last_active_swap_at?: string | null;
}

export interface ProjectRow extends LockableProject {
  name: string;
  thumbnail?: string | null;
  created_at: string | null;
}

/** Postgres / PostgREST codes meaning "migration 017 not applied yet". */
export function isMissingSchema(err: { code?: string } | null | undefined): boolean {
  return !!err && ["42703", "42P01", "42883", "PGRST202", "PGRST204"].includes(err.code ?? "");
}

export async function loadProfile(sb: Sb, userId: string): Promise<PlanProfile | null> {
  const { data, error } = await sb.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return (data as PlanProfile | null) ?? null;
}

/** Live (not soft-deleted) projects with lock columns. Throws on errors other than a missing 017 column. */
export async function loadProjects(sb: Sb, userId: string): Promise<{ rows: ProjectRow[]; schemaReady: boolean }> {
  const full = await sb
    .from("projects")
    .select("id, name, thumbnail, created_at, updated_at, locked_at, active_pick_at, deleted_at")
    .eq("user_id", userId)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });
  if (!full.error) return { rows: (full.data ?? []) as ProjectRow[], schemaReady: true };
  if (!isMissingSchema(full.error)) throw full.error;
  const base = await sb
    .from("projects")
    .select("id, name, thumbnail, created_at, updated_at, deleted_at")
    .eq("user_id", userId)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });
  if (base.error) throw base.error;
  const rows = ((base.data ?? []) as ProjectRow[]).map((r) => ({ ...r, locked_at: null, active_pick_at: null }));
  return { rows, schemaReady: false };
}

export type SyncResult =
  | { applied: true; maxProjects: number; locked: number; unlocked: number }
  | { applied: false; reason: "not_enforced" | "migration" | "no_profile" | "no_change"; maxProjects?: number };

/**
 * Bring a user's locks in line with the effective plan. Idempotent; called by the Stripe webhook, the daily
 * cron and lazily by GET /api/plan/projects. No-op unless PLAN_LIMITS_ENFORCE=1.
 */
export async function syncPlanLimits(sb: Sb, userId: string, now: Date = new Date()): Promise<SyncResult> {
  if (!isPlanLimitsEnforced()) return { applied: false, reason: "not_enforced" };
  const profile = await loadProfile(sb, userId);
  if (!profile) return { applied: false, reason: "no_profile" };
  if (!("plan_max_projects" in profile)) return { applied: false, reason: "migration" };
  const { rows, schemaReady } = await loadProjects(sb, userId);
  if (!schemaReady) return { applied: false, reason: "migration" };

  const max = maxProjectsOf(profile, now);
  const plan = planLocks(rows, max, profile.plan_max_projects ?? null);
  if (plan.lock.length === 0 && plan.unlock.length === 0 && profile.plan_max_projects === max) {
    return { applied: false, reason: "no_change", maxProjects: max };
  }
  const { data, error } = await sb.rpc("apply_project_locks", {
    p_user: userId,
    p_lock: plan.lock,
    p_unlock: plan.unlock,
    p_max: max,
  });
  if (error) {
    if (isMissingSchema(error)) return { applied: false, reason: "migration" };
    throw error;
  }
  const res = (data ?? {}) as { locked?: number; unlocked?: number };
  return { applied: true, maxProjects: max, locked: res.locked ?? 0, unlocked: res.unlocked ?? 0 };
}

/** True when the project exists for the user and is locked (render / save guard). Fails open before 017. */
export async function isProjectLocked(sb: Sb, userId: string, projectId: string): Promise<boolean> {
  const { data, error } = await sb
    .from("projects")
    .select("locked_at")
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return false;
  return !!(data as { locked_at?: string | null } | null)?.locked_at;
}
