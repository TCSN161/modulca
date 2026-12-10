import { describe, expect, it } from "vitest";
import type { ModuleConfig } from "../../store";
import { buildHouse, houseBounds } from "./houseModel";
import { inputFromKeys, moduleAt, walkObstacles, walkStep } from "./walkModel";

const mod = (row: number, col: number, wallConfigs: ModuleConfig["wallConfigs"]): ModuleConfig => ({
  row, col, moduleType: "empty", label: "R", layoutPreset: "none", floorFinish: "oak", wallColor: "alabaster",
  furnitureOverrides: {}, wallConfigs,
});

/** Walk `metres` in small steps, like the frame loop does. */
function walk(modules: ModuleConfig[], from: [number, number], dir: [number, number], metres: number): [number, number] {
  const house = buildHouse(modules);
  const obstacles = walkObstacles(house), bounds = houseBounds(house);
  let [x, z] = from;
  for (let i = 0; i < metres / 0.05; i++) [x, z] = walkStep(obstacles, bounds, x, z, dir[0] * 0.05, dir[1] * 0.05);
  return [x, z];
}

describe("walking", () => {
  const room = mod(0, 0, { north: "solid", south: "door", east: "window", west: "solid" });

  it("stops at a solid wall and at a window sill", () => {
    expect(walk([room], [1.5, 1.5], [0, -1], 3)[1]).toBeGreaterThanOrEqual(0.25 + 0.2 - 0.001);
    expect(walk([room], [1.5, 1.5], [1, 0], 3)[0]).toBeLessThanOrEqual(2.75 - 0.2 + 0.001);
  });

  it("can leave the corner where the rooms view starts you", () => {
    const [x, z] = walk([room], [0.45, 0.45], [0.7, 0.7], 1);
    expect(x).toBeGreaterThan(1);
    expect(z).toBeGreaterThan(1);
    // even when already a little inside a wall
    expect(walk([room], [0.4, 0.4], [1, 0], 1)[0]).toBeGreaterThan(1.2);
  });

  it("goes out through the door", () => {
    expect(walk([room], [1.5, 1.5], [0, 1], 3)[1]).toBeGreaterThan(3.5);
  });

  it("passes between modules that share an open side", () => {
    const open = [
      mod(0, 0, { north: "solid", south: "solid", east: "shared", west: "solid" }),
      mod(0, 1, { north: "solid", south: "solid", east: "solid", west: "shared" }),
    ];
    const [x, z] = walk(open, [1.5, 1.5], [1, 0], 3);
    expect(moduleAt(buildHouse(open), x, z)?.key).toBe("0,1");
  });

  it("slides along a wall instead of sticking to it", () => {
    const [x, z] = walk([room], [1, 0.46], [0.7, -0.7], 1);
    expect(z).toBeCloseTo(0.46, 1);
    expect(x).toBeGreaterThan(1.5);
  });

  it("walks around tall furniture but not around a bed", () => {
    const house = buildHouse([{ ...room, moduleType: "bedroom", layoutPreset: "sleep" }]);
    const walls = walkObstacles(buildHouse([room])).length;
    expect(walkObstacles(house).length).toBe(walls + 1); // the wardrobe only
  });

  it("reads WASD and arrows, opposite keys cancelling", () => {
    expect(inputFromKeys(["KeyW", "ArrowUp", "KeyD"])).toEqual({ forward: 1, strafe: 1 });
    expect(inputFromKeys(["KeyW", "KeyS", "KeyQ"])).toEqual({ forward: 0, strafe: 0 });
  });
});
