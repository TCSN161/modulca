/**
 * Saved projects with walls from before A2 (8 Dec 2026: every side toward a
 * neighbour was open). The browser copy, the cloud copy and the sales server
 * must read the same house, and walls set by hand stay.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ sb: null as unknown }));
vi.mock("@/shared/lib/supabase-server", () => ({ getSupabaseServer: () => h.sb }));
vi.mock("@/shared/lib/api-auth", () => ({ getAuthenticatedUser: async () => ({ id: "u1", email: "" }) }));
vi.mock("@/features/auth/projectService", () => ({ saveProject: vi.fn() }));

import { loadSaleContext } from "@/features/permit-package/sales/server";
import { useLandStore } from "@/features/land/store";
import { computeProjectCost, computeProjectCostFromData } from "./projectCost";
import { applyProjectSnapshot, getProjectSnapshot } from "./projectSnapshot";
import { joinModules } from "./rooms";
import { deriveWalls } from "./sharedWalls";
import { buildModules } from "./landSync";
import { computeWallThicknessDefaults, legacyWallConfigs } from "./moduleDefaults";
import { useDesignStore, type ModuleConfig } from "./store";

const CELLS = [
  { row: 0, col: 0, moduleType: "bathroom", layoutPreset: "standard" },
  { row: 0, col: 1, moduleType: "hallway", layoutPreset: "corridor" },
  { row: 0, col: 2, moduleType: "bedroom", layoutPreset: "rest" },
];
/** As saved before A2: bathroom, hallway and bedroom open to each other. */
const stale = (): ModuleConfig[] => {
  const occupied = new Set(CELLS.map((c) => `${c.row},${c.col}`));
  return CELLS.map((c) => {
    const wallConfigs = legacyWallConfigs(c.row, c.col, occupied, c.moduleType);
    return {
      ...c, label: c.moduleType.toUpperCase(), floorFinish: "oak", wallColor: "alabaster",
      furnitureOverrides: {}, wallConfigs, wallThicknessConfigs: computeWallThicknessDefaults(wallConfigs),
    } as ModuleConfig;
  });
};
const roles = (mods: ModuleConfig[], key = "0,0") => Object.values(deriveWalls(mods).get(key)!).map((w) => w.role);
const walls = (mods: ModuleConfig[]) => mods.map((m) => m.wallConfigs);

const designInitial = useDesignStore.getState();
const landInitial = useLandStore.getState();

/** The three ways a saved project is read. */
const fromCloud = (data: Record<string, unknown>) => {
  applyProjectSnapshot(data);
  return useDesignStore.getState().modules;
};
const fromBrowser = (data: Record<string, unknown>) => {
  useDesignStore.setState(designInitial, true);
  localStorage.setItem("modulca-design", JSON.stringify({ _v: 2, ...data }));
  useDesignStore.getState().loadFromLocalStorage();
  return useDesignStore.getState().modules;
};
const writes = vi.fn();
const fromServer = async (data: Record<string, unknown>) => {
  const query = (row: unknown) => {
    const q: Record<string, unknown> = { maybeSingle: async () => ({ data: row, error: null }) };
    for (const k of ["select", "eq", "is"]) q[k] = () => q;
    for (const k of ["update", "insert", "upsert", "delete"]) q[k] = (...a: unknown[]) => { writes(k, ...a); return q; };
    return q;
  };
  h.sb = { from: (t: string) => query(t === "projects" ? { id: "p1", name: "Casa", data, client_dossier: null } : null) };
  const res = await loadSaleContext({} as never, { projectId: "p1" });
  if (!res.ok) throw new Error(res.code);
  return res.ctx.modules;
};

beforeEach(() => {
  useDesignStore.setState(designInitial, true);
  useLandStore.setState(landInitial, true);
  localStorage.clear();
  writes.mockReset();
});

describe("a project saved before A2", () => {
  it("is really open as saved", () => {
    expect(roles(stale())).toContain("open");
  });

  it("opened from the cloud: bathroom and bedroom are closed", () => {
    const mods = fromCloud({ modules: stale() });
    expect(roles(mods, "0,0")).not.toContain("open");
    expect(roles(mods, "0,2")).not.toContain("open");
  });

  it("read by the sales server: the same house as in the browser, nothing written", async () => {
    const data = { modules: stale() };
    const server = await fromServer(data);
    expect(roles(server)).not.toContain("open");
    expect(server).toEqual(fromBrowser(data));
    expect(server).toEqual(fromCloud(data));
    expect(data.modules).toEqual(stale()); // the saved row itself is not touched
    expect(writes).not.toHaveBeenCalled();
  });

  it("dashboard cost = the cost inside the project", () => {
    const data = { modules: stale(), finishLevel: "standard" };
    expect(computeProjectCostFromData(data).totalEstimate)
      .toBe(computeProjectCost({ modules: fromCloud(data), finishLevel: "standard" }).totalEstimate);
  });

  it("rows without a place or a room type are left as saved, no crash", async () => {
    const data = { modules: [{}, { type: "living" }] };
    expect(await fromServer(data)).toEqual(data.modules);
    expect(() => computeProjectCostFromData(data)).not.toThrow();
  });

  it("walls set by hand stay, on every path", async () => {
    const mods = stale();
    mods[2] = { ...mods[2], wallConfigs: { ...mods[2].wallConfigs, north: "solid", east: "door" } };
    for (const read of [fromCloud, fromBrowser, fromServer]) {
      expect((await read({ modules: mods }))[2].wallConfigs, read.name).toEqual(mods[2].wallConfigs);
    }
  });
});

describe("a house opened by the user after A2 stays open", () => {
  const joined = (): ModuleConfig[] => {
    const built = buildModules(CELLS.map(({ row, col, moduleType }) => ({ row, col, moduleType })), { floor: "oak", wall: "white" });
    // bathroom with full walls, then "same room" with the hallway
    const solid = built.map((m, i) => (i ? m : { ...m, wallConfigs: { ...m.wallConfigs, north: "solid", south: "solid", west: "solid" } as ModuleConfig["wallConfigs"] }));
    return joinModules(solid, ["0,0", "0,1"]);
  };

  it("saved with the marker: kept on every path", async () => {
    // everything joined: nothing in the walls themselves tells it from an old project
    const all = joinModules(joined(), ["0,0", "0,1", "0,2"]);
    useDesignStore.setState({ modules: all });
    const data = JSON.parse(JSON.stringify(getProjectSnapshot())) as Record<string, unknown>;
    expect(walls(await fromServer(data))).toEqual(walls(all));
    expect(walls(fromBrowser(data))).toEqual(walls(all));
    expect(walls(fromCloud(data))).toEqual(walls(all));
  });

  it("saved locally and read back: kept", () => {
    const all = joinModules(joined(), ["0,0", "0,1", "0,2"]);
    useDesignStore.setState({ modules: all });
    useDesignStore.getState().saveToLocalStorage();
    useDesignStore.setState({ modules: [] });
    useDesignStore.getState().loadFromLocalStorage();
    expect(walls(useDesignStore.getState().modules)).toEqual(walls(all));
  });

  it("saved 8–26 Dec without the marker: a door set on both sides shows the walls are not the old ones", async () => {
    const mods = joined();
    for (const read of [fromCloud, fromBrowser, fromServer]) {
      expect(walls(await read({ modules: mods })), read.name).toEqual(walls(mods));
    }
  });
});
