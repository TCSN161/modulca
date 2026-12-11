import { describe, expect, it } from "vitest";
import type { ModuleConfig, WallConfigs } from "./store";
import {
  GRID_PITCH_M, ROOM_INTERIOR_M, builtWallConfigs, deriveWalls, footprint, moduleOrigin, rowLength, unionArea,
} from "./sharedWalls";

const SOLID: WallConfigs = { north: "solid", south: "solid", east: "solid", west: "solid" };
const mod = (row: number, col: number, over: Partial<ModuleConfig> = {}) =>
  ({ row, col, moduleType: "bedroom", wallConfigs: { ...SOLID }, ...over }) as ModuleConfig;

describe("sharedWalls geometry", () => {
  it("keeps a single module at 3.00 m and puts neighbours on a 2.75 m pitch", () => {
    expect(GRID_PITCH_M).toBeCloseTo(2.75);
    expect(ROOM_INTERIOR_M).toBeCloseTo(2.5);
    expect(rowLength(1)).toBeCloseTo(3);
    expect(rowLength(2)).toBeCloseTo(5.75);
    expect(rowLength(3)).toBeCloseTo(8.5);
    expect(moduleOrigin(0, 0)).toEqual({ x: 0, z: 0 });
    expect(moduleOrigin(2, 1)).toEqual({ x: 2.75, z: 5.5 });
  });

  it("measures a union of rectangles exactly", () => {
    expect(unionArea([{ x0: 0, x1: 3, z0: 0, z1: 3 }, { x0: 2.75, x1: 5.75, z0: 0, z1: 3 }])).toBeCloseTo(17.25);
  });
});

describe("deriveWalls", () => {
  it("single module: four exterior walls, each drawn by itself", () => {
    const w = deriveWalls([mod(0, 0)]).get("0,0")!;
    for (const s of ["north", "east", "south", "west"] as const) {
      expect(w[s]).toEqual({ role: "exterior", type: "solid", draws: true });
    }
  });

  it("two rooms side by side share one wall, drawn once (by the west module)", () => {
    const walls = deriveWalls([mod(0, 0), mod(0, 1)]);
    const a = walls.get("0,0")!.east, b = walls.get("0,1")!.west;
    expect(a.role).toBe("shared");
    expect(b.role).toBe("shared");
    expect([a.draws, b.draws]).toEqual([true, false]);
  });

  it("an interior door written on both modules becomes one door", () => {
    const walls = deriveWalls([
      mod(0, 0, { wallConfigs: { ...SOLID, south: "door" } }),
      mod(1, 0, { wallConfigs: { ...SOLID, north: "door" } }),
    ]);
    const sides = [walls.get("0,0")!.south, walls.get("1,0")!.north];
    expect(sides.map((s) => s.type)).toEqual(["door", "door"]);
    expect(sides.filter((s) => s.draws)).toHaveLength(1);
  });

  it("the stronger type wins and its module owns the wall", () => {
    const walls = deriveWalls([mod(0, 0), mod(0, 1, { wallConfigs: { ...SOLID, west: "door" } })]);
    expect(walls.get("0,0")!.east).toMatchObject({ role: "shared", type: "door", draws: false });
    expect(walls.get("0,1")!.west).toMatchObject({ role: "shared", type: "door", draws: true });
  });

  it("same room: open joint, nothing drawn", () => {
    const walls = deriveWalls([
      mod(0, 0, { moduleType: "living", wallConfigs: { ...SOLID, east: "shared" } }),
      mod(0, 1, { moduleType: "living", wallConfigs: { ...SOLID, west: "shared" } }),
    ]);
    expect(walls.get("0,0")!.east).toMatchObject({ role: "open", draws: false });
    expect(builtWallConfigs(walls.get("0,0")!).east).toBe("shared");
  });

  it("a terrace next door leaves the room's wall exterior", () => {
    const walls = deriveWalls([mod(0, 0), mod(0, 1, { moduleType: "terrace", wallConfigs: { ...SOLID, west: "shared" } })]);
    expect(walls.get("0,0")!.east).toMatchObject({ role: "exterior", draws: true });
    expect(walls.get("0,1")!.west).toMatchObject({ role: "exterior", draws: false });
    expect(builtWallConfigs(walls.get("0,1")!).west).toBe("none");
  });
});

describe("footprint", () => {
  it("single module: 9.00 m² built, 6.25 m² usable (as before)", () => {
    expect(footprint([mod(0, 0)])).toEqual({
      builtArea: 9, usableArea: 6.25, exteriorSides: 4, sharedWalls: 0, openJoints: 0, width: 3, depth: 3,
    });
  });

  it("two modules in a row: 5.75 × 3.00, one shared wall", () => {
    const f = footprint([mod(0, 0), mod(0, 1)]);
    expect(f.width).toBeCloseTo(5.75);
    expect(f.builtArea).toBeCloseTo(17.25);
    expect(f.usableArea).toBeCloseTo(12.5);
    expect(f.sharedWalls).toBe(1);
    expect(f.exteriorSides).toBe(6);
  });

  it("2 × 2: 5.75 × 5.75, four shared walls", () => {
    const f = footprint([mod(0, 0), mod(0, 1), mod(1, 0), mod(1, 1)]);
    expect(f.builtArea).toBeCloseTo(33.06, 2);
    expect(f.sharedWalls).toBe(4);
    expect(f.usableArea).toBeCloseTo(25);
  });

  it("open joints add their strip (and the node square) to the usable floor", () => {
    const open = { north: "solid", south: "shared", east: "shared", west: "shared" } as WallConfigs;
    const cells = [mod(0, 0), mod(0, 1), mod(1, 0), mod(1, 1)].map((m) => ({ ...m, moduleType: "living", wallConfigs: { ...open, north: "shared" } as WallConfigs }));
    const f = footprint(cells);
    expect(f.openJoints).toBe(4);
    expect(f.usableArea).toBeCloseTo(5.25 * 5.25);
  });

  it("L shape of three modules", () => {
    const f = footprint([mod(0, 0), mod(1, 0), mod(1, 1)]);
    expect(f.builtArea).toBeCloseTo(5.75 * 5.75 - 2.75 * 2.75);
    expect(f.sharedWalls).toBe(2);
  });
});
