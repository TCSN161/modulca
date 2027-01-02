/**
 * A1 (5.10): `needsSolidWall` on each preset must match what the checker says.
 * A side is needed when turning it into a window or an open (shared) side adds
 * a GEN-07 / GEN-13 violation on that side. Base room: all solid, south door.
 */
import { describe, it, expect } from "vitest";
import { ROOM_LAYOUTS } from "../layouts";
import { isInnerDoor } from "../halfBathLayouts";
import { checkLayout } from "./check";
import { DIRS, SIDE_INDEX, moduleRoom, presetItemToRuleItem, presetFitsWalls, type ModuleWalls } from "./adapt";
import type { Dir, RoomType } from "./types";

const BASE: ModuleWalls = { north: "solid", east: "solid", south: "door", west: "solid" };
const onSide = (type: RoomType, walls: ModuleWalls, items: ReturnType<typeof presetItemToRuleItem>[], dir: Dir) =>
  checkLayout(moduleRoom(type, walls), items)
    .filter((v) => (v.ruleId === "GEN-07" || v.ruleId === "GEN-13") && v.detail.endsWith(`on side ${SIDE_INDEX[dir]}`)
      || (v.ruleId === "GEN-13" && v.detail.includes(`on side ${SIDE_INDEX[dir]},`)));

export function derivedNeeds(type: RoomType, furniture: Parameters<typeof presetItemToRuleItem>[0][]): Dir[] {
  if (type === "terrace") return [];
  const items = furniture.filter((f) => !isInnerDoor(f.label) && !f.outside).map(presetItemToRuleItem);
  return DIRS.filter((dir) => (["window", "shared"] as const).some((k) => onSide(type, { ...BASE, [dir]: k }, items, dir).length > 0));
}

const cases = ROOM_LAYOUTS.flatMap((r) => r.presets.map((p) => ({ name: `${r.moduleType}/${p.id}`, type: r.moduleType as RoomType, preset: p })));

describe("needsSolidWall metadata", () => {
  it.each(cases)("$name", ({ type, preset }) => {
    expect([...(preset.needsSolidWall ?? [])].sort()).toEqual(derivedNeeds(type, preset.furniture).sort());
  });

  it("picker: solid or (south) door fits, window / shared / none hide", () => {
    const p = { ...cases[0].preset, needsSolidWall: ["north", "south"] as Dir[] };
    expect(presetFitsWalls(p, { north: "solid", south: "door" })).toBe(true);
    expect(presetFitsWalls(p, { north: "window", south: "door" })).toBe(false);
    expect(presetFitsWalls(p, { north: "solid", south: "shared" })).toBe(false);
    expect(presetFitsWalls({ ...p, needsSolidWall: ["east"] }, { east: "door" })).toBe(false);
    expect(presetFitsWalls(p, undefined)).toBe(true);
  });

  it("every room type keeps at least one preset that fits the standalone module walls", () => {
    for (const r of ROOM_LAYOUTS) {
      expect(r.presets.some((p) => presetFitsWalls(p, { north: "solid", east: "solid", south: "door", west: "solid" }))).toBe(true);
    }
  });
});
