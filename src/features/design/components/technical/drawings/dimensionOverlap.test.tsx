import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ModuleConfig, WallConfigs } from "../../../store";
import TechnicalDrawing from "../TechnicalDrawing";

/**
 * Dimension texts on the floor plans must stay readable: none may overlap
 * another text, a wall, a grid circle or a section marker, or leave the sheet.
 * The exported PDF / SVG and the print are copies of this same <svg>.
 *
 * jsdom has no text layout, so boxes come from the font: the sheet is set in
 * Courier New, where every character is 0.6 em wide and a digit about 0.65 em high.
 */
type Box = { x0: number; y0: number; x1: number; y1: number; what: string };

const num = (el: Element, a: string) => Number(el.getAttribute(a) ?? 0);

function textBox(t: Element): Box {
  const fs = num(t, "font-size");
  const s = t.textContent ?? "";
  const w = s.length * (fs * 0.6 + num(t, "letter-spacing"));
  const x = num(t, "x"), y = num(t, "y");
  const left = t.getAttribute("text-anchor") === "middle" ? x - w / 2 : x;
  const rot = /rotate\(-90, ([\d.-]+), ([\d.-]+)\)/.exec(t.getAttribute("transform") ?? "");
  if (!rot) return { x0: left, y0: y - fs * 0.65, x1: left + w, y1: y, what: s };
  // turned a quarter to the left around (cx, cy): (x, y) → (cx + y - cy, cy - x + cx)
  const cx = Number(rot[1]), cy = Number(rot[2]);
  return { x0: cx + y - fs * 0.65 - cy, y0: cy + cx - left - w, x1: cx + y - cy, y1: cy + cx - left, what: s };
}

function shapeBox(el: Element): Box {
  const what = `<${el.tagName} ${el.getAttribute("fill")}>`;
  if (el.tagName === "circle") {
    const cx = num(el, "cx"), cy = num(el, "cy"), r = num(el, "r");
    return { x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r, what };
  }
  if (el.tagName === "polygon") {
    const p = (el.getAttribute("points") ?? "").trim().split(/\s+/).map((c) => c.split(",").map(Number));
    const xs = p.map((c) => c[0]), ys = p.map((c) => c[1]);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), what };
  }
  const x = num(el, "x"), y = num(el, "y");
  return { x0: x, y0: y, x1: x + num(el, "width"), y1: y + num(el, "height"), what };
}

const hit = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** A size in mm: "3000", "3 000", "250". Not "1", "9.00 m²". */
const isDim = (s: string) => /^\d[\d ]{2,}$/.test(s);

function dimensions(svg: Element) {
  const texts = [...svg.querySelectorAll("text")].filter((t) => num(t, "y") < 800); // title block and scale bar below
  const dims = texts.filter((t) => isDim(t.textContent ?? ""));
  const obstacles = [
    ...texts.map((t) => ({ el: t as Element, box: textBox(t) })),
    ...[...svg.querySelectorAll("circle, polygon, rect[fill='#000']")].map((el) => ({ el, box: shapeBox(el) })),
  ];
  const problems: string[] = [];
  for (const d of dims) {
    const b = textBox(d);
    for (const o of obstacles) if (o.el !== d && hit(b, o.box)) problems.push(`${b.what} × ${o.box.what}`);
    if (b.x0 < 15 || b.x1 > 785 || b.y0 < 15) problems.push(`${b.what} outside the sheet frame`);
  }
  return { texts: dims.map((d) => d.textContent), problems };
}

function sheet(modules: ModuleConfig[], drawingType: string, index = 0) {
  const div = document.createElement("div");
  div.innerHTML = renderToStaticMarkup(<TechnicalDrawing module={modules[index]} allModules={modules} drawingType={drawingType} />);
  return div.querySelector("svg")!;
}

/** cols × rows house: windows on the outside, one door, open or shared joints inside. */
function house(cols: number, rows: number, wall: "window" | "solid" | "window-high" = "window"): ModuleConfig[] {
  return Array.from({ length: cols * rows }, (_, i) => {
    const row = Math.floor(i / cols), col = i % cols;
    const wallConfigs: WallConfigs = {
      north: row === 0 ? wall : "none", south: row === rows - 1 ? (col === 0 ? "door" : wall) : "none",
      west: col === 0 ? wall : "none", east: col === cols - 1 ? wall : "none",
    };
    return {
      row, col, wallConfigs, moduleType: i % 2 ? "bedroom" : "living", label: `M${i + 1}`,
      layoutPreset: "", floorFinish: "oak", wallColor: "alabaster",
    } as unknown as ModuleConfig;
  });
}

const HOUSES: [string, ModuleConfig[]][] = [
  ["3x3", house(1, 1)], ["3x3 solid", house(1, 1, "solid")], ["3x3 high windows", house(1, 1, "window-high")],
  ["6x3", house(2, 1)], ["3x6", house(1, 2)], ["6x6", house(2, 2)],
  ["9x3", house(3, 1)], ["9x9", house(3, 3)], ["12x9", house(4, 3)], ["15x3", house(5, 1)], ["6x15", house(2, 5)],
];

describe("dimension texts do not overlap", () => {
  it.each(HOUSES)("combined plan %s", (_n, modules) => {
    const { texts, problems } = dimensions(sheet(modules, "combined-plan"));
    expect(texts.length).toBeGreaterThanOrEqual(2);
    expect(problems).toEqual([]);
  });

  it.each(HOUSES)("module plan %s", (_n, modules) => {
    modules.forEach((_, i) => {
      const { texts, problems } = dimensions(sheet(modules, "floor-plan", i));
      expect(texts).toEqual(expect.arrayContaining(["3 000", "2500", "250"]));
      expect(problems).toEqual([]);
    });
  });

  it("the check itself sees an overlap", () => {
    const svg = sheet(house(1, 1), "combined-plan");
    const dim = [...svg.querySelectorAll("text")].find((t) => t.textContent === "3000")!;
    dim.parentElement!.appendChild(dim.cloneNode(true));
    expect(dimensions(svg).problems).not.toEqual([]);
  });
});
