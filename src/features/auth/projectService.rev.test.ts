/**
 * Supabase update with a revision: the row is written only if it still holds the
 * revision the tab knows; otherwise CONFLICT and nothing written.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

type Call = [string, ...unknown[]];
const calls: Call[] = [];
let answer: { data: unknown; error: { code?: string; message: string } | null };

function builder() {
  const b: Record<string, unknown> = {};
  for (const m of ["from", "update", "eq", "is", "select", "insert"]) {
    b[m] = (...args: unknown[]) => {
      calls.push([m, ...args]);
      return b;
    };
  }
  b.single = () => Promise.resolve(answer);
  return b;
}

vi.mock("@/shared/lib/supabase", () => ({
  isDemoMode: false,
  getSupabase: () => builder(),
}));

import { saveProject } from "./projectService";

const row = { id: "p1", name: "Anexa", data: { _rev: "r2" }, thumbnail: null, deleted_at: null, created_at: "", updated_at: "" };

beforeEach(() => {
  calls.length = 0;
  answer = { data: row, error: null };
});

describe("saveProject with expectedRev (Supabase)", () => {
  it("filters the update on the known revision", async () => {
    const r = await saveProject("u1", { id: "p1", name: "Anexa", data: { _rev: "r2" }, expectedRev: "r1" });
    expect(r.ok).toBe(true);
    expect(calls).toContainEqual(["eq", "data->>_rev", "r1"]);
  });

  it("a row saved before revisions existed is matched by 'no revision'", async () => {
    await saveProject("u1", { id: "p1", name: "Anexa", data: {}, expectedRev: null });
    expect(calls).toContainEqual(["is", "data->>_rev", null]);
  });

  it("no row matched → CONFLICT", async () => {
    answer = { data: null, error: { code: "PGRST116", message: "0 rows" } };
    const r = await saveProject("u1", { id: "p1", name: "Anexa", data: {}, expectedRev: "r1" });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error.code).toBe("CONFLICT");
  });

  it("without a revision: no filter, and no row is not a conflict", async () => {
    answer = { data: null, error: { code: "PGRST116", message: "0 rows" } };
    const r = await saveProject("u1", { id: "p1", name: "Anexa", data: {} });
    expect(calls.some(([m, col]) => (m === "eq" || m === "is") && col === "data->>_rev")).toBe(false);
    expect(!r.ok && r.error.code).toBe("SUPABASE_ERROR");
  });

  it("an update without a name keeps the row's name", async () => {
    await saveProject("u1", { id: "p1", data: { modules: [] } });
    const update = calls.find(([m]) => m === "update");
    expect(update?.[1]).toEqual({ data: { modules: [] } });
  });
});
