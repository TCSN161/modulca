/**
 * 5.29: the P2 drawings and memoriu read the module's door data (door.ts),
 * the same the app plan and 3D read — no own corner logic any more.
 */
import { describe, expect, it } from "vitest";
import type { ModuleConfig } from "@/features/design/store";
import { doorOffset, openings, sectionCut } from "./drawings/geometry";
import { moduleOpenings } from "./drawings/planFloor";
import { buildProjectData, entranceDoorsRo } from "./projectData";
import { memoriuP2 } from "./memoriu";
import { SAMPLE_MODULES, SAMPLE_P2 } from "./sample";

const base = SAMPLE_MODULES[0];
const withDoor = (doors: ModuleConfig["doors"]): ModuleConfig => ({ ...base, doors });

describe("P2 drawings use the door data", () => {
  it("desk-wide sample: door at the left (west) corner, hinged at the corner, opening inwards", () => {
    expect(doorOffset(base, "south")).toBeCloseTo(-0.7);
    const [o] = moduleOpenings(base).filter((x) => x.kind === "door");
    expect(o).toMatchObject({ side: "south", a: 0.35, hingeAtStart: true, inward: true });
    expect(openings([base], "south", { heightVariant: "low" }).find((x) => x.kind === "door")).toMatchObject({ x: 0.35, hinge: "left" });
    expect(sectionCut([base]).x).toBeCloseTo(0.8);
  });

  it("follows the user's choice: right, outwards, hinge right", () => {
    const m = withDoor({ south: { position: "right", swing: "out", hinge: "right" } });
    const [o] = moduleOpenings(m).filter((x) => x.kind === "door");
    expect(o).toMatchObject({ a: 1.75, hingeAtStart: false, inward: false });
    expect(openings([m], "south", { heightVariant: "low" }).find((x) => x.kind === "door")).toMatchObject({ x: 1.75, hinge: "right" });
  });

  it("a rotated layout moves the preset door to the turned wall (no south corner any more)", () => {
    const m: ModuleConfig = { ...base, layoutRotation: 90 };
    expect(doorOffset(m, "south")).toBe(0);
  });
});

describe("P2 memoriu names the door", () => {
  it("entrance door line from the data", () => {
    expect(entranceDoorsRo([base])).toEqual([
      "pe latura de sud, spre colțul din stânga (văzut din exterior), se deschide spre interior",
    ]);
    expect(entranceDoorsRo([withDoor({ south: { position: "center", swing: "out" } })])[0]).toContain("la mijloc, se deschide spre exterior");
  });

  it("§5 of the sample memoriu carries it", () => {
    const text = memoriuP2(SAMPLE_P2).flatMap((s) => s.paragraphs).join("\n");
    expect(text).toContain("Ușa de intrare, de 90 cm, este pe latura de sud, spre colțul din stânga");
    expect(buildProjectData([base], { projectNo: "x", projectTitle: "y" }).entranceDoorsRo).toHaveLength(1);
  });
});
