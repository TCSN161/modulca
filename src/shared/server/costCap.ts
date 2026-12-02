/**
 * Per-user monthly AI cost cap (spec docs/MCA-SPEC-USER-COST-CAP.md, Chat 4, session 4.06).
 *
 * Rule: each paying (or beta-promo) user may cost at most 30% of their plan price per calendar
 * month (UTC): Premium €6, Architect €15, Constructor €45. Past the cap the user is NOT blocked:
 * routes keep only €0 engines (render: band "free"; consultant: free LLM pool) and send
 * `X-Cost-Cap: reached` so the UI can explain the quality drop.
 *
 * Storage: `user_cost_month` + RPCs `cost_cap_state` / `add_cost` (migration 014), micro-EUR integers.
 * Before 014 is applied the RPC is missing → this module is a NO-OP (never over cap, nothing recorded),
 * so prod keeps working unchanged. Other RPC errors fall back to an in-memory per-instance counter,
 * like quota.ts.
 *
 * Guests and free users: cap €0, but they only reach €0 engines already → always a no-op here.
 */

import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { getTierConfig, type AccountTier } from "@/features/auth/types";
import type { ServerTierContext } from "./serverTier";

/** Share of the monthly plan price that may be spent on AI per user. */
export const COST_CAP_SHARE = 0.3;
/** USD → EUR for engine prices (engines report USD). One place; update when the rate drifts. */
export const USD_TO_EUR = 0.92;
/** Response header set when the cap steered the request to €0 engines. */
export const COST_CAP_HEADER = "X-Cost-Cap";

const MICRO = 1_000_000;

type CapCtx = Pick<ServerTierContext, "userId" | "effectiveTier" | "quotaSubject">;

/** Cap in whole EUR from ACCOUNT_TIERS (free / guest → 0). Use the EFFECTIVE tier (promo → premium). */
export function getUserCostCapEur(effectiveTier: AccountTier): number {
  const price = getTierConfig(effectiveTier).priceMonthly;
  if (!price || price <= 0) return 0;
  return Math.round(COST_CAP_SHARE * price);
}

export function monthKey(now = new Date()): string {
  return now.toISOString().slice(0, 7);
}

export function usdToMicroEur(usd: number): number {
  if (!Number.isFinite(usd) || usd <= 0) return 0;
  return Math.round(usd * USD_TO_EUR * MICRO);
}

/* ── deps (injectable for tests) ────────────────────────────────── */

export interface CostCapDeps {
  /** Returns { data, error } like supabase-js `rpc`, or null when Supabase is not configured. */
  rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string; code?: string } | null } | null>;
}

const defaultDeps: CostCapDeps = {
  rpc: async (fn, args) => {
    const sb = getSupabaseServer();
    if (!sb) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (await (sb as any).rpc(fn, args)) as { data: unknown; error: { message: string; code?: string } | null };
  },
};

/* ── state: missing migration + memory fallback ─────────────────── */

let migrationMissing = false;
const memory = new Map<string, number>();

/** PostgREST "function not found" (PGRST202) / Postgres undefined_function or undefined_table. */
export function isMissingMigrationError(err: { message?: string; code?: string } | null | undefined): boolean {
  if (!err) return false;
  if (err.code === "PGRST202" || err.code === "42883" || err.code === "42P01") return true;
  const m = (err.message ?? "").toLowerCase();
  return m.includes("could not find the function") || (m.includes("does not exist") && (m.includes("cost_cap_state") || m.includes("add_cost") || m.includes("user_cost_month")));
}

/** Test-only. */
export function __resetCostCapState(): void {
  migrationMissing = false;
  memory.clear();
}

export interface CostCapState {
  capEur: number;
  usedEur: number;
  over: boolean;
  source: "db" | "memory" | "off";
}

function applies(ctx: CapCtx): boolean {
  return !!ctx.userId && getUserCostCapEur(ctx.effectiveTier) > 0;
}

/** Read the caller's spend this month. Never throws. */
export async function getCostCapState(ctx: CapCtx, deps: CostCapDeps = defaultDeps, now = new Date()): Promise<CostCapState> {
  const capEur = getUserCostCapEur(ctx.effectiveTier);
  if (!applies(ctx) || migrationMissing) return { capEur, usedEur: 0, over: false, source: "off" };

  const month = monthKey(now);
  const memKey = `${ctx.quotaSubject}|${month}`;
  try {
    const res = await deps.rpc("cost_cap_state", { p_subject: ctx.quotaSubject, p_month: month });
    if (res) {
      if (res.error) {
        if (isMissingMigrationError(res.error)) {
          migrationMissing = true;
          console.warn("[costCap] migration 014 not applied, cost cap is off:", res.error.message);
          return { capEur, usedEur: 0, over: false, source: "off" };
        }
        throw new Error(res.error.message);
      }
      const micro = Number(Array.isArray(res.data) ? res.data[0] : res.data) || 0;
      const usedEur = micro / MICRO;
      return { capEur, usedEur, over: usedEur >= capEur, source: "db" };
    }
  } catch (err) {
    console.warn("[costCap] cost_cap_state failed, using in-memory fallback:", err);
  }
  const usedEur = (memory.get(memKey) ?? 0) / MICRO;
  return { capEur, usedEur, over: usedEur >= capEur, source: "memory" };
}

/** true → only €0 engines for this request. Never throws; false whenever the cap is off. */
export async function isOverCostCap(ctx: CapCtx, deps: CostCapDeps = defaultDeps, now = new Date()): Promise<boolean> {
  return (await getCostCapState(ctx, deps, now)).over;
}

/** Add the cost of one successful paid call. Fire-and-forget safe: never throws. */
export async function recordUserCost(ctx: CapCtx, costUsd: number | undefined, deps: CostCapDeps = defaultDeps, now = new Date()): Promise<void> {
  const micro = usdToMicroEur(costUsd ?? 0);
  if (micro <= 0 || !applies(ctx) || migrationMissing) return;
  const month = monthKey(now);
  const memKey = `${ctx.quotaSubject}|${month}`;
  memory.set(memKey, (memory.get(memKey) ?? 0) + micro);
  try {
    const res = await deps.rpc("add_cost", { p_subject: ctx.quotaSubject, p_month: month, p_micro_eur: micro });
    if (res?.error) {
      if (isMissingMigrationError(res.error)) migrationMissing = true;
      console.warn("[costCap] add_cost failed:", res.error.message);
    }
  } catch (err) {
    console.warn("[costCap] add_cost threw:", err);
  }
}

/**
 * Consultant LLM cost estimate per answer (USD), for providers that cost money.
 * Free providers (groq, pollinations) are absent = €0. Rough upper bounds; refine with real usage.
 */
export const CONSULTANT_EST_COST_USD: Readonly<Record<string, number>> = {
  anthropic: 0.02,
  openai: 0.005,
};

export function isPaidConsultantProvider(id: string): boolean {
  return (CONSULTANT_EST_COST_USD[id] ?? 0) > 0;
}
