/**
 * 5.12 — annex room types, presets and the two B0 rules (ANX-01 grill, ANX-02 sauna height).
 */
import { describe, it, expect } from "vitest";
import { MODULE_TYPES } from "@/shared/types";
import { getPresetsForType, type FurnitureItem } from "../layouts";
import { checkLayout } from "../rules/check";
import { moduleCheckInput, moduleRoom, presetItemToRuleItem, standaloneWalls } from "../rules/adapt";
import { ANNEX_TYPES, ANNEX_ROOM_TYPES, ANNEX_LABEL_TAGS } from "./annexTypes";
import { MODULE_HEIGHTS, ceilingCm } from "./moduleHeight";
import { isPlaceholderLabel } from "../furniturePlaceholders";

const active = ANNEX_TYPES.filter((a) => a.status === "active" && a.roomType);

describe("annex catalogue", () => {
  it("seven functions ship now (5.19: + artist studio, garden lounge), each a palette type with ≥ 2 presets", () => {
    expect(ANNEX_ROOM_TYPES).toEqual(["gazebo", "summer-kitchen", "sauna", "workshop", "garden-office", "artist-studio", "garden-lounge"]);
    for (const a of active) {
      expect(MODULE_TYPES.some((m) => m.id === a.roomType)).toBe(true);
      expect(getPresetsForType(a.roomType!).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("stubs are coming soon and hidden from the palette", () => {
    const soon = ANNEX_TYPES.filter((a) => a.status === "soon").map((a) => a.kind);
    expect(soon).toEqual(["bathroom", "technical", "garage", "gym"]);
    for (const k of ["technical", "garage", "gym"]) expect(MODULE_TYPES.some((m) => m.id === k)).toBe(false);
  });

  it("every label has RO / EN / NL", () => {
    for (const a of ANNEX_TYPES) for (const l of ["ro", "en", "nl"] as const) expect(a.label[l].length).toBeGreaterThan(2);
  });

  it("annex labels draw as sized placeholders until 3.15's models land", () => {
    for (const label of Object.keys(ANNEX_LABEL_TAGS)) {
      if (label === "office desk" || label === "office chair") continue; // kit GLBs exist
      expect(isPlaceholderLabel(label), label).toBe(true);
    }
  });
});

describe("B0 findings in the presets", () => {
  const all = active.flatMap((a) => getPresetsForType(a.roomType!).map((p) => ({ type: a.roomType!, p })));

  it("only grills (and the car of the carport, useLayouts.ts) are drawn outside, ≥ 61 cm from the module's outer face", () => {
    const outside = all.flatMap(({ p }) => p.furniture.filter((f) => f.outside && f.label !== "Car"));
    expect(outside.length).toBe(2);
    for (const f of outside) {
      expect(f.label).toMatch(/grill/i);
      const gap = Math.max(f.x - 3, -(f.x + f.width), f.z - 3, -(f.z + f.depth));
      expect(gap).toBeGreaterThanOrEqual(0.61 - 1e-9);
    }
  });

  it("no grill stands inside an annex module (ANX-01)", () => {
    for (const { p } of all) {
      expect(p.furniture.filter((f) => !f.outside && /grill|bbq/i.test(f.label))).toEqual([]);
    }
  });

  it("sauna: partitioned cabin of 5–8 m³ (6 kW heater), not the whole module", () => {
    for (const p of getPresetsForType("sauna")) {
      const wall = p.furniture.find((f) => f.label === "Sauna Partition") as FurnitureItem;
      const depth = wall.z - 0.25, width = 2.5, height = wall.height;
      const m3 = depth * width * height;
      expect(m3).toBeGreaterThanOrEqual(5);
      expect(m3).toBeLessThanOrEqual(8);
      expect(p.furniture.some((f) => f.label === "Sauna Heater")).toBe(true);
    }
  });

  it("annex default walls: gazebo open, summer kitchen open front, garden office windows E/W", () => {
    expect(Object.values(standaloneWalls("gazebo"))).toEqual(["none", "none", "none", "none"]);
    expect(standaloneWalls("summer-kitchen")).toEqual({ north: "solid", east: "solid", south: "none", west: "solid" });
    expect(standaloneWalls("garden-office")).toEqual({ north: "solid", east: "window", south: "door", west: "window" });
    expect(standaloneWalls("sauna")).toEqual({ north: "solid", east: "solid", south: "door", west: "solid" });
  });
});

describe("ANX-01 / ANX-02", () => {
  const grill = { id: "g", label: "Gas Grill", x: 1, z: 1, width: 0.61, depth: 1.26, height: 1.16, color: "#333" };

  it("a grill inside a roofed annex is blocked; the open terrace deck is not checked", () => {
    const item = presetItemToRuleItem(grill);
    expect(checkLayout(moduleRoom("summer-kitchen", standaloneWalls("summer-kitchen")), [item]).map((v) => v.ruleId)).toContain("ANX-01");
    expect(checkLayout(moduleRoom("terrace", standaloneWalls("terrace")), [item]).map((v) => v.ruleId)).not.toContain("ANX-01");
  });

  it("sauna in the low module: heater needs ≥ 2.0 m (blocked), standard module is fine", () => {
    expect(ceilingCm("low")).toBe(190);
    expect(ceilingCm(undefined)).toBe(270);
    const mod = { moduleType: "sauna", layoutPreset: "cabin" };
    const std = moduleCheckInput(mod);
    expect(checkLayout(std.room, std.items).map((v) => v.ruleId)).toEqual([]);
    const low = moduleCheckInput({ ...mod, heightVariant: "low" });
    const ids = checkLayout(low.room, low.items).map((v) => v.ruleId);
    expect(ids).toContain("ANX-02");
    expect(ids).toContain("GEN-01"); // the 2.1 m cabin wall is taller than 1.9 m
  });

  it("a workshop and a gazebo fit the low module without findings", () => {
    for (const [type, preset] of [["gazebo", "picnic"], ["workshop", "workbench"]] as const) {
      const low = moduleCheckInput({ moduleType: type, layoutPreset: preset, heightVariant: "low" });
      expect(checkLayout(low.room, low.items), `${type}/${preset}`).toEqual([]);
    }
  });

  it("low module values (R7 §5): ≤ 2.5 m total, ~1.90 m clear", () => {
    expect(MODULE_HEIGHTS.low.totalM).toBeLessThanOrEqual(2.5);
    expect(MODULE_HEIGHTS.low.clearM).toBeGreaterThanOrEqual(1.75);
    expect(MODULE_HEIGHTS.low.clearM).toBeLessThanOrEqual(1.95);
  });
});
