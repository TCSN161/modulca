/**
 * Non-destructive downgrade: which projects stay active and which are locked (Chat 4, 4.07, 2026-12-03).
 * Spec: docs/research/2026-12-03-referral-downgrade-spec.md §4, decisions 3–4.
 *
 * Pure functions (no Supabase), unit-tested in locks.test.ts. The DB applies the result atomically with the
 * RPC `apply_project_locks` (migration 017); the trigger `protect_locked_projects` makes locked projects
 * read-only for the browser.
 *
 * Rules
 *  - Active set = up to `maxProjects` of the effective plan (-1 = unlimited → everything unlocked).
 *  - Priority: projects the user chose (active_pick_at, newest pick first), then most recently updated.
 *  - "Fill" (unlock locked projects into free slots) happens only when the limit went UP (upgrade, first
 *    application). When the limit is unchanged, deleting an active project leaves a free slot the user can use
 *    for a new project or to unlock one of their choice (no cooldown for that).
 *  - Swapping (a locked project becomes active while an active one gets locked) is allowed once per 30 days.
 */

export const SWAP_COOLDOWN_DAYS = 30;
const DAY_MS = 86_400_000;

export interface LockableProject {
  id: string;
  updated_at: string | null;
  locked_at: string | null;
  active_pick_at?: string | null;
  deleted_at?: string | null;
}

export interface LockPlan {
  lock: string[];
  unlock: string[];
}

function ts(v: string | null | undefined): number {
  const t = v ? new Date(v).getTime() : NaN;
  return Number.isFinite(t) ? t : 0;
}

/** Priority order: chosen first (newest pick first), then most recently updated, then id for stability. */
export function rankProjects<T extends LockableProject>(projects: T[]): T[] {
  return [...projects].sort((a, b) => {
    const pa = ts(a.active_pick_at);
    const pb = ts(b.active_pick_at);
    if (pa !== pb) return pb - pa;
    const ua = ts(a.updated_at);
    const ub = ts(b.updated_at);
    if (ua !== ub) return ub - ua;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/**
 * Lock plan for a limit. `prevMax` = profiles.plan_max_projects (last applied limit, null = never applied).
 */
export function planLocks(projects: LockableProject[], maxProjects: number, prevMax: number | null): LockPlan {
  const live = projects.filter((p) => !p.deleted_at);
  if (maxProjects < 0) {
    return { lock: [], unlock: live.filter((p) => p.locked_at).map((p) => p.id) };
  }
  const fill = prevMax === null || prevMax < 0 ? true : maxProjects > prevMax;
  const ranked = rankProjects(live);
  const pool = fill ? ranked : ranked.filter((p) => !p.locked_at);
  const keep = new Set(pool.slice(0, maxProjects).map((p) => p.id));
  return {
    lock: live.filter((p) => !p.locked_at && !keep.has(p.id)).map((p) => p.id),
    unlock: live.filter((p) => p.locked_at && keep.has(p.id)).map((p) => p.id),
  };
}

/** Next time a swap is allowed (null = now). */
export function nextSwapAt(lastSwapAt: string | null | undefined, now: Date = new Date()): string | null {
  if (!lastSwapAt) return null;
  const next = ts(lastSwapAt) + SWAP_COOLDOWN_DAYS * DAY_MS;
  return next > now.getTime() ? new Date(next).toISOString() : null;
}

export type ChooseResult =
  | { ok: true; lock: string[]; unlock: string[]; pick: string[]; swap: boolean }
  | { ok: false; status: number; code: "too_many" | "unknown_project" | "empty" | "cooldown"; nextSwapAt?: string };

/**
 * The user chooses which projects stay active ("choose active projects" screen).
 *  - Within the limit (nothing would be locked): only the choice is stored (it decides the active set at a
 *    later downgrade). Any number of picks up to the current limit, no cooldown.
 *  - Over the limit: chosen = the active set, everything else is locked. A swap (some locked project becomes
 *    active AND some active one gets locked) needs the 30-day cooldown; unlocking into free slots or locking
 *    more does not.
 */
export function decideChoose(input: {
  projects: LockableProject[];
  chosenIds: string[];
  maxProjects: number;
  enforced: boolean;
  lastSwapAt: string | null | undefined;
  now?: Date;
}): ChooseResult {
  const now = input.now ?? new Date();
  const chosen = [...new Set(input.chosenIds)];
  if (chosen.length === 0) return { ok: false, status: 400, code: "empty" };
  const live = input.projects.filter((p) => !p.deleted_at);
  const byId = new Map(live.map((p) => [p.id, p]));
  if (chosen.some((id) => !byId.has(id))) return { ok: false, status: 404, code: "unknown_project" };
  if (input.maxProjects >= 0 && chosen.length > input.maxProjects) {
    return { ok: false, status: 400, code: "too_many" };
  }

  const overLimit = input.enforced && input.maxProjects >= 0 && live.length > input.maxProjects;
  if (!overLimit) {
    // Nothing locked under this plan: keep the choice, unlock leftovers (e.g. after an upgrade race).
    const unlock = input.enforced ? live.filter((p) => p.locked_at).map((p) => p.id) : [];
    return { ok: true, lock: [], unlock, pick: chosen, swap: false };
  }

  const chosenSet = new Set(chosen);
  const unlock = live.filter((p) => p.locked_at && chosenSet.has(p.id)).map((p) => p.id);
  const lock = live.filter((p) => !p.locked_at && !chosenSet.has(p.id)).map((p) => p.id);
  const swap = unlock.length > 0 && lock.length > 0;
  if (swap) {
    const next = nextSwapAt(input.lastSwapAt, now);
    if (next) return { ok: false, status: 429, code: "cooldown", nextSwapAt: next };
  }
  return { ok: true, lock, unlock, pick: chosen, swap };
}

/** Env flag: locks are written only when PLAN_LIMITS_ENFORCE=1 (off by default until the Chat 5 UI ships). */
export function isPlanLimitsEnforced(env: Record<string, string | undefined> = process.env): boolean {
  return env.PLAN_LIMITS_ENFORCE === "1";
}
