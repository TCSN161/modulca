// @vitest-environment node
/** "Bathroom with Hall": one module split into a small hall (beside the bathroom or across its front) and a bathroom, and the two houses that use it. */
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BUILDING_PRESETS } from "@/shared/types";
import { moduleCheckInput } from "./rules/adapt";
import { checkLayout } from "./rules/check";
import { houseRoomCheckInput } from "./rules/houseRoom";
import { endAtInnerWall, fitInnerWalls, FRONT_HALL_PRESETS, HALF_BATH_PRESETS, hasOwnHall, INNER_WALL_AREA, isFrontHall, isInnerDoor, isInnerWall, roomParts } from "./halfBathLayouts";
import { resolveDoor } from "./door";
import { houseDoors } from "./houseDoors";
import { computeHouseWalls } from "./houseWalls";
import { ownHallElements } from "./components/technical/drawings/mepOwnHall";
import { withHouseDoors } from "./houseDoors";
import { buildModules } from "./landSync";
import { getAutoPresets, getPresetsForType, modelFrame } from "./layouts";
import { variantsForLabel } from "./components/shared/furnitureVariants";
import { getModuleLayout } from "./layoutRotation";
import { presetCells } from "./projectTemplate";
import { walkObstacles } from "./components/viewer/walkModel";
import { buildHouse } from "./components/viewer/houseModel";
import PlanFurnitureSymbols from "./components/planSymbols/PlanFurnitureSymbols";

const TURNS = [0, 90, 180, 270].flatMap((layoutRotation) => [false, true].map((layoutMirrored) => ({ layoutRotation, layoutMirrored })));
const sideIds = HALF_BATH_PRESETS.map((p) => p.id), frontIds = FRONT_HALL_PRESETS.map((p) => p.id);
const ids = [...sideIds, ...frontIds];
const layout = (id: string, turn = TURNS[0], heightVariant?: "low") =>
  getModuleLayout({ moduleType: "bathroom", layoutPreset: id, ...turn, ...(heightVariant ? { heightVariant } : {}) } as Parameters<typeof getModuleLayout>[0]).furniture;
const house = (id: string) => buildModules(presetCells(BUILDING_PRESETS.find((p) => p.id === id)!), { floor: "oak", wall: "alabaster" });

describe("bathroom with hall: the layouts", () => {
  it("four and three of them, offered for the ordinary bathroom, never picked by the automatic furnishing", () => {
    expect([sideIds.length, frontIds.length]).toEqual([4, 3]);
    expect(ids.filter(isFrontHall)).toEqual(frontIds);
    expect(ids.every((id) => hasOwnHall({ moduleType: "bathroom", layoutPreset: id }))).toBe(true);
    expect(getPresetsForType("bathroom").map((p) => p.id)).toEqual(expect.arrayContaining(ids));
    expect(getAutoPresets("bathroom").filter((p) => ids.includes(p.id))).toEqual([]);
    expect(hasOwnHall({ moduleType: "bathroom", layoutPreset: "accessible" })).toBe(false);
    expect(hasOwnHall({ moduleType: "bedroom", layoutPreset: ids[0] })).toBe(false);
  });

  it.each(ids)("%s: the same bathroom, and nothing in the way of its door", (id) => {
    const f = layout(id);
    const [door] = f.filter((i) => isInnerDoor(i.label));
    expect(f.filter((i) => /toilet|vanity|shower|mirror/i.test(i.label))).toEqual(layout(isFrontHall(id) ? frontIds[0] : sideIds[0]).filter((i) => /toilet|vanity|shower|mirror/i.test(i.label)));
    // the leaf swings over 80 × 80 cm from its open place: in the hall towards the entrance, or in the bathroom west of the hinge
    const sweep = isFrontHall(id) ? { x: door.x + door.width - 0.8, z: door.z } : { x: door.x, z: door.z };
    const inSwing = f.filter((i) => !isInnerWall(i.label) && !isInnerDoor(i.label)
      && i.x < sweep.x + 0.79 && i.x + i.width > sweep.x + 0.01 && i.z < sweep.z + 0.79 && i.z + i.depth > sweep.z + 0.01);
    expect(inSwing).toEqual([]);
  });

  it.each(frontIds)("%s: no door opens into the hall, 130 cm stay free between its two ends", (id) => {
    const f = layout(id), [hall, bath] = [roomParts(f)!.find((p) => p.type === "hallway")!, roomParts(f)!.find((p) => p.type === "bathroom")!];
    expect([hall.width, hall.depth, bath.width, bath.depth].map((v) => Math.round(v * 100))).toEqual([250, 100, 250, 140]);
    expect(resolveDoor({ moduleType: "bathroom", layoutPreset: id }, "south")).toMatchObject({ position: "center", swing: "out" });
    const door = f.find((i) => isInnerDoor(i.label))!;
    expect(door.z + door.depth).toBeLessThanOrEqual(bath.z + bath.depth + 0.001);
    const stored = f.filter((i) => i.z > hall.z - 0.01);
    expect(Math.min(...stored.filter((i) => i.x > 1.5).map((i) => i.x)) - Math.max(...stored.filter((i) => i.x < 1.5).map((i) => i.x + i.width))).toBeGreaterThanOrEqual(1.299);
    // 60 cm in front of the shower stay out of the door's reach (hinge 1.90 / 1.65, leaf 80)
    const s = f.find((i) => /shower/i.test(i.label))!;
    expect(Math.hypot(1.9 - (s.x + s.width), 0)).toBeGreaterThan(0.8);
  });

  it.each(ids)("%s: no finding with its own door, a high window at the basin, mirrored too", (id) => {
    const front = isFrontHall(id);
    const base = { north: front ? "window-high" : "solid", south: "door", east: front ? "solid" : "window-high", west: "solid" } as const;
    const { room, items } = moduleCheckInput({ moduleType: "bathroom", layoutPreset: id, wallConfigs: base });
    expect(checkLayout(room, items).map((v) => `${v.severity} ${v.ruleId} ${v.items}`)).toEqual([]);
    const mirrored = moduleCheckInput({ moduleType: "bathroom", layoutPreset: id, layoutMirrored: true, wallConfigs: { ...base, east: "solid", west: front ? "solid" : "window-high" } });
    expect(checkLayout(mirrored.room, mirrored.items).map((v) => `${v.severity} ${v.ruleId} ${v.items}`)).toEqual([]);
  });

  it.each(ids)("%s: two rooms however it is turned, the door leaf on the inner wall", (id) => {
    for (const turn of TURNS) {
      const f = layout(id, turn), parts = roomParts(f)!;
      expect(parts.map((p) => [p.type, p.area]).sort()).toEqual([["bathroom", 3.5], ["hallway", 2.5]]);
      const [door] = f.filter((i) => isInnerDoor(i.label));
      expect(endAtInnerWall(door, f, "left")).toBe(!endAtInnerWall(door, f, "right"));
      for (const i of f) {
        expect(Math.min(i.x, i.z), `${i.id} ${JSON.stringify(turn)}`).toBeGreaterThanOrEqual(0.249);
        expect(Math.max(i.x + i.width, i.z + i.depth), i.id).toBeLessThanOrEqual(2.751);
      }
      // the shower's screen stands towards the basin (right hand end: "Shower", left: "Rain Shower"), at any turn with a real model
      const [shower, basin] = [f.find((i) => /shower/i.test(i.label))!, f.find((i) => /vanity/i.test(i.label))!];
      const mid = (i: typeof shower) => [i.x + i.width / 2, i.z + i.depth / 2];
      const [dx, dz] = [mid(basin)[0] - mid(shower)[0], mid(basin)[1] - mid(shower)[1]];
      const toRight = { south: dx, north: -dx, east: -dz, west: dz }[shower.facing ?? "south"];
      expect(shower.label, JSON.stringify(turn)).toBe(toRight > 0 ? "Shower" : "Rain Shower");
      const frame = modelFrame(shower);
      expect(variantsForLabel(shower.label).find((v) => v.w === frame.modelW && v.d === frame.modelD)?.id).toBe(`shower-${isFrontHall(id) ? "80x80" : "90x80"}${toRight > 0 ? "" : "-left"}`);
    }
  });

  it.each(sideIds)("%s: you step out of the shower sideways, onto 60 × 90 free floor", (id) => {
    const f = layout(id), s = f.find((i) => /shower/i.test(i.label))!, basin = f.find((i) => /vanity/i.test(i.label))!, wc = f.find((i) => /toilet/i.test(i.label))!;
    expect(s).toMatchObject({ facing: "west", x: 1.95, z: 1.85, width: 0.8, depth: 0.9 });
    expect(f.filter((i) => i.x < 1.94 && i.x + i.width > 1.36 && i.z + i.depth > 1.86 && !isInnerWall(i.label))).toEqual([]);
    expect(s.z - basin.z - basin.depth).toBeGreaterThanOrEqual(0.149);
    // axes: WC 45 from the wall, 67.5 to the basin (Neufert p. 160)
    expect(wc.z + wc.depth / 2 - 0.25).toBeCloseTo(0.45);
    expect(basin.z + basin.depth / 2 - wc.z - wc.depth / 2).toBeGreaterThanOrEqual(0.675);
  });

  it.each(ids)("%s: the installation points stand at their fixtures, however it is turned", (id) => {
    for (const turn of TURNS) {
      const f = layout(id, turn), points = ownHallElements({ moduleType: "bathroom", layoutPreset: id, ...turn } as Parameters<typeof ownHallElements>[0]);
      for (const [type, label] of [["fixture-wc", /toilet/i], ["fixture-sink", /vanity/i], ["fixture-shower", /shower/i]] as const) {
        const p = points.find((e) => e.type === type)!, i = f.find((x) => label.test(x.label))!;
        const [x, z] = [0.25 + p.x * 2.5, 0.25 + p.y * 2.5];
        expect(x > i.x && x < i.x + i.width && z > i.z && z < i.z + i.depth, `${type} ${JSON.stringify(turn)}`).toBe(true);
      }
    }
  });

  it("walls and door leaf end at the ceiling of a low module, without a lintel", () => {
    const f = fitInnerWalls(HALF_BATH_PRESETS[0].furniture, 1.9);
    expect(f.filter((i) => isInnerWall(i.label)).map((i) => i.height)).toEqual([1.9, 1.9]);
    expect(f.find((i) => isInnerDoor(i.label))!.height).toBe(1.9);
  });

  it("other layouts stay one room", () => {
    for (const p of getPresetsForType("bathroom")) if (!ids.includes(p.id)) expect(roomParts(p.furniture), p.id).toBeNull();
    expect(INNER_WALL_AREA).toBeCloseTo(0.1 * (2.5 - 0.8), 5);
  });

  it("the plan shows two pieces of inner wall and the door's quarter circle, not the wall over the door", () => {
    const f = layout(ids[0]);
    const all = renderToStaticMarkup(<svg><PlanFurnitureSymbols items={f} look="color" /></svg>);
    expect(all.match(/fill="#4A453F"/g)).toHaveLength(2);
    expect(all).toMatch(/A80 80/);
    // the glass of the shower on its left hand end, on the right in a mirrored room
    const symbol = (mirrored: boolean) => renderToStaticMarkup(<svg><PlanFurnitureSymbols items={layout(ids[0], { layoutRotation: 0, layoutMirrored: mirrored })} look="line" /></svg>)
      .split("<g data-symbol=").find((g) => /^"(Rain )?Shower"/.test(g))!;
    expect(symbol(false)).toMatch(/<rect x="0" y="0" width="3" height="80"/);
    expect(symbol(true)).toMatch(/<rect x="87" y="0" width="3" height="80"/);
  });
});

describe("hall across the front, in a house", () => {
  const cells = (bath: string, kitchen: [number, number], rest: [number, number, string][]) =>
    [{ row: 1, col: 0, moduleType: "bathroom", layoutPreset: bath }, { row: kitchen[0], col: kitchen[1], moduleType: "kitchen" }, ...rest.map(([row, col, moduleType]) => ({ row, col, moduleType }))];

  it("the window is in the bathroom's back wall, opposite the entrance, or there is none", () => {
    const open = computeHouseWalls(cells(frontIds[0], [2, 0], [[2, 1, "living"], [1, 1, "bedroom"]])).get("1,0")!;
    expect(open).toEqual({ north: "window-high", south: "door", east: "solid", west: "solid" });
    // kitchen behind it: a common wet wall, no window
    const closed = computeHouseWalls(cells(frontIds[0], [0, 0], [[0, 1, "living"], [1, 1, "living"], [2, 0, "hallway"], [2, 1, "bedroom"]])).get("1,0")!;
    expect(closed).toEqual({ north: "solid", south: "door", east: "solid", west: "solid" });
  });

  it.each(frontIds)("%s in the compact house: clean rooms, the entrance opens into the kitchen, you can walk to the basin", (id) => {
    const base = BUILDING_PRESETS.find((p) => p.id === "house-compact-hall")!;
    const modules = buildModules(presetCells({ ...base, cells: base.cells.map((c) => (c[2] === "bathroom" ? [c[0], c[1], c[2], id] : c)) as typeof base.cells }), { floor: "oak", wall: "alabaster" });
    const built = withHouseDoors(modules);
    for (const m of built) {
      const { room, items } = houseRoomCheckInput(built, m.row, m.col)!;
      expect(checkLayout(room, items).map((v) => `${v.severity} ${v.ruleId}`), m.moduleType).toEqual([]);
    }
    const entrance = houseDoors(modules).find((d) => d.row === 0 && d.col === 0)!;
    expect(entrance).toMatchObject({ side: "south", interior: true, door: { position: "center", swing: "out" }, blockedBy: [] });
    const house = buildHouse(modules), info = house.find((h) => h.module.moduleType === "bathroom")!;
    for (const o of walkObstacles(house)) for (let z = info.z + 1.0; z <= info.z + 3.5; z += 0.1) {
      expect(Math.hypot(info.x + 1.5 - Math.max(o.x0, Math.min(info.x + 1.5, o.x1)), z - Math.max(o.z0, Math.min(z, o.z1)))).toBeGreaterThan(0.2);
    }
  });
});

describe("bathroom with hall: the two houses", () => {
  it.each([["house-compact-hall", "half-hall"], ["studio-artist-hall", "half-hall-hooks"]])("%s", (id, asked) => {
    const modules = house(id), built = withHouseDoors(modules);
    const bath = modules.find((m) => m.moduleType === "bathroom")!;
    expect(bath.layoutPreset).toBe(asked);
    const doors = (["north", "south", "east", "west"] as const).filter((s) => bath.wallConfigs[s] === "door");
    expect(doors).toEqual(["south"]);
    expect(modules.find((m) => m.row === bath.row + 1 && m.col === bath.col)!.moduleType).toBe("kitchen");
    for (const m of built) {
      const { room, items } = houseRoomCheckInput(built, m.row, m.col)!;
      expect(checkLayout(room, items).map((v) => `${v.severity} ${v.ruleId}`), m.moduleType).toEqual([]);
    }
  });

  it("you can walk from the hall into the bathroom", () => {
    const info = buildHouse(house("studio-artist-hall")).find((h) => h.module.moduleType === "bathroom")!;
    const [y, x0, x1] = [info.z + 1.35, info.x + 0.9, info.x + 1.7]; // through the opening, along its middle
    for (const o of walkObstacles([info])) for (let x = x0; x <= x1; x += 0.1) {
      const d = Math.hypot(x - Math.max(o.x0, Math.min(x, o.x1)), y - Math.max(o.z0, Math.min(y, o.z1)));
      expect(d).toBeGreaterThan(0.2);
    }
  });

  it("the houses they come from keep their bathroom", () => {
    for (const id of ["house-compact", "studio-artist"]) expect(house(id).some((m) => hasOwnHall(m))).toBe(false);
  });
});
