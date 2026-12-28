/**
 * 5.48 — the sample house (P3-Casă, P5) had every inner side "shared", which
 * since A2 means "same room, open": A-01 showed six rooms without partitions.
 */
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { houseDoors } from "@/features/design/houseDoors";
import { cellKey, SIDES } from "@/features/design/houseWalls";
import { houseRoomCheckInput } from "@/features/design/rules/houseRoom";
import { checkLayout } from "@/features/design/rules/check";
import { deriveWalls, footprint } from "@/features/design/sharedWalls";
import { HOUSE_MODULES } from "./sampleInputs";

const walls = deriveWalls(HOUSE_MODULES);
const typeAt = (row: number, col: number) => HOUSE_MODULES.find((m) => m.row === row && m.col === col)!.moduleType;

describe("sample house", () => {
  it("every bathroom and bedroom is closed on all sides", () => {
    const closed = HOUSE_MODULES.filter((m) => ["bathroom", "bedroom"].includes(m.moduleType));
    expect(closed.map((m) => m.moduleType).sort()).toEqual(["bathroom", "bedroom", "bedroom"]);
    for (const m of closed) for (const s of SIDES) {
      const w = walls.get(cellKey(m.row, m.col))![s];
      expect(w.role, `${m.label} ${m.moduleType} ${s}`).not.toBe("open");
      expect(["none", "shared"], `${m.label} ${m.moduleType} ${s}`).not.toContain(w.type);
    }
  });

  it("one front door, in the hallway to the south; the bathroom opens to the hallway, no bedroom is a passage", () => {
    const doors = houseDoors(HOUSE_MODULES);
    expect(doors.filter((d) => !d.interior).map((d) => [typeAt(d.row, d.col), d.side])).toEqual([["hallway", "south"]]);
    const pairs = doors.filter((d) => d.interior).map((d) => [typeAt(d.row, d.col), typeAt(d.next!.row, d.next!.col)].sort().join("-")).sort();
    expect(pairs).toEqual(["bathroom-hallway", "bedroom-hallway", "bedroom-living", "hallway-living"]);
    expect(HOUSE_MODULES.filter((m) => Object.values(m.wallConfigs).includes("window-high")).map((m) => m.moduleType)).toEqual(["bathroom"]);
  });

  it("no furniture in a door, and no finding of the layout rules in any room", () => {
    expect(houseDoors(HOUSE_MODULES).flatMap((d) => d.blockedBy)).toEqual([]);
    for (const m of HOUSE_MODULES) {
      const { room, items } = houseRoomCheckInput(HOUSE_MODULES, m.row, m.col)!;
      expect(checkLayout(room, items).filter((v) => v.severity !== "recommend"), m.label).toEqual([]);
    }
  });

  it("areas: only kitchen + living are joined (6 × 6.25 m² + one 0.25 × 2.50 m strip)", () => {
    expect(footprint(HOUSE_MODULES)).toMatchObject({ builtArea: 48.88, usableArea: 38.13, exteriorSides: 10, sharedWalls: 6, openJoints: 1 });
  });
});
