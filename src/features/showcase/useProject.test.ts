/** Costin, 2 Jan 2027: a public model opens in 3D with the furniture of its page, and a bathroom is entered from the room. */
import { describe, expect, it } from "vitest";
import { cellsWithLayout } from "@/features/guest-project/startUse";
import { buildModules } from "@/features/design/landSync";
import { houseDoors, withHouseDoors } from "@/features/design/houseDoors";
import { getPreset } from "@/features/design/layouts";
import { getModuleLayout } from "@/features/design/layoutRotation";
import { checkLayout } from "@/features/design/rules/check";
import { houseRoomCheckInput } from "@/features/design/rules/houseRoom";
import { roomGroups } from "@/features/design/rooms";
import { USE_CASES } from "./uses";

const open = (u: (typeof USE_CASES)[number]) => withHouseDoors(buildModules(cellsWithLayout(u), { floor: "oak", wall: "alabaster" }));

describe("the project behind a public model", () => {
  it.each(USE_CASES.map((u) => [u.slug, u] as const))("%s: the same furniture, no door blocked", (_, use) => {
    const house = open(use);
    use.modules.forEach((m, i) => {
      expect(getPreset(m.type, m.preset)).toBeDefined();
      expect(getModuleLayout(house[i]).furniture.map((f) => f.label).sort()).toEqual(getPreset(m.type, m.preset)!.furniture.map((f) => f.label).sort());
    });
    expect(houseDoors(house).flatMap((d) => d.blockedBy)).toEqual([]);
  });

  it.each(USE_CASES.map((u) => [u.slug, u] as const))("%s: no blocking placement rule", (_, use) => {
    const house = open(use);
    const blocks = roomGroups(house).flatMap((r) => {
      const c = houseRoomCheckInput(house, r[0].row, r[0].col)!;
      return checkLayout(c.room, c.items).filter((v) => v.severity === "block").map((v) => `${v.ruleId} ${v.items}: ${v.detail}`);
    });
    expect(blocks).toEqual([]);
  });

  it("the bathroom opens to the room, not to the garden", () => {
    for (const use of USE_CASES.filter((u) => u.modules.some((m) => m.type === "bathroom"))) {
      const bath = open(use).find((m) => m.moduleType === "bathroom")!;
      expect(bath.wallConfigs, use.slug).toMatchObject({ west: "door", south: "solid" });
    }
  });
});
