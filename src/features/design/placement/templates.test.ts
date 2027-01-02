/** 8.05: the ready-made houses follow the same principles as the generated ones. */
import { describe, expect, it } from "vitest";
import { BUILDING_PRESETS } from "@/shared/types";
import { QUICK_PRESETS } from "@/features/land/quickPresets";
import { computeHouseWalls } from "../houseWalls";
import { brokenPrinciples } from "./planChecks";

const houses = [
  // offices, annexes and business templates are not homes: officeHouses.test.ts and businessHouses.test.ts check them
  ...BUILDING_PRESETS.filter((p) => p.category !== "office" && p.category !== "business" && p.category !== "annex").map((p) => ({ id: p.id, cells: p.cells.map(([row, col, moduleType, layoutPreset]) => ({ row, col, moduleType, layoutPreset })) })),
  ...QUICK_PRESETS.map((p) => ({ id: p.id, cells: p.cells.map((c) => ({ ...c, moduleType: c.moduleType! })) })),
];

describe("house templates", () => {
  for (const { id, cells } of houses) it(id, () => {
    expect(brokenPrinciples(cells, computeHouseWalls(cells))).toEqual([]);
  });

  it("the old Family House (bedrooms behind bedrooms) would fail", () => {
    const rows = [["living", "kitchen", "terrace"], ["hallway", "bathroom", "bedroom"], ["bedroom", "bedroom", "bathroom"]];
    const cells = rows.flatMap((line, row) => line.map((moduleType, col) => ({ row, col, moduleType })));
    expect(brokenPrinciples(cells, computeHouseWalls(cells))).toEqual(expect.arrayContaining(["PLC-08"]));
  });
});
