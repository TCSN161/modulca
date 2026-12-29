import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PUBLIC_RENDER_COLUMNS, rowToRender } from "./types";

const columns = PUBLIC_RENDER_COLUMNS.split(", ");

describe("public gallery: who published an image stays private", () => {
  it("the pages never ask for the owner", () => {
    expect(columns).not.toContain("user_id");
    expect(columns).not.toContain("user_tier");
    expect(readFileSync("src/features/gallery/service.ts", "utf8")).not.toMatch(/from\("public_renders"\)\s*\.select\("\*"\)/);
  });

  it("asks for every column a render is built from", () => {
    const used = new Set<string>();
    rowToRender(new Proxy({}, { get: (_, k) => { used.add(String(k)); return undefined; } }));
    expect([...used].sort()).toEqual([...columns].sort());
  });

  it("migration 024 leaves visitors exactly these columns", () => {
    const sql = readFileSync("supabase/migrations/024_public_renders_hide_owner.sql", "utf8");
    const granted = sql.match(/grant select \(([^)]+)\)/)![1].split(",").map((c) => c.trim());
    expect(granted).toEqual(columns);
  });
});
