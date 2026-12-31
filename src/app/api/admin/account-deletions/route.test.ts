// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const h = vi.hoisted(() => ({
  user: null as null | { id: string; email: string; emailConfirmedAt: string | null },
  runs: [] as boolean[],
}));
vi.mock("@/shared/lib/api-auth", () => ({ getAuthenticatedUser: async () => h.user }));
vi.mock("@/shared/lib/supabase-server", () => ({ getSupabaseServer: () => ({}) }));
vi.mock("@/features/account-deletion/purge", () => ({
  countStates: () => ({}),
  runAccountPurge: async (_sb: unknown, o: { execute: boolean }) => {
    h.runs.push(o.execute);
    return { mode: o.execute ? "delete" : "report-only", accounts: [], truncated: false };
  },
}));

import { GET as adminReport } from "./route";

beforeEach(() => {
  vi.stubEnv("ADMIN_EMAILS", "boss@example.com");
  h.user = null;
  h.runs = [];
});
const call = () => adminReport(new NextRequest("http://localhost/api/admin/account-deletions"));

it("refuses guests and ordinary users before any data is read", async () => {
  expect((await call()).status).toBe(403);
  h.user = { id: "u", email: "user@example.com", emailConfirmedAt: "2026-12-01T00:00:00Z" };
  expect((await call()).status).toBe(403);
  expect(h.runs).toEqual([]);
});

it("only reports for admins, even when deletion is switched on", async () => {
  vi.stubEnv("ACCOUNT_PURGE_ENABLED", "1");
  h.user = { id: "a", email: "boss@example.com", emailConfirmedAt: "2026-12-01T00:00:00Z" };
  const res = await call();
  expect(await res.json()).toMatchObject({ purgeEnabled: true, mode: "report-only" });
  expect(h.runs).toEqual([false]);
});
