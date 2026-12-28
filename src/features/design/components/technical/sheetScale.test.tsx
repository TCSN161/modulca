import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ModuleConfig } from "../../store";
import TechnicalDrawing from "./TechnicalDrawing";
import { drawingPxPerMm, moduleCount, scaleBarStepMm } from "./sheetScale";

const mod = (row: number, col: number) => ({
  row, col, moduleType: "living", label: "Living", layoutPreset: "living-standard", floorFinish: "oak", wallColor: "white",
  wallConfigs: { north: "solid", south: "door", east: "solid", west: "window" },
}) as unknown as ModuleConfig;

function sheet(modules: ModuleConfig[], type: string, lang: "ro" | "en" = "ro") {
  const div = document.createElement("div");
  div.innerHTML = renderToStaticMarkup(<TechnicalDrawing module={modules[0]} allModules={modules} drawingType={type} lang={lang} />);
  return div.querySelector("svg")!;
}
const texts = (svg: Element) => [...svg.querySelectorAll("text")].map((t) => t.textContent ?? "");

/** px per mm told by the bar: distance between its first two numbers. */
function barPxPerMm(svg: Element): number {
  const ticks = [...svg.querySelectorAll("text")].filter((t) => t.getAttribute("y") === "869" && /^\d+$/.test(t.textContent ?? ""));
  const [a, b] = ticks.map((t) => ({ x: Number(t.getAttribute("x")), mm: Number(t.textContent) }));
  return (b.x - a.x) / (b.mm - a.mm);
}

describe("scale bar", () => {
  it.each([[1, 1], [2, 2], [3, 1]])("house plan of %i × %i: the bar measures the walls", (cols, rows) => {
    const modules = Array.from({ length: cols * rows }, (_, i) => mod(Math.floor(i / cols), i % cols));
    const svg = sheet(modules, "combined-plan");
    const width = cols * 2750 + 250;
    const dim = [...svg.querySelectorAll("text")].find((t) => t.textContent === String(width) && !t.getAttribute("transform"))!;
    const line = [...svg.querySelectorAll("line")].find((l) => Number(l.getAttribute("y1")) === Number(dim.getAttribute("y")) + 5 && l.getAttribute("y1") === l.getAttribute("y2"))!;
    const drawn = (Number(line.getAttribute("x2")) - Number(line.getAttribute("x1"))) / width;
    expect(barPxPerMm(svg)).toBeCloseTo(drawn, 4);
  });

  it.each(["floor-plan", "section-aa", "front-elevation", "mep-plan", "foundation-detail", "wall-detail"])("%s: the bar follows the drawing and fits", (type) => {
    expect(barPxPerMm(sheet([mod(0, 0)], type))).toBeCloseTo(drawingPxPerMm(type, [mod(0, 0)]), 4);
    expect(4 * scaleBarStepMm(drawingPxPerMm(type)) * drawingPxPerMm(type)).toBeLessThanOrEqual(260);
  });
});

it("the house plan is in Romanian and claims no round scale", () => {
  const t = texts(sheet([mod(0, 0), mod(0, 1)], "combined-plan")).join(" | ");
  expect(t).toContain("Scară grafică");
  expect(t).toContain("LEGENDĂ");
  expect(t).toContain("2 module");
  expect(t).toContain("Toate modulele (2)");
  expect(t).not.toMatch(/1:50|LEGEND(?!Ă)|All Modules|Scale|Sheet|Date:/);
  expect(moduleCount(21, "ro")).toBe("21 de module");
});
