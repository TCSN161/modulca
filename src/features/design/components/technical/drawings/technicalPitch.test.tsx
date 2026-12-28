import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ModuleConfig } from "../../../store";
import CombinedFloorPlanDrawing from "./CombinedFloorPlanDrawing";
import FoundationDetailDrawing from "./FoundationDrawing";
import { gridAxesMm, gridLineMm, gridSpanMm } from "./pitchGrid";

/**
 * 5.36: Technical-tab sheets on the 2.75 m pitch with shared walls drawn once.
 * (A single module was checked byte-identical against master when this landed.)
 */
const base = { moduleType: "bedroom", label: "M", floorFinish: "oak", wallColor: "white", layoutPreset: "" } as unknown as ModuleConfig;
const one = [{ ...base, row: 0, col: 0, label: "M1", wallConfigs: { north: "solid", south: "door", east: "window", west: "solid" } }] as ModuleConfig[];
const two = [
  { ...base, row: 0, col: 0, label: "M1", wallConfigs: { north: "solid", south: "door", east: "door", west: "solid" } },
  { ...base, row: 0, col: 1, label: "M2", moduleType: "living", wallConfigs: { north: "window", south: "solid", east: "solid", west: "door" } },
] as ModuleConfig[];

const texts = (html: string) => [...html.matchAll(/>([^<>]+)</g)].map((m) => m[1].trim()).filter((t) => /\d/.test(t));
const doors = (html: string) => (html.match(/data-opening="door"/g) ?? []).length;
const svg = (el: React.ReactElement) => renderToStaticMarkup(<svg>{el}</svg>);

describe("pitchGrid", () => {
  it("one cell is 0 … 3000; two cells 5750 with the shared axis at 2875", () => {
    expect(gridSpanMm(1)).toBe(3000);
    expect(gridAxesMm(1)).toEqual([0, 3000]);
    expect(gridSpanMm(2)).toBe(5750);
    expect(gridAxesMm(2)).toEqual([0, 2875, 5750]);
    expect(gridAxesMm(3)).toEqual([0, 2875, 5625, 8500]);
    expect([0, 0.5, 1].map((g) => gridLineMm(g, 1))).toEqual([0, 1500, 3000]);
    expect([0, 0.5, 1, 1.5, 2].map((g) => gridLineMm(g, 2))).toEqual([0, 1500, 2875, 4250, 5750]);
  });
});

describe("Combined floor plan (Technical tab)", () => {
  it("one module: 3000 wide, 9.00 m², 9 m² total", () => {
    const t = texts(svg(<CombinedFloorPlanDrawing modules={one} />));
    expect(t).toContain("3000");
    expect(t).toContain("9.00 m²");
    expect(t).toContain("9 m² total");
  });

  it("two modules: 5750 = 150 | 2725 | 2725 | 150 (axes of the posts), 17.25 m², the interior door drawn once", () => {
    const html = svg(<CombinedFloorPlanDrawing modules={two} />);
    const t = texts(html);
    expect(t).toContain("5750");
    expect(t.filter((x) => x === "2725")).toHaveLength(2);
    expect(t.filter((x) => x === "150")).toHaveLength(4); // both ways
    expect(t).not.toContain("6000");
    expect(t).toContain("17.25 m² total");
    // exterior door (south of M1) + ONE door in the shared wall (was two)
    expect(doors(html)).toBe(2);
  });
});

describe("Foundation plan (Technical tab)", () => {
  it("two modules: piles on the shared axis, chain 2 875 | 2 875, overall 5750", () => {
    const t = texts(svg(<FoundationDetailDrawing modules={two} />));
    expect(t.filter((x) => x === "2 875")).toHaveLength(2);
    expect(t).toContain("5750");
    expect(t).not.toContain("6000");
  });
});
