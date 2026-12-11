import { describe, expect, it } from "vitest";
import type { ModuleConfig, WallConfigs } from "./store";
import {
  builtAreaM2, deriveWalls, drawnWallType, estimatedBuiltAreaM2, gridPitchM, GRID_PITCH_M, rowLength, WALL_30_M, wallMForTier,
} from "./sharedWalls";

/** 5.36: the 30 cm tier pitch, the "drawn once" rule for plans and the count-only estimate. */
const SOLID: WallConfigs = { north: "solid", south: "solid", east: "solid", west: "solid" };
const mod = (row: number, col: number, over: Partial<ModuleConfig> = {}) =>
  ({ row, col, moduleType: "bedroom", wallConfigs: { ...SOLID }, ...over }) as ModuleConfig;

describe("pitch per wall thickness", () => {
  it("25 cm stays 2.75 m; 30 cm overlaps by 0.30 → 2.70 m, two modules 5.70 m", () => {
    expect(gridPitchM()).toBe(GRID_PITCH_M);
    expect(gridPitchM(WALL_30_M)).toBeCloseTo(2.7);
    expect(rowLength(1, WALL_30_M)).toBeCloseTo(3);
    expect(rowLength(2, WALL_30_M)).toBeCloseTo(5.7);
    expect(rowLength(3, WALL_30_M)).toBeCloseTo(8.4);
    expect(rowLength(2)).toBeCloseTo(5.75);
  });

  it("maps the build-up tier to its wall: T4 = 30 cm, the others 25 cm", () => {
    expect(wallMForTier("T4")).toBe(0.3);
    expect(wallMForTier("T3")).toBe(0.25);
    expect(wallMForTier("T1")).toBe(0.25);
  });
});

describe("drawnWallType", () => {
  it("a single module draws its four walls as they are", () => {
    const w = deriveWalls([mod(0, 0, { wallConfigs: { ...SOLID, south: "door" } })]).get("0,0")!;
    expect((["north", "east", "south", "west"] as const).map((s) => drawnWallType(w[s], s))).toEqual(["solid", "solid", "door", "solid"]);
  });

  it("an interior door written on both modules is drawn once, by the owner", () => {
    const walls = deriveWalls([
      mod(0, 0, { wallConfigs: { ...SOLID, east: "door" } }),
      mod(0, 1, { wallConfigs: { ...SOLID, west: "door" } }),
    ]);
    expect(drawnWallType(walls.get("0,0")!.east, "east")).toBe("door");
    expect(drawnWallType(walls.get("0,1")!.west, "west")).toBe("none");
  });

  it("owner wins: a window against a solid wall is drawn once as the window", () => {
    const walls = deriveWalls([mod(0, 0), mod(0, 1, { wallConfigs: { ...SOLID, west: "window" } })]);
    expect(drawnWallType(walls.get("0,0")!.east, "east")).toBe("none");
    expect(drawnWallType(walls.get("0,1")!.west, "west")).toBe("window");
  });

  it("an open joint (same room) is drawn once, from the north / west module", () => {
    const walls = deriveWalls([
      mod(0, 0, { wallConfigs: { ...SOLID, south: "shared" } }),
      mod(1, 0, { wallConfigs: { ...SOLID, north: "shared" } }),
    ]);
    expect(drawnWallType(walls.get("0,0")!.south, "south")).toBe("shared");
    expect(drawnWallType(walls.get("1,0")!.north, "north")).toBe("none");
  });
});

describe("estimatedBuiltAreaM2", () => {
  it("one module 9, a pair 17.25, four as 2 × 2, never above n × 9", () => {
    expect(estimatedBuiltAreaM2(0)).toBe(0);
    expect(estimatedBuiltAreaM2(1)).toBe(9);
    expect(estimatedBuiltAreaM2(2)).toBe(17.25);
    expect(estimatedBuiltAreaM2(4)).toBe(builtAreaM2([{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 1, col: 0 }, { row: 1, col: 1 }]));
    expect(estimatedBuiltAreaM2(4)).toBeCloseTo(33.06, 2);
    for (let n = 2; n <= 12; n++) expect(estimatedBuiltAreaM2(n)).toBeLessThan(n * 9);
  });
});
