// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** The owner of a gallery render is the verified session; nothing in the body can change it. */
const h = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost:1";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  return {
    user: null as null | { id: string; email: string; emailConfirmedAt: string | null },
    recent: 0,
    counted: [] as unknown[],
    uploads: 0,
    exists: false,
    removed: 0,
    rows: [] as Record<string, unknown>[],
  };
});

vi.mock("@/shared/lib/api-auth", () => ({ getAuthenticatedUser: async () => h.user }));
vi.mock("@/shared/lib/supabase-server", () => ({
  getSupabaseServer: () => ({
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { tier: "premium" }, error: null }) }) }) }),
  }),
}));
vi.mock("@/features/gallery/processor", () => ({
  generateRenderSlug: () => "slug-1",
  processRenderImage: async () => ({ fullBuffer: Buffer.from("f"), thumbBuffer: Buffer.from("t"), originalBytes: 6000 }),
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    storage: {
      from: () => ({
        upload: async (_p: string, _b: Buffer, o: { upsert?: boolean }) => {
          h.uploads++;
          return { error: h.exists && !o.upsert ? { message: "The resource already exists" } : null };
        },
        remove: async () => { h.removed++; return {}; },
        getPublicUrl: (p: string) => ({ data: { publicUrl: `http://img/${p}` } }),
      }),
    },
    rpc: async () => ({}),
    from: () => ({
      select: () => ({ eq: (_c: string, id: unknown) => { h.counted.push(id); return { gte: async () => ({ count: h.recent }) }; } }),
      insert: (row: Record<string, unknown>) => {
        h.rows.push(row);
        return { select: () => ({ single: async () => ({ data: { id: "r1", slug: "slug-1" }, error: null }) }) };
      },
    }),
  }),
}));

import { POST } from "./route";

const at = "2026-12-01T00:00:00Z";
const user = { id: "user-1", email: "user@example.com", emailConfirmedAt: at };
const admin = { id: "admin-1", email: "boss@example.com", emailConfirmedAt: at };
const image = `data:image/png;base64,${Buffer.alloc(6000).toString("base64")}`;
const call = (extra: Record<string, unknown> = {}) =>
  POST(new NextRequest("http://localhost/api/renders/publish", {
    method: "POST",
    body: JSON.stringify({ imageDataUrl: image, engineId: "cloudflare", ...extra }),
  }));

beforeEach(() => {
  vi.stubEnv("ADMIN_EMAILS", "boss@example.com");
  h.user = null;
  h.recent = 0;
  h.counted = [];
  h.uploads = 0;
  h.exists = false;
  h.removed = 0;
  h.rows = [];
});

describe("POST /api/renders/publish", () => {
  it.each([
    ["nothing else", {}],
    ["someone's account id", { userId: "victim" }],
    ["the admin flag", { isAdmin: true }],
  ])("refuses a caller without a session who sends %s", async (_, extra) => {
    expect((await call(extra)).status).toBe(401);
    expect(h.uploads).toBe(0);
    expect(h.rows).toEqual([]);
  });

  it("publishes under the caller's own account, with the tier from the server", async () => {
    h.user = user;
    expect((await call()).status).toBe(200);
    expect(h.rows).toEqual([expect.objectContaining({ user_id: "user-1", is_admin: false, user_tier: "premium" })]);
  });

  it("ignores another account's id and a tier sent in the body", async () => {
    h.user = user;
    expect((await call({ userId: "victim", userTier: "constructor" })).status).toBe(200);
    expect(h.rows[0]).toMatchObject({ user_id: "user-1", user_tier: "premium" });
    expect(h.counted).toEqual(["user-1"]);
  });

  it("refuses isAdmin from an ordinary account", async () => {
    h.user = user;
    expect((await call({ isAdmin: true })).status).toBe(403);
    expect(h.uploads).toBe(0);
    expect(h.rows).toEqual([]);
  });

  it("refuses isAdmin from an admin address that is not confirmed", async () => {
    h.user = { ...admin, emailConfirmedAt: null };
    expect((await call({ isAdmin: true })).status).toBe(403);
    expect(h.rows).toEqual([]);
  });

  it("lets an admin publish a test render without an owner", async () => {
    h.user = admin;
    h.recent = 1; // test renders are not limited
    expect((await call({ isAdmin: true })).status).toBe(200);
    expect(h.rows).toEqual([expect.objectContaining({ user_id: null, is_admin: true })]);
  });

  it("limits an account to one render per minute, whatever id the body carries", async () => {
    h.user = user;
    h.recent = 1;
    expect((await call({ userId: "someone-else" })).status).toBe(429);
    expect(h.counted).toEqual(["user-1"]);
    expect(h.uploads).toBe(0);
  });

  it("never replaces or removes the files of a render that already has this slug", async () => {
    h.user = user;
    h.exists = true;
    expect((await call({ seed: "123456" })).status).toBe(500);
    expect(h.removed).toBe(0);
    expect(h.rows).toEqual([]);
  });
});
