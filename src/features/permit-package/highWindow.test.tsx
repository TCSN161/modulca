/**
 * 5.48 — the high window (60 × 40 cm, sill 1.70 m) was missing from every
 * sheet of the package: plan, elevations, section and material list. One set
 * of numbers for all of them, the same as the 3D view (highWindow3d.ts).
 */
// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ModuleConfig, WallSide } from "@/features/design/store";
import type { HeightVariant } from "@/features/design/annex/moduleHeight";
import { Axonometry } from "./drawings/axonometry";
import { openings, paper } from "./drawings/geometry";
import { FloorPlanSheet, moduleOpenings } from "./drawings/planFloor";
import { ElevationSheet, SectionSheet } from "./drawings/viewSheets";
import { electricalLayout } from "./electrical";
import { materialList } from "./materials";
import { buildProjectData } from "./projectData";
import { SAMPLE_MODULES } from "./sample";
import { HOUSE_MODULES } from "./samples/sampleInputs";

const SIDES: WallSide[] = ["north", "south", "east", "west"];
const bath = (side: WallSide, type: string, h: HeightVariant = "standard") => {
  const walls = { north: "solid", south: "solid", east: "solid", west: "solid", [side === "south" ? "north" : "south"]: "door", [side]: type };
  const modules = [{ ...SAMPLE_MODULES[0], moduleType: "bathroom", layoutPreset: "standard", label: "M1", heightVariant: h, wallConfigs: walls } as ModuleConfig];
  return { modules, project: buildProjectData(modules, { projectNo: "T", projectTitle: "t", date: "2026-12-26" }) };
};
const svg = (el: React.ReactNode) => renderToStaticMarkup(<svg>{el}</svg>);
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

describe("high window on the A-01 floor plan", () => {
  it.each(SIDES)("%s wall: own dashed symbol, label with width, height and sill", (side) => {
    const { modules, project } = bath(side, "window-high");
    expect(moduleOpenings(modules[0]).find((o) => o.side === side)).toMatchObject({ kind: "window", high: true, a: 1.2, w: 0.6 });
    const s = svg(<FloorPlanSheet modules={modules} project={project} denom={50} />);
    expect(count(s, /data-opening="window-high"/g)).toBe(1);
    expect(s).toContain("60 × 40, parapet 170");
    expect(s).toContain("Linie întreruptă = fereastră înaltă");
    expect(s).toContain(">95<"); // the outer chain: 25 | 95 | 60 | 95 | 25
  });

  it("the sample house shows its bathroom window; a house without one has no symbol and no note", () => {
    const project = buildProjectData(HOUSE_MODULES, { projectNo: "T", projectTitle: "t" });
    expect(count(svg(<FloorPlanSheet modules={HOUSE_MODULES} project={project} denom={50} />), /data-opening="window-high"/g)).toBe(1);
    const plain = bath("north", "window");
    expect(svg(<FloorPlanSheet {...plain} denom={50} />)).not.toMatch(/window-high|fereastră înaltă/);
  });
});

describe("the other sheets agree with the plan", () => {
  it.each([["standard", 1.7, 2.1], ["medium", 1.7, 2.1], ["sunk", 1.7, 2.1], ["low", 1.4, 1.8]] as const)("%s module: sill %s, head %s", (h, sill, head) => {
    const { modules, project } = bath("east", "window-high", h);
    expect(openings(modules, "east", project)).toEqual([expect.objectContaining({ kind: "window", high: true, x: 1.2, width: 0.6, sill, head })]);
    expect(svg(<FloorPlanSheet modules={modules} project={project} denom={50} />)).toContain(`60 × 40, parapet ${Math.round(sill * 100)}`);
  });

  it("elevation: one 60 × 40 pane on its façade only", () => {
    const { modules, project } = bath("east", "window-high");
    const p = (sides: [WallSide, WallSide]) => count(svg(<ElevationSheet modules={modules} project={project} denom={50} sides={sides} />), /data-opening="window-high"/g);
    expect(p(["east", "west"])).toBe(1);
    expect(p(["south", "north"])).toBe(0);
    const s = svg(<ElevationSheet modules={modules} project={project} denom={50} sides={["east", "west"]} />);
    // casing, then the opening itself
    const rects = [...s.split('data-opening="window-high"')[1].matchAll(/width="([\d.]+)" height="([\d.]+)"/g)];
    expect(Number(rects[1][1])).toBeCloseTo(paper(0.6, 50));
    expect(Number(rects[1][2])).toBeCloseTo(paper(0.4, 50));
  });

  it.each(["north", "south"] as const)("section through the middle: the %s wall is cut at the window", (side) => {
    const { modules, project } = bath(side, "window-high");
    // the door on the opposite wall is centred, so A-A passes through the window
    modules[0].doors = { [side === "south" ? "north" : "south"]: { position: "center" } };
    const s = svg(<SectionSheet modules={modules} project={project} denom={50} />);
    expect(count(s, /data-section-window/g)).toBe(1);
  });

  it("axonometry and material list have it too, apart from the 120 cm windows", () => {
    const { modules, project } = bath("east", "window-high");
    const axo = (m: ModuleConfig[]) => count(svg(<Axonometry modules={m} project={project} view="se" x={0} y={0} w={120} h={90} />), /<polygon/g);
    expect(axo(modules)).toBeGreaterThan(axo(bath("east", "solid").modules));
    const list = materialList(modules, project);
    expect(list.find((l) => /^Fereastră înaltă/.test(l.nameRo))).toMatchObject({ quantity: 1, unit: "buc", spec: "60 × 40 cm, parapet 170 cm, geam dublu" });
    expect(list.some((l) => /120 cm lățime/.test(l.spec))).toBe(false);
  });

  it("sockets may stay under it: the electrical points do not move", () => {
    expect(electricalLayout(bath("north", "window-high").modules).points).toEqual(electricalLayout(bath("north", "solid").modules).points);
  });
});
