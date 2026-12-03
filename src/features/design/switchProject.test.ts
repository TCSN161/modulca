import { describe, it, expect, beforeEach } from "vitest";
import { useDesignStore } from "./store";
import { useLandStore } from "@/features/land/store";
import { switchProjectScope, startDraftProject, copyStoresToProject, hasDraftProject } from "./switchProject";
import { setProjectScope, getProjectScope } from "@/shared/lib/projectScope";

const cells = (type: string) => [{ row: 0, col: 0, moduleType: type }];
const types = () => useDesignStore.getState().modules.map((m) => m.moduleType);

function design(type: string) {
  useLandStore.getState().setGridCells(cells(type));
  useDesignStore.getState().setModulesFromGrid(cells(type), 0);
}

beforeEach(() => {
  setProjectScope("reset");
  useDesignStore.setState(useDesignStore.getInitialState(), true);
  useLandStore.setState(useLandStore.getInitialState(), true);
  localStorage.clear();
});

describe("per-project local data", () => {
  it("never shows one project's design in another", () => {
    switchProjectScope("a");
    design("bedroom");
    switchProjectScope("b");
    expect(types()).toEqual([]);
    expect(useLandStore.getState().gridCells).toEqual([]);
    design("kitchen");
    switchProjectScope("a");
    expect(types()).toEqual(["bedroom"]);
    expect(useLandStore.getState().gridCells).toEqual(cells("bedroom"));
  });

  it("gives the old global data to the project that owned it, without deleting it", () => {
    design("office");
    const legacyDesign = localStorage.getItem("modulca-design:reset")!;
    localStorage.clear();
    localStorage.setItem("modulca-design", legacyDesign);
    localStorage.setItem("modulca-active-project", JSON.stringify({ id: "owner" }));

    switchProjectScope("other");
    expect(types()).toEqual([]);
    switchProjectScope("owner");
    expect(types()).toEqual(["office"]);
    expect(localStorage.getItem("modulca-design")).toBe(legacyDesign);
  });

  it("moves a draft to the new project without touching the open one", () => {
    switchProjectScope("a");
    design("bedroom");
    startDraftProject();
    design("living");
    expect(hasDraftProject()).toBe(true);
    copyStoresToProject("new-id");
    expect(hasDraftProject()).toBe(false);
    expect(getProjectScope()).toBe("new-id");
    switchProjectScope("new-id");
    expect(types()).toEqual(["living"]);
    switchProjectScope("a");
    expect(types()).toEqual(["bedroom"]);
  });
});
