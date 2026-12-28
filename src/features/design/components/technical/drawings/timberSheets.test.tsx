import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ModuleConfig } from "../../../store";
import { MODULE_HEIGHTS, type HeightVariant } from "../../../annex/moduleHeight";
import TechnicalDrawing from "../TechnicalDrawing";
import type { Lang } from "./wallTexts";

/** Section, elevation, installations and foundation show the timber module, in the user's language (28 Dec 2026). */
const mod = (row: number, col: number, more: Partial<ModuleConfig> = {}) => ({
  row, col, moduleType: "bathroom", label: "Bathroom", layoutPreset: "", floorFinish: "oak", wallColor: "white",
  wallConfigs: { north: "solid", south: "door", east: "solid", west: "window" }, ...more,
}) as unknown as ModuleConfig;

const TYPES = ["section-aa", "front-elevation", "mep-plan", "foundation-detail"];
const LANGS: Lang[] = ["ro", "en", "nl"];

function sheet(modules: ModuleConfig[], type: string, lang: Lang, index = 0) {
  const div = document.createElement("div");
  div.innerHTML = renderToStaticMarkup(<TechnicalDrawing module={modules[index]} allModules={modules} drawingType={type} lang={lang} />);
  return div;
}
const words = (el: Element) => [...el.querySelectorAll("text")].map((t) => t.textContent ?? "");

describe("timber sheets", () => {
  it.each(TYPES)("%s: no concrete, CLT, invented loads or 240 V", (type) => {
    for (const lang of LANGS) for (const heightVariant of [undefined, "sunk"] as const) {
      const t = words(sheet([mod(0, 0, { heightVariant })], type, lang)).join(" | ");
      expect(t).not.toMatch(/reinforced|CLT|C25\/30|BST 500|\bkN\b|240 V|m³\/h|L\/min|undefined/i);
    }
  });

  it.each(TYPES)("%s: Romanian and Dutch leave no English sheet text", (type) => {
    for (const lang of ["ro", "nl"] as const) {
      const t = words(sheet([mod(0, 0), mod(0, 1)], type, lang)).join(" | ");
      expect(t).not.toMatch(/\b(LEGEND(?!Ă|A)|NOTES|INTERIOR SPACE|Cladding|Finish|Screw|Water|Outlet|SOLID WALL|PLAN DETAIL|set by|next module)\b/);
    }
  });

  it.each(Object.keys(MODULE_HEIGHTS) as HeightVariant[])("%s: clear and total height of the chosen variant", (heightVariant) => {
    const fmt = (m: number) => String(Math.round(m * 1000)).replace(/\B(?=(\d{3})+$)/g, " ");
    for (const type of ["section-aa", "front-elevation"]) {
      const t = words(sheet([mod(0, 0, { heightVariant })], type, "ro"));
      expect(t).toContain(fmt(MODULE_HEIGHTS[heightVariant].clearM));
      expect(t).toContain(fmt(MODULE_HEIGHTS[heightVariant].totalM));
    }
  });

  it("a sunk module stands on crushed stone, the others on supports with a count", () => {
    const sunk = words(sheet([mod(0, 0, { heightVariant: "sunk" })], "foundation-detail", "ro")).join(" ");
    expect(sunk).toContain("piatră spartă");
    expect(sunk).not.toContain("Pilot");
    const t = words(sheet([mod(0, 0), mod(0, 1)], "foundation-detail", "ro"));
    const at = t.indexOf("Margine și colțuri");
    expect(t.slice(at, at + 3)).toEqual(["Margine și colțuri", "6", "stabilește inginerul"]);
    expect(t[t.indexOf("Mijlocul modulului") + 1]).toBe("2");
  });

  it("a side with a neighbour is not drawn as a façade", () => {
    const house = [mod(0, 0), mod(1, 0)];
    expect(words(sheet(house, "front-elevation", "ro", 0)).join(" ")).toContain("fără fațadă");
    expect(words(sheet(house, "front-elevation", "ro", 1)).join(" ")).not.toContain("fără fațadă");
  });
});
