import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ModuleConfig } from "../../../store";
import { TIERS } from "../../../specs/tierBuildUps";
import TechnicalDrawing from "../TechnicalDrawing";
import { freeSpot, overlaps, placeItemLabels } from "./planLabels";
import { shortName } from "./wallTexts";

/** 1.09: plans show the wall as built (posts, frames, layers) and the detail names every layer. */
const M = (row: number, col: number, over: Partial<ModuleConfig> = {}) => ({
  row, col, label: `M${row}${col}`, moduleType: "living", layoutPreset: "", floorFinish: "oak", wallColor: "alabaster",
  wallConfigs: { north: "solid", south: "door", east: "window", west: "solid" }, ...over,
}) as unknown as ModuleConfig;

const draw = (modules: ModuleConfig[], type: string, extra = {}) => {
  const div = document.createElement("div");
  div.innerHTML = renderToStaticMarkup(<TechnicalDrawing module={modules[0]} allModules={modules} drawingType={type} {...extra} />);
  return div;
};
const POST = "polygon[fill='#D9A866']";

describe("timber walls on the plans", () => {
  it.each(["floor-plan", "combined-plan"])("%s: four 10 × 10 posts, no black wall", (type) => {
    const d = draw([M(0, 0)], type);
    const posts = [...d.querySelectorAll(POST)];
    expect(posts).toHaveLength(4);
    // 1:25 paper mm: 10 cm = 4
    const xs = posts[0].getAttribute("points")!.split(" ").map((p) => Number(p.split(",")[0]));
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(4);
    expect(d.querySelectorAll("[data-testid='timber-plan'] rect[fill='#000']")).toHaveLength(0);
  });

  it("frame sides: two per wall, and one more at each side of an opening", () => {
    const count = (w: string) => draw([M(0, 0, { wallConfigs: { north: w, south: "solid", east: "solid", west: "solid" } as never })], "combined-plan").querySelectorAll("polygon[fill='#E6C28C']").length;
    expect(count("solid")).toBe(8);
    expect(count("window")).toBe(10);
  });

  it("two modules: one shared wall, six posts; a deck without a roof has none", () => {
    expect(draw([M(0, 0), M(0, 1)], "combined-plan").querySelectorAll(POST)).toHaveLength(6);
    expect(draw([M(0, 0), M(0, 1, { moduleType: "terrace" })], "combined-plan").querySelectorAll(POST)).toHaveLength(4);
    expect(draw([M(0, 0, { moduleType: "terrace" })], "floor-plan").querySelector("[data-testid='timber-plan']")).toBeNull();
  });
});

describe("wall detail", () => {
  it.each(TIERS.flatMap((t) => (["ro", "en", "nl"] as const).map((lang) => [t, lang] as const)))("$id: every layer named with its thickness", (tier, lang) => {
    const list = draw([M(0, 0)], "wall-detail", { wallTier: tier.id, lang }).querySelector("[data-testid='layer-list']")!.textContent!;
    for (const l of tier.wall) {
      expect(list).toContain(shortName(l.name[lang]));
      if (l.mm) expect(list).toContain(`${lang === "en" ? l.mm : String(l.mm).replace(".", ",")} mm`);
    }
  });
});

describe("plan labels", () => {
  it("the table's name and the rug's name do not meet; a tiny item has none", () => {
    const l = placeItemLabels([
      { id: "rug", label: "Area Rug", x: 0, y: 0, w: 200, h: 200 },
      { id: "table", label: "Coffee Table", x: 50, y: 60, w: 100, h: 60 },
      { id: "tv", label: "Wall TV", x: 300, y: 0, w: 8, h: 100 },
    ], 8);
    expect(overlaps(l.get("rug")!.box, { x: 50, y: 60, w: 100, h: 60 })).toBe(false);
    expect(l.has("table")).toBe(true);
    expect(l.has("tv")).toBe(false);
  });
  it("no free place → null", () => {
    expect(freeSpot({ x: 0, y: 0, w: 100, h: 100 }, 50, 20, [{ x: 0, y: 0, w: 100, h: 100 }])).toBeNull();
  });
});
