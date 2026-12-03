/**
 * Response shapes of /api/plan/projects (4.07) — pure, used by the route and tests, and the contract for the
 * Chat 5 UI (locked cards, "choose active projects" screen, banner).
 */

import { getTierConfig } from "@/features/auth/types";
import { effectiveTierOf, paymentGraceUntil, type BillingProfile } from "@/app/api/stripe/billing";
import { SWAP_COOLDOWN_DAYS, nextSwapAt, planLocks, type LockableProject } from "./locks";

export interface PlanProjectItem {
  id: string;
  name: string;
  thumbnail: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  locked: boolean;
  lockedAt: string | null;
  /** The user put this project on their chosen-active list (priority at a downgrade). */
  chosen: boolean;
  /** Would be locked if the plan fell to Explorer now (preview for the "choose before it ends" screen). */
  lockedOnExplorer: boolean;
}

export interface PlanProjectsResponse {
  enforced: boolean;
  /** false until migration 017 is applied. */
  schemaReady: boolean;
  effectiveTier: string;
  maxProjects: number;
  explorerMaxProjects: number;
  activeCount: number;
  lockedCount: number;
  canCreate: boolean;
  swap: { cooldownDays: number; lastSwapAt: string | null; nextSwapAt: string | null; available: boolean };
  /** 5.14: end of the 14-day payment-failure grace (ISO) while it runs, else null (dashboard banner). Optional for older responses. */
  paymentGraceUntil?: string | null;
  projects: PlanProjectItem[];
}

export function buildPlanProjectsResponse(input: {
  profile: (BillingProfile & { last_active_swap_at?: string | null }) | null;
  rows: (LockableProject & { name: string; thumbnail?: string | null; created_at: string | null })[];
  enforced: boolean;
  schemaReady: boolean;
  now?: Date;
}): PlanProjectsResponse {
  const now = input.now ?? new Date();
  const tier = effectiveTierOf(input.profile, now);
  const max = getTierConfig(tier).features.maxProjects;
  const explorerMax = getTierConfig("free").features.maxProjects;
  const live = input.rows.filter((r) => !r.deleted_at);
  const preview = new Set(planLocks(live.map((r) => ({ ...r, locked_at: null })), explorerMax, null).lock);
  const active = live.filter((r) => !r.locked_at).length;
  const lastSwap = input.profile?.last_active_swap_at ?? null;
  const next = nextSwapAt(lastSwap, now);
  return {
    enforced: input.enforced,
    schemaReady: input.schemaReady,
    effectiveTier: tier,
    maxProjects: max,
    explorerMaxProjects: explorerMax,
    activeCount: active,
    lockedCount: live.length - active,
    canCreate: max === -1 || active < max,
    swap: { cooldownDays: SWAP_COOLDOWN_DAYS, lastSwapAt: lastSwap, nextSwapAt: next, available: !next },
    paymentGraceUntil: paymentGraceUntil(input.profile, now)?.toISOString() ?? null,
    projects: live.map((r) => ({
      id: r.id,
      name: r.name,
      thumbnail: r.thumbnail ?? null,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      locked: !!r.locked_at,
      lockedAt: r.locked_at ?? null,
      chosen: !!r.active_pick_at,
      lockedOnExplorer: preview.has(r.id),
    })),
  };
}
