import { describe, it, expect, vi } from "vitest";

/* Uses the real Supabase client: it fires SIGNED_OUT on every signOut() call, so a listener that
   signs out again never ends and freezes the page (found on the live site, 28 Dec 2026). */
const { sb, calls } = await vi.hoisted(async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient("http://localhost:9", "test-key", { auth: { autoRefreshToken: false } });
  const counter = { n: 0 };
  const original = client.auth.signOut.bind(client.auth);
  client.auth.signOut = (options) => {
    counter.n += 1;
    // Stop a loop here, or the test run itself would hang.
    if (counter.n > 20) return new Promise(() => {});
    return original(options);
  };
  return { sb: client, calls: counter };
});

vi.mock("@/shared/lib/supabase", () => ({ getSupabase: () => sb }));

import { useAuthStore } from "./store";

const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

describe("sign out with the real Supabase client", () => {
  it("asks Supabase once and forgets the account", async () => {
    await settle();
    calls.n = 0;
    localStorage.setItem("modulca-auth", "{}");
    useAuthStore.setState({ isAuthenticated: true, userId: "u1", userTier: "premium" });

    await useAuthStore.getState().signOut();
    await settle();

    expect(calls.n).toBe(1);
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: false, userId: null, userTier: "guest_free" });
    expect(localStorage.getItem("modulca-auth")).toBeNull();
  });

  it("forgets the account when Supabase itself ends the session, without signing out again", async () => {
    await sb.auth.signOut(); // stands for another tab
    calls.n = 0;
    useAuthStore.setState({ isAuthenticated: true, userId: "u1" });
    await sb.auth.signOut();
    await settle();

    expect(calls.n).toBe(1);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
