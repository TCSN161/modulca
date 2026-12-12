import { describe, it, expect, beforeEach } from "vitest";
import { useDesignStore, computeDesignStats } from "./store";
import {
  productUnit,
  productLines,
  computeProjectCost,
  computeProjectCostFromData,
} from "./projectCost";
import { PRODUCT_CATALOG } from "@/assets";

const designInitial = useDesignStore.getState();

function twoModules() {
  const cells = [
    { row: 0, col: 0, moduleType: "living" },
    { row: 0, col: 1, moduleType: "bedroom" },
  ];
  useDesignStore.getState().setModulesFromGrid(cells as never, 0);
  return useDesignStore.getState().modules;
}

describe("projectCost (BUG-ST12 + ST31)", () => {
  beforeEach(() => useDesignStore.setState(designInitial, true));

  it("productUnit: per m² → m2, everything else → pcs", () => {
    expect(productUnit({ unit: "per m²" })).toBe("m2");
    expect(productUnit({ unit: "per m2" })).toBe("m2");
    expect(productUnit({ unit: "per unit" })).toBe("pcs");
    expect(productUnit({ unit: "per panel" })).toBe("pcs");
    expect(productUnit({ unit: "per running m" })).toBe("pcs");
  });

  it("getStats() and computeDesignStats() agree (one design cost)", () => {
    const modules = twoModules();
    expect(useDesignStore.getState().getStats()).toEqual(computeDesignStats(modules, "standard"));
  });

  it("per-m² products cover the usable area; pieces stay pieces", () => {
    const lines = productLines(
      [
        { productId: "fin-03", quantity: 1 }, // XPS €12 / m²
        { productId: "fin-02", quantity: 3 }, // gypsum €18 / panel
      ],
      14,
    );
    expect(lines[0]).toMatchObject({ unit: "m2", quantity: 14, total: 168 });
    expect(lines[1]).toMatchObject({ unit: "pcs", quantity: 3, total: 54 });
  });

  it("8.05: a floor with coverRooms covers only those rooms", () => {
    const types = ["living", "bedroom", "bathroom", "terrace"];
    const [wood, tiles] = productLines(
      [
        { productId: "fin-03", quantity: 1, coverRooms: ["living", "bedroom"] },
        { productId: "fin-03", quantity: 1, coverRooms: ["bathroom"] },
      ],
      28,
      PRODUCT_CATALOG,
      types,
    );
    expect([wood.quantity, tiles.quantity]).toEqual([14, 7]);
  });

  it("grand total = design estimate + products", () => {
    const modules = twoModules();
    const c = computeProjectCost({
      modules,
      finishLevel: "standard",
      selectedProducts: [{ productId: "fin-02", quantity: 1 }],
    });
    expect(c.productCost).toBe(18);
    expect(c.grandTotal).toBeCloseTo(c.totalEstimate + 18);
    expect(c.totalEstimate).toBe(useDesignStore.getState().getStats().totalEstimate);
  });

  it("dashboard card (saved data) equals the in-app total", () => {
    const modules = twoModules();
    const selectedProducts = [{ productId: "fin-03", quantity: 1 }];
    const live = computeProjectCost({ modules, finishLevel: "premium", selectedProducts });
    const card = computeProjectCostFromData(
      JSON.parse(JSON.stringify({ modules, finishLevel: "premium", selectedProducts })),
    );
    expect(card.grandTotal).toBe(live.grandTotal);
    expect(card.grandTotal).not.toBe(modules.length * 9 * 1200);
  });

  it("tolerates old rows (modules without wall configs, junk products)", () => {
    const c = computeProjectCostFromData({
      modules: [{ id: "m", row: 0, col: 0, moduleType: "living" }],
      selectedProducts: [{ productId: "nope", quantity: 1 }, "x"],
    });
    expect(Number.isFinite(c.grandTotal)).toBe(true);
    expect(c.totalModules).toBe(1);
    expect(c.productLines).toEqual([]);
  });
});

/** 5.33: shared walls (sharedWalls.ts): every wall priced once, built area from the real footprint. */
describe("computeDesignStats with shared walls", () => {
  const SOLID = { north: "solid", south: "solid", east: "solid", west: "solid" } as const;
  const m = (row: number, col: number, walls: Partial<Record<keyof typeof SOLID, string>> = {}) =>
    ({ row, col, moduleType: "bedroom", label: "R", layoutPreset: "sleep", floorFinish: "oak", wallColor: "alabaster",
      furnitureOverrides: {}, wallConfigs: { ...SOLID, ...walls } }) as never;

  it("single module: 9 m², same price as before 5.33", () => {
    const s = computeDesignStats([m(0, 0, { south: "door", east: "window" })], "standard");
    expect(s.totalArea).toBe(9);
    expect(s.usableArea).toBe(7);
    expect(s.wallUpgradeCost).toBe(600 + 800);
    expect(s.sharedWalls).toBe(0);
  });

  it("two modules: 17.25 m² built (5.75 × 3.00), an interior door on both modules priced once", () => {
    const s = computeDesignStats([m(0, 0, { east: "door" }), m(0, 1, { west: "door" })], "standard");
    expect(s.totalArea).toBeCloseTo(17.25);
    expect(s.sharedWalls).toBe(1);
    expect(s.wallUpgradeCost).toBe(600); // was 1 200 (two doors in a double wall)
  });

  it("a 30 cm upgrade on a shared wall is priced once", () => {
    const thick = { north: 25, south: 25, east: 30, west: 25 } as const;
    const a = { ...(m(0, 0) as object), wallThicknessConfigs: thick };
    const b = { ...(m(0, 1) as object), wallThicknessConfigs: { ...thick, east: 25, west: 30 } };
    expect(computeDesignStats([a, b] as never, "standard").thicknessUpgradeCost).toBe(450);
  });
});
