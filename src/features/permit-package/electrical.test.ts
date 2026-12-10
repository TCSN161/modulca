/** 5.30 — electrical layout (IE-01) and its consistency with the materials list. */
import { describe, it, expect } from "vitest";
import type { ModuleConfig } from "@/features/design/store";
import { electricalLayout, electricalQuantities, feederLength, packageFeederM } from "./electrical";
import { materialList } from "./materials";
import { SAMPLE_MODULES, SAMPLE_P2 } from "./sample";
import { documentsFor } from "./documents";

describe("electricalLayout", () => {
  const { points, exteriorDoors } = electricalLayout(SAMPLE_MODULES);
  const of = (k: string) => points.filter((p) => p.kind === k);
  it("one module: 3 sockets, 1 switch, 1 interior light, 1 IP44 light at the door, TE-A", () => {
    expect(of("socket")).toHaveLength(3);
    expect(of("switch")).toHaveLength(1);
    expect(of("light")).toHaveLength(1);
    expect(of("light-ext")).toHaveLength(1);
    expect(of("panel")).toHaveLength(1);
    expect(exteriorDoors).toBe(1);
  });
  it("switch sits inside, next to the south door on the lock side (5.29 door data: hinge left seen from outside)", () => {
    const sw = of("switch")[0];
    expect(sw.side).toBe("south");
    expect(sw.heightM).toBe(1.1);
    // desk-wide preset: door 0.70 m left of centre (seen from outside = west), hinge on the west → lock on the east.
    const doorCentre = 1.5 - 0.7;
    expect(sw.x).toBeGreaterThan(doorCentre + 0.45);
    expect(sw.x).toBeLessThan(doorCentre + 0.45 + 0.3);
    expect(sw.y).toBeGreaterThan(2.6);
  });
  it("sockets keep clear of the door and the window", () => {
    for (const s of of("socket")) {
      if (s.side === "south") expect(Math.abs(s.x - 0.8)).toBeGreaterThan(0.65);
      if (s.side === "east") expect(Math.abs(s.y - 1.5)).toBeGreaterThan(0.75);
    }
  });
  it("a door on the north side moves the switch there", () => {
    const north = [{ ...SAMPLE_MODULES[0], wallConfigs: { north: "door", south: "solid", east: "solid", west: "solid" }, doors: undefined } as unknown as ModuleConfig];
    expect(electricalLayout(north).points.find((p) => p.kind === "switch")!.side).toBe("north");
  });
});

describe("quantities ↔ materials list (one source)", () => {
  it("feeder from the house distance: distance + 10 m, rounded up to 5 m; default 20 m", () => {
    expect(feederLength(6)).toBe(20);
    expect(feederLength(12.3)).toBe(25);
    expect(feederLength(undefined)).toBe(20);
    expect(packageFeederM(SAMPLE_P2)).toBe(20);
  });
  it("materials list carries the same counts and both cable sections", () => {
    const q = electricalQuantities(SAMPLE_MODULES, 20);
    const list = materialList(SAMPLE_MODULES, SAMPLE_P2.project, { feederM: 20 });
    const qty = (name: RegExp) => list.find((l) => name.test(l.nameRo))?.quantity;
    expect(qty(/^Cablu 3×2,5/)).toBe(q.feederM + q.socketCableM);
    expect(qty(/^Cablu 3×1,5/)).toBe(q.lightCableM);
    expect(qty(/^Priză cu împământare/)).toBe(3);
    expect(qty(/^Întrerupător$/)).toBe(1);
    expect(qty(/^Corp de iluminat LED exterior/)).toBe(1);
    expect(qty(/RCBO/)).toBe(1);
    expect(qty(/^Tablou electric anexă TE-A/)).toBe(1);
  });
  it("site plan and electrical scheme are drawn pieces now (not 'în pregătire')", () => {
    const docs = documentsFor("P2", "pads");
    expect(docs.find((d) => d.id === "site-plan")?.status).toBe("ready");
    expect(docs.find((d) => d.id === "electrical")?.status).toBe("ready");
  });
});
