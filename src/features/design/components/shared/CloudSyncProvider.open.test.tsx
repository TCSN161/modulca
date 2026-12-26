/** Opening a cloud project only reads it: no save until the user changes something. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";

const { mockLoad, mockSave } = vi.hoisted(() => ({ mockLoad: vi.fn(), mockSave: vi.fn() }));
vi.mock("@/features/auth/projectService", () => ({
  loadProject: (...a: unknown[]) => mockLoad(...a),
  saveProject: (...a: unknown[]) => mockSave(...a),
  listProjects: async () => [],
}));
vi.mock("@/shared/hooks/useProjectId", () => ({ useProjectId: () => "p1" }));

import CloudSyncProvider from "./CloudSyncProvider";
import { useAuthStore } from "@/features/auth/store";
import { useDesignStore, type ModuleConfig } from "../../store";
import { legacyWallConfigs } from "../../moduleDefaults";
import { setProjectScope } from "@/shared/lib/projectScope";

const occupied = new Set(["0,0", "0,1"]);
const STALE = ([["bathroom", "standard"], ["hallway", "corridor"]] as const).map(([moduleType, layoutPreset], col) => ({
  row: 0, col, moduleType, layoutPreset, label: moduleType.toUpperCase(), floorFinish: "oak", wallColor: "alabaster",
  furnitureOverrides: {}, wallConfigs: legacyWallConfigs(0, col, occupied, moduleType),
})) as ModuleConfig[];

const settle = () => act(async () => { for (let i = 0; i < 4; i++) await Promise.resolve(); });
const wait = () => act(async () => { vi.advanceTimersByTime(6000); await Promise.resolve(); await Promise.resolve(); });

describe("CloudSyncProvider: opening is not a change", () => {
  beforeEach(() => {
    localStorage.clear();
    setProjectScope("p1");
    localStorage.setItem("modulca-cloud-migrated", "1");
    mockSave.mockReset().mockResolvedValue({ ok: true, value: { id: "p1", name: "P" } });
    mockLoad.mockReset().mockResolvedValue({ ok: true, value: { id: "p1", data: { modules: STALE, finishLevel: "standard" } } });
    useAuthStore.setState({ isAuthenticated: true, userId: "u1", sessionChecked: true });
    useDesignStore.setState({ modules: [] });
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it("repairs the old walls on screen without writing to the cloud", async () => {
    render(<CloudSyncProvider>x</CloudSyncProvider>);
    await settle();
    expect(useDesignStore.getState().modules[0].wallConfigs.east).toBe("door");
    await wait();
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("the first real change saves the project, repaired walls included", async () => {
    render(<CloudSyncProvider>x</CloudSyncProvider>);
    await settle();
    await wait();
    act(() => useDesignStore.getState().setInteriorWall(0, 0, "east", "solid"));
    await wait();
    expect(mockSave).toHaveBeenCalledTimes(1);
    const { data } = mockSave.mock.calls[0][1] as { data: { modules: ModuleConfig[]; wallsVersion?: number } };
    expect(data.modules[1].wallConfigs.west).toBe("solid");
    expect(data.wallsVersion).toBe(2);
  });
});
