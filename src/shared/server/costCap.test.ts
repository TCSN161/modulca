// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/shared/lib/supabase-server", () => ({ getSupabaseServer: () => null }));

import {
  getUserCostCapEur,
  usdToMicroEur,
  monthKey,
  getCostCapState,
  isOverCostCap,
  recordUserCost,
  isMissingMigrationError,
  isPaidConsultantProvider,
  __resetCostCapState,
  type CostCapDeps,
} from "./costCap";
import { getEffectiveTier } from "@/features/auth/types";
import type { ServerTierContext } from "./serverTier";

const ctx = (effectiveTier: ServerTierContext["effectiveTier"], userId: string | null = "u1"): ServerTierContext => ({
  userId,
  tier: effectiveTier,
  effectiveTier,
  quotaSubject: userId ? `user:${userId}` : "ip:abc",
});

/** Fake DB mirroring migration 014 (cost_cap_state + add_cost). */
function fakeDb() {
  const rows = new Map<string, number>();
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  const deps: CostCapDeps = {
    rpc: async (fn, args) => {
      calls.push({ fn, args });
      const key = `${args.p_subject}|${args.p_month}`;
      if (fn === "cost_cap_state") return { data: rows.get(key) ?? 0, error: null };
      if (fn === "add_cost") {
        // the SQL serialises with an advisory lock; JS is single-threaded, so read+write here is atomic too
        const v = (rows.get(key) ?? 0) + Number(args.p_micro_eur);
        rows.set(key, v);
        return { data: v, error: null };
      }
      return { data: null, error: { message: "unknown fn" } };
    },
  };
  return { rows, calls, deps };
}

beforeEach(() => {
  __resetCostCapState();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("getUserCostCapEur (30% of ACCOUNT_TIERS price)", () => {
  it("premium 6, architect 15, constructor 45, free/guest 0", () => {
    expect(getUserCostCapEur("premium")).toBe(6);
    expect(getUserCostCapEur("architect")).toBe(15);
    expect(getUserCostCapEur("constructor")).toBe(45);
    expect(getUserCostCapEur("free")).toBe(0);
    expect(getUserCostCapEur("guest_free")).toBe(0);
  });
  it("beta promo user (free, invited < 3 months ago) counts as premium → 6", () => {
    const anchor = new Date(Date.now() - 10 * 86400_000).toISOString();
    expect(getUserCostCapEur(getEffectiveTier("free", anchor))).toBe(6);
  });
});

describe("units", () => {
  it("USD → micro-EUR integer", () => {
    expect(usdToMicroEur(1)).toBe(920_000);
    expect(usdToMicroEur(0.003)).toBe(2760);
    expect(usdToMicroEur(0)).toBe(0);
    expect(usdToMicroEur(-1)).toBe(0);
    expect(usdToMicroEur(Number.NaN)).toBe(0);
  });
  it("month key is UTC YYYY-MM", () => {
    expect(monthKey(new Date("2026-12-31T23:59:59Z"))).toBe("2026-12");
  });
});

describe("isOverCostCap / recordUserCost (db)", () => {
  it("premium: under cap, then over after €6 spent", async () => {
    const db = fakeDb();
    const c = ctx("premium");
    expect(await isOverCostCap(c, db.deps)).toBe(false);
    await recordUserCost(c, 5 / 0.92, db.deps); // €5
    expect(await isOverCostCap(c, db.deps)).toBe(false);
    await recordUserCost(c, 1 / 0.92, db.deps); // €6 total
    const s = await getCostCapState(c, db.deps);
    expect(s.usedEur).toBeCloseTo(6, 5);
    expect(s.over).toBe(true);
    expect(s.source).toBe("db");
  });

  it("parallel add_cost calls never lose an increment", async () => {
    const db = fakeDb();
    const c = ctx("architect");
    await Promise.all(Array.from({ length: 50 }, () => recordUserCost(c, 0.1, db.deps)));
    const s = await getCostCapState(c, db.deps);
    expect(s.usedEur).toBeCloseTo(50 * 0.1 * 0.92, 6);
  });

  it("month rollover resets", async () => {
    const db = fakeDb();
    const c = ctx("premium");
    const nov = new Date("2026-11-30T12:00:00Z");
    const dec = new Date("2026-12-01T00:00:01Z");
    await recordUserCost(c, 10, db.deps, nov);
    expect(await isOverCostCap(c, db.deps, nov)).toBe(true);
    expect(await isOverCostCap(c, db.deps, dec)).toBe(false);
  });

  it("guests and free users: no-op, no RPC call", async () => {
    const db = fakeDb();
    await recordUserCost(ctx("guest_free", null), 99, db.deps);
    await recordUserCost(ctx("free"), 99, db.deps);
    expect(await isOverCostCap(ctx("free"), db.deps)).toBe(false);
    expect(db.calls).toHaveLength(0);
  });

  it("zero-cost calls are not recorded", async () => {
    const db = fakeDb();
    await recordUserCost(ctx("premium"), 0, db.deps);
    await recordUserCost(ctx("premium"), undefined, db.deps);
    expect(db.calls).toHaveLength(0);
  });
});

describe("before migration 014 / errors", () => {
  it("missing RPC → cap off (no-op) and no further RPC calls", async () => {
    const rpc = vi.fn(async () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function public.cost_cap_state" } }));
    const deps: CostCapDeps = { rpc };
    const c = ctx("premium");
    expect(await getCostCapState(c, deps)).toMatchObject({ over: false, source: "off" });
    await recordUserCost(c, 100, deps);
    expect(await isOverCostCap(c, deps)).toBe(false);
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("other RPC errors → in-memory fallback", async () => {
    const deps: CostCapDeps = { rpc: async () => ({ data: null, error: { message: "timeout" } }) };
    const c = ctx("premium");
    await recordUserCost(c, 10, deps);
    expect(await getCostCapState(c, deps)).toMatchObject({ over: true, source: "memory" });
  });

  it("Supabase not configured → memory fallback", async () => {
    const deps: CostCapDeps = { rpc: async () => null };
    expect(await getCostCapState(ctx("premium"), deps)).toMatchObject({ over: false, source: "memory" });
  });

  it("isMissingMigrationError", () => {
    expect(isMissingMigrationError({ code: "42883", message: "x" })).toBe(true);
    expect(isMissingMigrationError({ message: "relation \"user_cost_month\" does not exist" })).toBe(true);
    expect(isMissingMigrationError({ message: "timeout" })).toBe(false);
    expect(isMissingMigrationError(null)).toBe(false);
  });
});

describe("consultant providers", () => {
  it("anthropic/openai paid, groq/pollinations free", () => {
    expect(isPaidConsultantProvider("anthropic")).toBe(true);
    expect(isPaidConsultantProvider("openai")).toBe(true);
    expect(isPaidConsultantProvider("groq")).toBe(false);
    expect(isPaidConsultantProvider("pollinations")).toBe(false);
  });
});
