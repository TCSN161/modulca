/** 5.34 — area labels from the real footprint (land, wizard, locked summary). */
import { describe, expect, it } from "vitest";
import { builtAreaM2, footprint } from "./sharedWalls";
import { buildLockedSummary } from "@/features/plan-limits/lockedSummary";
import type { ModuleConfig } from "./store";

const at = (row: number, col: number) => ({ row, col });

describe("builtAreaM2", () => {
  it("one module stays 9 m², two in a row 17.25, 2 × 2 33.06", () => {
    expect(builtAreaM2([])).toBe(0);
    expect(builtAreaM2([at(0, 0)])).toBe(9);
    expect(builtAreaM2([at(0, 0), at(0, 1)])).toBe(17.25);
    expect(builtAreaM2([at(0, 0), at(0, 1), at(1, 0), at(1, 1)])).toBe(33.06);
  });
  it("matches footprint().builtArea", () => {
    const mods = [at(0, 0), at(0, 1), at(1, 0)].map((p) => ({ ...p, moduleType: "bedroom" }) as ModuleConfig);
    expect(builtAreaM2(mods)).toBe(footprint(mods).builtArea);
  });
  it("locked summary uses it when modules have positions", () => {
    const data = { modules: [{ row: 0, col: 0, moduleType: "bedroom" }, { row: 0, col: 1, moduleType: "kitchen" }] };
    expect(buildLockedSummary({ id: "p", name: "x", data }).areaM2).toBe(17.25);
  });
});
