import { describe, expect, it } from "vitest";
import { isGlazedHatch, isHatch } from "./hatch";
import { KIOSK_PRESETS, SALES_OFFICE_PRESETS } from "./businessLayouts";
import { realGlbPath } from "./components/shared/realModels";
import { readFileSync } from "node:fs";

describe("business pieces in 3D", () => {
  it("only the window of a kiosk is a hatch", () => {
    expect(isHatch("kiosk", "window")).toBe(true);
    expect(isHatch("kiosk", "door")).toBe(false);
    expect(isHatch("office", "window")).toBe(false);
    expect(isHatch(undefined, "window")).toBe(false);
    expect(isGlazedHatch({ moduleType: "kiosk", layoutPreset: "ticket-booth" })).toBe(true);
    expect(isGlazedHatch({ moduleType: "kiosk", layoutPreset: "takeaway-coffee" })).toBe(false);
  });

  it("the business pieces have a real model that fits their place, in a small file", () => {
    const pieces = [...KIOSK_PRESETS, ...SALES_OFFICE_PRESETS].flatMap((p) => p.furniture).filter((f) => /Pastry|Espresso|Scale|Board|Griddle|Fryer|Hood|Warm|Produce|Gift|Urns|Terminal|Waste Corner|Storage Corner|Boiler Corner|Booth Cabinet/.test(f.label));
    expect(pieces).toHaveLength(25);
    for (const f of pieces) {
      const turned = f.facing === "east" || f.facing === "west";
      const glb = realGlbPath(f.label, turned ? f.depth : f.width, turned ? f.width : f.depth);
      expect(glb, f.label).toBeTruthy();
      expect(readFileSync(`public${glb}`).length, f.label).toBeLessThan(150_000);
    }
  });
});
