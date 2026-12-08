import { describe, it, expect, beforeEach } from "vitest";
import { useDesignStore } from "./store";
import type { GridCell } from "@/features/land/types";

const cell = (row: number, col: number, moduleType: string | null): GridCell => ({ row, col, moduleType });
const initial = useDesignStore.getInitialState();
const design = () => useDesignStore.getState();
const at = (row: number, col: number) => design().modules.find((m) => m.row === row && m.col === col)!;
const sync = (cells: GridCell[], pivot: number | null = null) => design().syncWithLand(cells, 0, pivot);

beforeEach(() => {
  useDesignStore.setState(initial, true);
  localStorage.clear();
});

describe("land → design sync", () => {
  const start = [cell(0, 0, "bedroom"), cell(0, 1, "kitchen")];

  it("builds the design on the first sync", () => {
    sync(start);
    expect(design().modules.map((m) => m.moduleType)).toEqual(["bedroom", "kitchen"]);
    expect(design().landBaseline).toEqual({ "0,0": "bedroom", "0,1": "kitchen" });
  });

  it("changes nothing when the land did not change", () => {
    sync(start);
    const before = design().modules;
    sync(start);
    expect(design().modules).toBe(before);
  });

  it("keeps edits on unchanged cells, replaces changed types, adds and drops cells", () => {
    sync(start);
    design().updateModuleConfig(0, 0, { floorFinish: "walnut" });
    design().updateModuleConfig(0, 1, { floorFinish: "walnut" });
    design().setModuleFixtures(0, 0, ["lamp"]);
    design().setModuleFixtures(0, 1, ["sink"]);

    sync([cell(0, 0, "bedroom"), cell(0, 1, "bathroom"), cell(1, 0, "office")]);

    expect(at(0, 0).floorFinish).toBe("walnut");
    expect(at(0, 1).moduleType).toBe("bathroom");
    expect(at(0, 1).floorFinish).toBe("oak");
    expect(at(1, 0).moduleType).toBe("office");
    expect(design().moduleFixtures).toEqual({ "0,0": ["lamp"] });

    sync([cell(1, 0, "office")]);
    expect(design().modules.map((m) => m.moduleType)).toEqual(["office"]);
  });

  it("changes walls only on sides that gained or lost a neighbour", () => {
    sync([cell(0, 0, "bedroom")]);
    design().updateWallConfig(0, 0, "north", "solid");
    sync([cell(0, 0, "bedroom"), cell(0, 1, "kitchen")]);
    expect(at(0, 0).wallConfigs.north).toBe("solid"); // user edit stays
    // A2: bedroom ≠ kitchen → a partition, the bedroom opens toward the kitchen
    expect(at(0, 0).wallConfigs.east).toBe("door");
    expect(at(0, 1).wallConfigs.west).toBe("door");

    sync([cell(0, 0, "bedroom")]);
    expect(at(0, 0).wallConfigs.north).toBe("solid");
    expect(at(0, 0).wallConfigs.east).not.toBe("shared");
  });

  it("keeps a design-side swap while the land stays the same", () => {
    sync(start);
    design().swapModules({ row: 0, col: 0 }, { row: 0, col: 1 });
    sync(start);
    expect(at(0, 0).moduleType).toBe("kitchen");
    sync([...start, cell(1, 0, "office")]);
    expect(at(0, 0).moduleType).toBe("kitchen");
  });

  it("gives new rooms a label that is not taken", () => {
    sync([cell(0, 0, "bedroom"), cell(0, 1, "bedroom")]);
    sync([cell(0, 1, "bedroom"), cell(1, 1, "bedroom")]);
    expect(design().modules.map((m) => m.label)).toEqual(["BEDROOM02", "BEDROOM"]);
  });

  it("leaves the design alone when the land has no rooms", () => {
    sync(start);
    sync([cell(0, 0, null), cell(0, 1, null)]);
    sync([]);
    expect(design().modules).toHaveLength(2);
  });

  it("replaces a stale design saved without a baseline", () => {
    sync([cell(0, 0, "bedroom")]);
    useDesignStore.setState({ landBaseline: null });
    sync([cell(0, 0, "living"), cell(0, 1, "kitchen")]);
    expect(design().modules.map((m) => m.moduleType)).toEqual(["living", "kitchen"]);
  });
});

describe("designs saved before the orientation fix", () => {
  it("turn north-south once, keeping the user's walls and settings", () => {
    // old numbering: row 1 was the northern room
    sync([cell(0, 0, "bedroom"), cell(1, 0, "kitchen")]);
    design().updateModuleConfig(0, 0, { floorFinish: "walnut" });
    design().updateWallConfig(0, 0, "north", "door"); // user choice, towards the neighbour below
    design().setModuleFixtures(0, 0, ["lamp"]);
    design().saveToLocalStorage();
    useDesignStore.setState({ orientation: 1, landBaseline: null });

    // the land loader renumbered the same cells (pivot 1)
    const land = [cell(1, 0, "bedroom"), cell(0, 0, "kitchen")];
    sync(land, 1);

    expect(at(1, 0).moduleType).toBe("bedroom");
    expect(at(1, 0).floorFinish).toBe("walnut");
    expect(at(1, 0).wallConfigs.south).toBe("door");
    expect(at(0, 0).moduleType).toBe("kitchen");
    // A2: the kitchen's automatic side matches the bedroom's door (no open wall between rooms)
    expect(at(0, 0).wallConfigs.south).toBe("door");
    expect(design().moduleFixtures).toEqual({ "1,0": ["lamp"] });
    expect(design().orientation).toBe(2);
    expect(localStorage.getItem("modulca-design-backup:demo")).not.toBeNull();

    const after = design().modules;
    sync(land, 1);
    expect(design().modules).toBe(after);
  });

  it("are not turned when the land never came from the map", () => {
    sync([cell(0, 0, "bedroom"), cell(1, 0, "kitchen")]);
    useDesignStore.setState({ orientation: 1 });
    sync([cell(0, 0, "bedroom"), cell(1, 0, "kitchen")]);
    expect(at(0, 0).moduleType).toBe("bedroom");
    expect(design().orientation).toBe(2);
  });
});
