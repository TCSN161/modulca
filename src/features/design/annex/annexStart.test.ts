import { describe, it, expect, beforeEach } from "vitest";
import { useDesignStore } from "../store";
import { useLandStore } from "@/features/land/store";
import { getPresetsForType } from "../layouts";
import { presetFitsWalls } from "../rules/adapt";
import { designAnnexDefaults } from "../components/technical/PermitRouteCard";
import { ANNEX_ENTRY_TEXT } from "./annexEntryText";
import { annexType } from "./annexTypes";
import {
  ANNEX_ENTRY_TYPES,
  allowedHeights,
  annexPresets,
  annexStartCells,
  isAnnexStartable,
  placedModuleCount,
  startAnnexProject,
} from "./annexStart";

describe("5.17 'Vreau o anexă' entry", () => {
  beforeEach(() => {
    localStorage.clear();
    useLandStore.setState(useLandStore.getInitialState(), true);
    useDesignStore.setState(useDesignStore.getInitialState(), true);
  });

  it("offers the 7 annex types with presets (5.19: + artist studio, garden lounge), then the coming-soon ones; no permit-only kinds", () => {
    const kinds = ANNEX_ENTRY_TYPES.map((a) => a.kind);
    expect(kinds.slice(0, 7)).toEqual(["gazebo", "summer-kitchen", "sauna", "shed-workshop", "garden-office", "artist-studio", "garden-lounge"]);
    expect(kinds).toEqual(expect.arrayContaining(["bathroom", "technical", "garage", "gym"]));
    expect(kinds).not.toContain("terrace-pergola");
    expect(kinds).not.toContain("other");
    const startable = ANNEX_ENTRY_TYPES.filter(isAnnexStartable).map((a) => a.kind);
    // 2 Jan 2027: the last four start from a ready model
    expect(startable).toEqual(kinds);
    for (const a of ANNEX_ENTRY_TYPES.filter((a) => isAnnexStartable(a) && !a.model)) {
      expect(getPresetsForType(a.roomType!).length).toBeGreaterThan(0);
    }
  });

  it("the low module is offered only where the type allows it", () => {
    expect(allowedHeights(annexType("gazebo")!)).toEqual(["low", "sunk", "medium", "standard"]);
    // 5.28: the sunk low module (~2,20 m clear) is offered for every type, the plain low one only where it fits.
    expect(allowedHeights(annexType("sauna")!)).toEqual(["sunk", "medium", "standard"]);
    expect(allowedHeights(annexType("garden-office")!)).toEqual(["sunk", "medium", "standard"]);
  });

  it("annexStartCells: one cell at 0,0 without land; first cell of a drawn grid otherwise", () => {
    expect(annexStartCells([], "sauna")).toEqual([{ row: 0, col: 0, moduleType: "sauna" }]);
    const grid = [
      { row: 1, col: 0, moduleType: "bedroom" },
      { row: 0, col: 2, moduleType: null },
      { row: 0, col: 1, moduleType: "kitchen" },
    ];
    expect(annexStartCells(grid, "workshop")).toEqual([
      { row: 1, col: 0, moduleType: null },
      { row: 0, col: 2, moduleType: null },
      { row: 0, col: 1, moduleType: "workshop" },
    ]);
  });

  it("startAnnexProject places one module with the preset + height, land and design agree", () => {
    startAnnexProject({ roomType: "summer-kitchen", height: "low", presetId: "galley" });
    const { modules } = useDesignStore.getState();
    expect(modules).toHaveLength(1);
    expect(modules[0]).toMatchObject({ row: 0, col: 0, moduleType: "summer-kitchen", layoutPreset: "galley", heightVariant: "low" });
    expect(useLandStore.getState().gridCells).toEqual([{ row: 0, col: 0, moduleType: "summer-kitchen" }]);
    // the PermitTracker route reads it as an annex, low height
    expect(designAnnexDefaults(modules)).toMatchObject({ kind: "annex", annexType: "summer-kitchen", annexHeightM: 2.5 });
    // the land → design sync keeps it
    const land = useLandStore.getState();
    useDesignStore.getState().syncWithLand(land.gridCells, land.gridRotation, land.northPivot);
    expect(useDesignStore.getState().modules[0].layoutPreset).toBe("galley");
  });

  it("replaces an existing design (count shown first) and keeps standard height unset", () => {
    useLandStore.getState().setGridCells([
      { row: 0, col: 0, moduleType: "bedroom" },
      { row: 0, col: 1, moduleType: "kitchen" },
    ]);
    useDesignStore.getState().setModulesFromGrid(useLandStore.getState().gridCells, 0);
    expect(placedModuleCount()).toBe(2);
    startAnnexProject({ roomType: "garden-office", height: "standard", presetId: "desk-sofa" });
    const { modules } = useDesignStore.getState();
    expect(modules).toHaveLength(1);
    expect(modules[0].heightVariant).toBeUndefined();
    expect(designAnnexDefaults(modules)).toMatchObject({ kind: "annex", annexType: "garden-office", annexHeightM: 3.3 });
    expect(placedModuleCount()).toBe(1);
  });

  it("every preset offered fits the walls of the automatically placed module", () => {
    for (const a of ANNEX_ENTRY_TYPES.filter((a) => isAnnexStartable(a) && !a.model)) {
      for (const p of annexPresets(a)) {
        useLandStore.setState(useLandStore.getInitialState(), true);
        startAnnexProject({ roomType: a.roomType!, height: "standard", presetId: p.id });
        const m = useDesignStore.getState().modules[0];
        expect(presetFitsWalls(p, m.wallConfigs), `${a.roomType}/${p.id}`).toBe(true);
      }
    }
  });

  it("every entry text has RO, EN and NL", () => {
    for (const t of Object.values(ANNEX_ENTRY_TEXT)) {
      expect(t.ro && t.en && t.nl).toBeTruthy();
    }
  });

  it("every annex preset has RO/EN/NL names", () => {
    for (const a of ANNEX_ENTRY_TYPES.filter((a) => isAnnexStartable(a) && !a.model)) {
      for (const p of annexPresets(a)) {
        expect(p.name?.ro && p.name.en && p.name.nl && p.about?.ro && p.about.nl).toBeTruthy();
      }
    }
  });
});
