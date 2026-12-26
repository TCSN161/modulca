/** Costin, 26 Dec 2026: a 3-module office had the same room three times and a desk in front of a door. */
import { describe, expect, it } from "vitest";
import { BUILDING_PRESETS } from "@/shared/types";
import { houseDoors, withHouseDoors } from "./houseDoors";
import { SIDES } from "./houseWalls";
import { buildModules } from "./landSync";
import { OFFICE_PRESETS } from "./officeLayouts";
import { getModuleLayout } from "./layoutRotation";
import { getWallPresets } from "./layouts";
import { hasDiningTable } from "./furnish";
import { roomGroups } from "./rooms";
import { checkLayout } from "./rules/check";
import { houseRoomCheckInput } from "./rules/houseRoom";
import type { ModuleConfig } from "./store";

const L: [number, number][] = [[0, 0], [0, 1], [1, 1]];
const ROW: [number, number][] = [[0, 0], [0, 1], [0, 2]];
const build = (cells: [number, number, string][]) =>
  buildModules(cells.map(([row, col, moduleType]) => ({ row, col, moduleType })), { floor: "oak", wall: "alabaster" });
const blocks = (modules: ModuleConfig[]) => {
  const house = withHouseDoors(modules);
  return roomGroups(house).flatMap((r) => {
    const { room, items } = houseRoomCheckInput(house, r[0].row, r[0].col)!;
    return checkLayout(room, items).filter((v) => v.severity === "block").map((v) => `${v.ruleId} ${v.items.join(",")}`);
  });
};
const offices = (modules: ModuleConfig[]) => modules.filter((m) => m.moduleType.endsWith("office"));
const hasDesk = (m: ModuleConfig) => getModuleLayout(m).furniture.some((f) => /desk/i.test(f.label));

const houses: [string, [number, number, string][]][] = [
  ...BUILDING_PRESETS.filter((p) => p.category === "office").map((p): [string, [number, number, string][]] => [p.id, p.cells.map(([r, c, t]) => [r, c, t])]),
  ...["office", "garden-office"].flatMap((t) => ([["L", L], ["row", ROW]] as const)
    .map(([n, cells]): [string, [number, number, string][]] => [`3 × ${t}, ${n}`, cells.map(([r, c]) => [r, c, t])])),
];

describe("offices of 3 modules", () => {
  it("has five ready-made ones", () => {
    expect(BUILDING_PRESETS.filter((p) => p.category === "office")).toHaveLength(5);
  });

  for (const [name, cells] of houses) describe(name, () => {
    const modules = build(cells);

    it("no furniture in a doorway and no blocking rule broken", () => {
      expect(houseDoors(modules).flatMap((d) => d.blockedBy)).toEqual([]);
      expect(blocks(modules)).toEqual([]);
    });

    it("every office is furnished differently, and there is a desk", () => {
      const presets = offices(modules).map((m) => m.layoutPreset);
      expect(new Set(presets).size).toBe(presets.length);
      expect(offices(modules).some(hasDesk)).toBe(true);
    });

    it("every room is reached from the front door, never through the bathroom", () => {
      const doors = houseDoors(modules);
      const at = (m: { row: number; col: number }) => `${m.row},${m.col}`;
      const type = new Map(modules.map((m) => [at(m), m.moduleType]));
      const links = [
        ...doors.filter((d) => d.interior).map((d) => [at(d), at(d.next!)]),
        ...roomGroups(modules).flatMap((r) => r.slice(1).map((m) => [at(r[0]), at(m)])),
      ];
      const front = doors.find((d) => !d.interior && type.get(at(d)) !== "bathroom")!;
      const seen = new Set([at(front)]);
      for (let n = 0; n !== seen.size;) {
        n = seen.size;
        for (const [a, b] of links) for (const [x, y] of [[a, b], [b, a]]) if (seen.has(x) && type.get(x) !== "bathroom") seen.add(y);
      }
      expect(seen.size).toBe(modules.length);
    });

    it("the bathroom is entered from inside", () => {
      for (const b of modules.filter((m) => m.moduleType === "bathroom")) {
        const doors = houseDoors(modules).filter((d) => (d.row === b.row && d.col === b.col) || (d.next?.row === b.row && d.next.col === b.col));
        expect(doors.length).toBeGreaterThan(0);
        expect(doors.every((d) => d.interior)).toBe(true);
      }
    });
  });

  it("a garden office of 3 modules has one front door", () => {
    const modules = build(L.map(([r, c]) => [r, c, "garden-office"]));
    expect(modules.flatMap((m) => SIDES.filter((s) => m.wallConfigs[s] === "door"))).toHaveLength(1);
  });

  it("the meeting design has a table to meet at", () => {
    const p = BUILDING_PRESETS.find((x) => x.id === "office-meeting")!;
    const house = build(p.cells.map(([r, c, t]) => [r, c, t]));
    expect(offices(house).some((m) => m.layoutPreset.startsWith("meeting"))).toBe(true);
    expect(hasDiningTable(house)).toBe(false); // not counted as a place to eat
  });

  it("the new office rooms do not change the walls of a house", () => {
    expect(getWallPresets("office").some((p) => OFFICE_PRESETS.includes(p))).toBe(false);
  });
});

it("square house: the table stands between the kitchen and the sitting area (Costin, 26 Dec 2026)", () => {
  const day = build(BUILDING_PRESETS.find((p) => p.id === "house-square")!.cells.map(([r, c, t]) => [r, c, t])).filter((m) => m.row === 2).sort((a, b) => a.col - b.col);
  const has = (m: ModuleConfig, label: RegExp) => getModuleLayout(m).furniture.some((f) => label.test(f.label));
  expect(day.map((m) => m.moduleType)).toEqual(["kitchen", "living", "living"]);
  expect(day.map((m) => has(m, /dining table/i))).toEqual([false, true, false]);
  expect(has(day[2], /sofa/i)).toBe(true);
});
