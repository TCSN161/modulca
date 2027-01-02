/** Costin, 1 Jan 2027: business concepts that open as a project (plan, 3D, permit route). */
import { describe, expect, it } from "vitest";
import { BUILDING_PRESETS, presetAreas } from "@/shared/types";
import { BUSINESS_USES } from "@/features/showcase/business";
import { findStartModel } from "@/features/guest-project/startUse";
import { isAnnexProject } from "@/features/annex-calculator/annexDossier";
import { isBusinessProject } from "./businessProject";
import { designAnnexDefaults } from "./components/technical/PermitRouteCard";
import { houseDoors, withHouseDoors } from "./houseDoors";
import { buildModules } from "./landSync";
import { getModuleLayout } from "./layoutRotation";
import { checkPermitRoute } from "./permits/route";
import { roomGroups } from "./rooms";
import { checkLayout } from "./rules/check";
import { houseRoomCheckInput } from "./rules/houseRoom";

const MAT = { floor: "oak", wall: "alabaster" };
const withTemplate = BUSINESS_USES.filter((b) => b.template);

describe("business concepts that open as a project", () => {
  it("the concepts with a template", () => {
    expect(withTemplate.map((b) => b.slug)).toEqual(["christmas-chalet", "takeaway-coffee", "street-food", "local-products", "ticket-booth", "glamping-cabin", "sales-office", "garden-bathroom", "carport"]);
  });

  for (const use of withTemplate) it(`${use.slug}: the size of the page, its own furniture, no blocking rule`, () => {
    const start = findStartModel(use.slug)!;
    expect(start.cells).toHaveLength(use.modules ?? 1);
    const house = withHouseDoors(buildModules(start.cells, MAT));
    start.cells.forEach((c, i) => c.layoutPreset && expect(house[i].layoutPreset).toBe(c.layoutPreset));
    expect(houseDoors(house).flatMap((d) => d.blockedBy)).toEqual([]);
    const blocks = roomGroups(house).flatMap((r) => {
      const { room, items } = houseRoomCheckInput(house, r[0].row, r[0].col)!;
      return checkLayout(room, items).filter((v) => v.severity === "block").map((v) => `${v.ruleId} ${v.items.join(",")}`);
    });
    expect(blocks).toEqual([]);
    expect(!!use.open || use.slug === "carport" || houseDoors(house).some((d) => !d.interior)).toBe(true);
  });

  it("the café serves through the hatch on the south, the staff enter from behind", () => {
    const [m] = buildModules(findStartModel("takeaway-coffee")!.cells, MAT);
    expect(m.wallConfigs).toEqual({ north: "door", south: "window", east: "solid", west: "solid" });
    expect(getModuleLayout(m).furniture.some((f) => f.label === "Espresso Machine")).toBe(true);
  });

  it("commercial use needs a building permit and gets no annex file", () => {
    for (const slug of ["takeaway-coffee", "street-food", "local-products", "christmas-chalet", "ticket-booth", "sales-office"]) {
      const modules = buildModules(findStartModel(slug)!.cells, MAT);
      expect(isBusinessProject(modules)).toBe(true);
      expect(isAnnexProject(modules)).toBe(false);
      expect(checkPermitRoute(designAnnexDefaults(modules)).route).toBe("ac");
    }
  });

  it("the furniture of the sales office stays out of other offices", () => {
    const office = BUILDING_PRESETS.find((p) => p.id === "office-team")!;
    const modules = buildModules(office.cells.map(([row, col, moduleType]) => ({ row, col, moduleType })), MAT);
    expect(isBusinessProject(modules)).toBe(false);
  });

  it("every template is in an area, and glamping is in both", () => {
    expect(BUILDING_PRESETS.every((p) => presetAreas(p).length > 0)).toBe(true);
    expect(presetAreas(BUILDING_PRESETS.find((p) => p.id === "cabin-glamping")!)).toEqual(["home", "business"]);
    expect(presetAreas(BUILDING_PRESETS.find((p) => p.id === "house-family")!)).toEqual(["home"]);
  });

  it("an annex page still opens its own model, an unknown one nothing", () => {
    expect(findStartModel("sauna")?.height).toBe("medium");
    expect(findStartModel("festival-bar")).toBeUndefined();
    expect(findStartModel(null)).toBeUndefined();
  });
});
