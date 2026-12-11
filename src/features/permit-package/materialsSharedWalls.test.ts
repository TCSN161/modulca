/**
 * 5.34 — material list on the shared-wall model. The snapshot was taken on
 * the single-module code BEFORE the change: one module must not move.
 */
import { describe, expect, it } from "vitest";
import type { ModuleConfig } from "@/features/design/store";
import { materialList, wallRuns } from "./materials";
import { buildProjectData } from "./projectData";
import { SAMPLE_MODULES, SAMPLE_P2, SAMPLE_P2_SUNK, SAMPLE_SUNK_MODULES } from "./sample";

const opts = { projectNo: "MCA-T", projectTitle: "t", date: "2026-12-11" };
const single = (foundation?: "pads" | "screw-piles" | "concrete", electrical = true) =>
  materialList(SAMPLE_MODULES, buildProjectData(SAMPLE_MODULES, { ...opts, foundation, electrical }), { feederM: 20 });

describe("5.34 materials — single module unchanged", () => {
  it("pads", () => expect(single("pads")).toMatchSnapshot());
  it("screw piles, no electrical", () => expect(single("screw-piles", false)).toMatchSnapshot());
  it("concrete raft", () => expect(single("concrete")).toMatchSnapshot());
  it("sample P2 and sunk", () => {
    expect(materialList(SAMPLE_MODULES, SAMPLE_P2.project)).toMatchSnapshot();
    expect(materialList(SAMPLE_SUNK_MODULES, SAMPLE_P2_SUNK.project)).toMatchSnapshot();
  });
});


const mod = (row: number, col: number, walls: Partial<Record<"north" | "south" | "east" | "west", string>> = {}) =>
  ({ ...SAMPLE_MODULES[0], row, col, wallConfigs: { north: "solid", south: "solid", east: "solid", west: "solid", ...walls } }) as ModuleConfig;
const qty = (list: ReturnType<typeof materialList>, re: RegExp) => list.find((l) => re.test(l.nameRo))?.quantity;

describe("5.34 materials — shared walls counted once", () => {
  it("wall runs on the 2.75 m pitch", () => {
    expect(wallRuns([mod(0, 0)])).toMatchObject({ sides: 4, outerLengthM: 12, innerLengthM: 10, shared: 0 });
    // two in a row: 6 exterior sides, outline 2 × (5.75 + 3.00) = 17.50 m, one shared wall
    expect(wallRuns([mod(0, 0), mod(0, 1)])).toMatchObject({ sides: 6, outerLengthM: 17.5, innerLengthM: 15, shared: 1, sharedDoors: 0 });
    // L of three: outline 23.00 m, two shared walls
    expect(wallRuns([mod(0, 0), mod(0, 1), mod(1, 0)])).toMatchObject({ outerLengthM: 23, shared: 2 });
    // 2 × 2: outline 4 × 5.75 = 23.00 m, four shared walls
    expect(wallRuns([mod(0, 0), mod(0, 1), mod(1, 0), mod(1, 1)])).toMatchObject({ sides: 8, outerLengthM: 23, shared: 4 });
    // open joint (same room): no shared wall, inner face + 2 × 0.25 m
    expect(wallRuns([mod(0, 0, { east: "none" }), mod(0, 1, { west: "none" })])).toMatchObject({ shared: 0, innerLengthM: 15.5 });
    // a door on the shared wall, written on both modules, is one door
    expect(wallRuns([mod(0, 0, { east: "door" }), mod(0, 1, { west: "door" })])).toMatchObject({ shared: 1, sharedDoors: 1 });
  });

  it("two modules: footprint areas, one partition, one interior door", () => {
    const two = [mod(0, 0, { south: "door", east: "door" }), mod(0, 1, { west: "door", south: "window" })];
    const project = buildProjectData(two, opts);
    const list = materialList(two, project);
    expect(qty(list, /^Plăci OSB\/3 22 mm/)).toBe(17.3); // 17.25 m² built, not 2 × 9
    expect(qty(list, /^Pardoseală vinilică/)).toBe(12.5);
    expect(list.filter((l) => /pereți comuni/.test(l.nameRo))).toHaveLength(2);
    expect(qty(list, /^Ușă interioară/)).toBe(1);
    const one = materialList([mod(0, 0)], buildProjectData([mod(0, 0)], opts));
    expect(one.some((l) => /pereți comuni|Ușă interioară/.test(l.nameRo))).toBe(false);
  });
});
