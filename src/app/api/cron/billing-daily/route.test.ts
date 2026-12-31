// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** The account purge inside the daily job: when may it really delete? */
const h = vi.hoisted(() => ({ runs: [] as boolean[] }));

function anyQuery(): unknown {
  const done = Promise.resolve({ data: [], error: null });
  return new Proxy(done, { get: (t, k) => (k === "then" ? done.then.bind(done) : k in t ? Reflect.get(t, k) : () => anyQuery()) });
}
vi.mock("@/shared/lib/supabase-server", () => ({ getSupabaseServer: () => ({ from: anyQuery, rpc: anyQuery }) }));
vi.mock("@/features/referral/server", () => ({ processReferrals: async () => ({}) }));
vi.mock("@/features/account-deletion/purge", () => ({
  countStates: () => ({}),
  runAccountPurge: async (_sb: unknown, o: { execute: boolean }) => { h.runs.push(o.execute); return { mode: "", accounts: [], truncated: false }; },
}));

import { GET } from "./route";

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", "s3cret");
  vi.stubEnv("ACCOUNT_PURGE_ENABLED", "");
  h.runs = [];
});
const call = (query = "", secret = "s3cret") =>
  GET(new NextRequest(`http://localhost/api/cron/billing-daily${query}`, { headers: { authorization: `Bearer ${secret}` } }));

it.each([
  ["switch missing", "", "", false],
  ["switch on, dry run", "1", "?dry=1", false],
  ["switch on, normal run", "1", "", true],
])("%s → deletes: %s%s %s", async (_, env, query, expected) => {
  vi.stubEnv("ACCOUNT_PURGE_ENABLED", env);
  expect((await call(query)).status).toBe(200);
  expect(h.runs).toEqual([expected]);
});

it("does not run without the cron secret", async () => {
  expect((await call("", "wrong")).status).toBe(401);
  expect(h.runs).toEqual([]);
});
