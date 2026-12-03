import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const C = "33333333-3333-4333-8333-333333333333";
const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

const h = vi.hoisted(() => ({
  user: { id: "u1", email: "u@example.com" } as { id: string; email: string } | null,
  profile: null as Record<string, unknown> | null,
  rows: [] as Record<string, unknown>[],
  schemaReady: true,
  rpcCalls: [] as { fn: string; args: Record<string, unknown> }[],
  syncCalls: 0,
}));

vi.mock("@/shared/lib/api-auth", () => ({ getAuthenticatedUser: vi.fn(async () => h.user) }));
vi.mock("@/shared/lib/supabase-server", () => ({
  getSupabaseServer: () => ({
    rpc: vi.fn(async (fn: string, args: Record<string, unknown>) => {
      h.rpcCalls.push({ fn, args });
      return { data: { locked: 0, unlocked: 0 }, error: null };
    }),
  }),
}));
vi.mock("@/features/plan-limits/server", () => ({
  isMissingSchema: () => false,
  loadProfile: vi.fn(async () => h.profile),
  loadProjects: vi.fn(async () => ({ rows: h.rows, schemaReady: h.schemaReady })),
  syncPlanLimits: vi.fn(async () => { h.syncCalls++; return { applied: false, reason: "no_change" }; }),
}));

function proj(id: string, updated: number, over: Record<string, unknown> = {}) {
  return { id, name: id.slice(0, 4), thumbnail: null, created_at: ago(100), updated_at: ago(updated), locked_at: null, active_pick_at: null, deleted_at: null, ...over };
}
function post(body: unknown) {
  return new NextRequest("http://localhost/api/plan/active", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } });
}

beforeEach(() => {
  h.user = { id: "u1", email: "u@example.com" };
  h.profile = { id: "u1", tier: "free", created_at: ago(200), beta_invited_at: null, stripe_subscription_id: null, subscription_status: null, plan_max_projects: 2, last_active_swap_at: null };
  h.rows = [proj(A, 1), proj(B, 2), proj(C, 3, { locked_at: ago(1) })];
  h.schemaReady = true;
  h.rpcCalls = [];
  h.syncCalls = 0;
});
afterEach(() => vi.unstubAllEnvs());

describe("GET /api/plan/projects", () => {
  it("401 without a session", async () => {
    h.user = null;
    const { GET } = await import("./projects/route");
    const res = await GET(new NextRequest("http://localhost/api/plan/projects"));
    expect(res.status).toBe(401);
  });

  it("lists projects with locked flags and limits; no sync when not enforced", async () => {
    const { GET } = await import("./projects/route");
    const res = await GET(new NextRequest("http://localhost/api/plan/projects"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toMatchObject({ enforced: false, maxProjects: 2, activeCount: 2, lockedCount: 1, canCreate: false });
    expect(body.projects.find((p: { id: string }) => p.id === C)).toMatchObject({ locked: true, lockedOnExplorer: true });
    expect(h.syncCalls).toBe(0);
  });

  it("syncs locks first when PLAN_LIMITS_ENFORCE=1", async () => {
    vi.stubEnv("PLAN_LIMITS_ENFORCE", "1");
    const { GET } = await import("./projects/route");
    await GET(new NextRequest("http://localhost/api/plan/projects"));
    expect(h.syncCalls).toBe(1);
  });
});

describe("POST /api/plan/active", () => {
  it("rejects a bad body", async () => {
    const { POST } = await import("./active/route");
    expect((await POST(post({ activeIds: ["nope"] }))).status).toBe(400);
    expect((await POST(post({}))).status).toBe(400);
  });

  it("409 before migration 017", async () => {
    h.schemaReady = false;
    const { POST } = await import("./active/route");
    const res = await POST(post({ activeIds: [A] }));
    expect(res.status).toBe(409);
  });

  it("not enforced: stores the choice only (p_max null, no locks)", async () => {
    const { POST } = await import("./active/route");
    const res = await POST(post({ activeIds: [C, A] }));
    expect(res.status).toBe(200);
    expect(h.rpcCalls[0]).toMatchObject({ fn: "apply_project_locks", args: { p_lock: [], p_unlock: [], p_max: null, p_pick: [C, A], p_swap: false } });
  });

  it("enforced swap: applies locks, then 429 inside the 30-day cooldown", async () => {
    vi.stubEnv("PLAN_LIMITS_ENFORCE", "1");
    const { POST } = await import("./active/route");
    const ok = await POST(post({ activeIds: [A, C] }));
    expect(ok.status).toBe(200);
    expect(h.rpcCalls[0].args).toMatchObject({ p_lock: [B], p_unlock: [C], p_max: 2, p_swap: true });

    h.profile = { ...h.profile, last_active_swap_at: ago(3) };
    const blocked = await POST(post({ activeIds: [A, C] }));
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).code).toBe("cooldown");
  });

  it("too many for the plan", async () => {
    vi.stubEnv("PLAN_LIMITS_ENFORCE", "1");
    const { POST } = await import("./active/route");
    const res = await POST(post({ activeIds: [A, B, C] }));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("too_many");
  });
});

describe("GET /api/referral", () => {
  it("disabled by default", async () => {
    const { GET } = await import("../referral/route");
    const res = await GET(new NextRequest("http://localhost/api/referral"));
    expect(await res.json()).toEqual({ enabled: false });
  });
});

describe("GET /api/cron/billing-daily", () => {
  it("503 without CRON_SECRET, 401 with a wrong one", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const { GET } = await import("../cron/billing-daily/route");
    expect((await GET(new NextRequest("http://localhost/api/cron/billing-daily"))).status).toBe(503);
    vi.stubEnv("CRON_SECRET", "s3cret");
    const res = await GET(new NextRequest("http://localhost/api/cron/billing-daily", { headers: { authorization: "Bearer nope" } }));
    expect(res.status).toBe(401);
  });
});
