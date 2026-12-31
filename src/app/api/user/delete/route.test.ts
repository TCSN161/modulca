// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** Account deletion: blocks the account, closes its sessions, stops billing, leaves the email list. */

const h = vi.hoisted(() => ({
  user: null as { id: string; email: string | null; emailConfirmedAt: string | null } | null,
  newsError: null as { code: string; message: string } | null,
  hardDeletes: [] as { table: string; column: string; value: unknown }[],
  updates: [] as string[],
  reported: 0,
  profile: null as { stripe_customer_id: string } | null,
  profileValues: [] as Record<string, unknown>[],
  blocked: [] as { id: string; attrs: Record<string, unknown> }[],
  blockError: null as { message: string } | null,
  signOuts: [] as unknown[][],
  signOutError: null as { message: string } | null,
  subs: [] as { id: string; status: string }[],
  cancelled: [] as string[],
}));

vi.mock("stripe", () => ({
  default: class {
    subscriptions = {
      list: async () => ({ data: h.subs }),
      cancel: async (id: string) => { h.cancelled.push(id); },
    };
  },
}));

vi.mock("@sentry/nextjs", () => ({ captureException: () => { h.reported++; } }));
vi.mock("@/shared/lib/api-auth", async (original) => ({
  ...(await original<typeof import("@/shared/lib/api-auth")>()),
  getAuthenticatedUser: async () => h.user,
}));
vi.mock("@/shared/lib/supabase-server", () => ({
  getSupabaseServer: () => ({
    auth: {
      admin: {
        updateUserById: async (id: string, attrs: Record<string, unknown>) => { h.blocked.push({ id, attrs }); return { error: h.blockError }; },
        signOut: async (...args: unknown[]) => { h.signOuts.push(args); return { error: h.signOutError }; },
      },
    },
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: h.profile }) }) }),
      update: (values: Record<string, unknown>) => {
        h.updates.push(table);
        if (table === "profiles") h.profileValues.push(values);
        const done = Promise.resolve({ error: null });
        return { eq: () => Object.assign(done, { is: () => done }) };
      },
      delete: () => ({
        eq: async (column: string, value: unknown) => {
          h.hardDeletes.push({ table, column, value });
          return { error: h.newsError };
        },
      }),
    }),
  }),
}));

import { DELETE } from "./route";
const call = () => DELETE(new NextRequest("http://localhost/api/user/delete", { method: "DELETE", headers: { Authorization: "Bearer the-token" } }));

beforeEach(() => {
  h.user = { id: "u1", email: "Ana@Example.com", emailConfirmedAt: "2026-12-01T00:00:00Z" };
  h.newsError = null;
  h.hardDeletes = [];
  h.updates = [];
  h.reported = 0;
  h.profile = null;
  h.profileValues = [];
  h.blocked = [];
  h.blockError = null;
  h.signOuts = [];
  h.signOutError = null;
  h.subs = [];
  h.cancelled = [];
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
});

describe("DELETE /api/user/delete", () => {
  it("removes only the caller's list entry; profile and projects stay soft-deleted", async () => {
    expect((await call()).status).toBe(200);
    expect(h.hardDeletes).toEqual([{ table: "newsletter_subscribers", column: "email", value: "ana@example.com" }]);
    expect(h.updates).toEqual(["profiles", "projects"]);
  });

  it("leaves the list alone when the address is not verified or missing", async () => {
    h.user = { id: "u1", email: "other@example.com", emailConfirmedAt: null };
    expect((await call()).status).toBe(200);
    h.user = { id: "u1", email: null, emailConfirmedAt: "2026-12-01T00:00:00Z" };
    expect((await call()).status).toBe(200);
    expect(h.hardDeletes).toEqual([]);
  });

  it("still deletes the account when the table is missing (quiet) or fails (reported)", async () => {
    h.newsError = { code: "PGRST205", message: "missing" };
    expect((await call()).status).toBe(200);
    expect(h.reported).toBe(0);
    h.newsError = { code: "57014", message: "timeout" };
    expect((await call()).status).toBe(200);
    expect(h.reported).toBe(1);
  });

  it("401 without a session, nothing touched", async () => {
    h.user = null;
    expect((await call()).status).toBe(401);
    expect(h.hardDeletes).toEqual([]);
    expect(h.updates).toEqual([]);
  });

  it("blocks sign-in and stamps the same request date on the server side", async () => {
    await call();
    expect(h.blocked).toEqual([
      { id: "u1", attrs: { ban_duration: "876000h", app_metadata: { deletion_requested_at: h.profileValues[0].deleted_at } } },
    ]);
  });

  it("closes every session with the caller's token, not the user id", async () => {
    await call();
    expect(h.signOuts).toEqual([["the-token", "global"]]);
    expect(h.reported).toBe(0);
  });

  it("reports a failed sign-out (the client returns errors, it does not throw)", async () => {
    h.signOutError = { message: "nope" };
    expect((await call()).status).toBe(200);
    expect(h.reported).toBe(1);
  });

  it("when blocking fails: undoes the request, touches nothing else and says so", async () => {
    h.blockError = { message: "down" };
    h.profile = { stripe_customer_id: "cus_1" };
    h.subs = [{ id: "s1", status: "active" }];
    expect((await call()).status).toBe(500);
    expect(h.profileValues.at(-1)).toEqual({ deleted_at: null });
    expect(h.updates).toEqual(["profiles", "profiles"]);
    expect(h.cancelled).toEqual([]);
    expect(h.signOuts).toEqual([]);
  });

  it("cancels every subscription that can still charge, not only the active ones", async () => {
    h.profile = { stripe_customer_id: "cus_1" };
    h.subs = ["active", "trialing", "past_due", "unpaid", "canceled", "incomplete_expired"].map((status) => ({ id: status, status }));
    await call();
    expect(h.cancelled).toEqual(["active", "trialing", "past_due", "unpaid"]);
  });
});
