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

describe("axes go through the middle of the posts", () => {
  const L_HOUSE = [M(0, 0, { wallConfigs: { north: "solid", south: "door", east: "none", west: "solid" } as never }),
    M(0, 1, { wallConfigs: { north: "solid", south: "solid", east: "solid", west: "none" } as never }), M(1, 1)];
  const mid = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
  const centres = (d: Element) => {
    const [, tx, ty, k, ox, oy] = /translate\((\S+) (\S+)\) scale\((\S+)\) translate\((\S+) (\S+)\)/.exec(d.querySelector("[data-testid='timber-plan']")!.getAttribute("transform")!)!.map(Number);
    return [...d.querySelectorAll(POST)].map((p) => {
      const c = p.getAttribute("points")!.split(" ").map((q) => q.split(",").map(Number));
      return { x: tx + k * (ox + mid(c.map((q) => q[0]))), y: ty + k * (oy + mid(c.map((q) => q[1]))) };
    });
  };
  it.each([["one", [M(0, 0)], 2, 2], ["two", [M(0, 0), M(0, 1)], 3, 2], ["L", L_HOUSE, 3, 3], ["room and covered terrace", [M(0, 0), M(0, 1, { moduleType: "terrace", terraceRoof: true })], 3, 2]] as const)("%s", (_n, house, nx, ny) => {
    const d = draw([...house], "combined-plan");
    const lines = [...d.querySelectorAll("[data-axis] line")].map((l) => ["x1", "x2", "y1", "y2"].map((a) => Number(l.getAttribute(a))));
    const vx = lines.filter((l) => l[0] === l[1]).map((l) => l[0]), hy = lines.filter((l) => l[2] === l[3]).map((l) => l[2]);
    expect([vx.length, hy.length]).toEqual([nx, ny]);
    const posts = centres(d);
    for (const p of posts) {
      expect(Math.min(...vx.map((v) => Math.abs(v - p.x)))).toBeLessThan(0.1);
      expect(Math.min(...hy.map((v) => Math.abs(v - p.y)))).toBeLessThan(0.1);
    }
    for (const v of vx) expect(posts.some((p) => Math.abs(p.x - v) < 0.1)).toBe(true);
    for (const v of hy) expect(posts.some((p) => Math.abs(p.y - v) < 0.1)).toBe(true);
  });
  it("a module of a house keeps the house's axis names", () => {
    const d = draw([M(1, 1), M(0, 0), M(0, 1)], "floor-plan");
    expect([...d.querySelectorAll("[data-axis]")].map((g) => g.getAttribute("data-axis"))).toEqual(["B", "C", "2", "3"]);
  });
});

describe("the wall of the price level", () => {
  it.each([["T2", "19,5 cm"], ["T4", "30 cm"]])("%s is named under the plan drawn with the 25 cm wall", (levelTier, cm) => {
    expect(draw([M(0, 0)], "floor-plan", { levelTier, lang: "ro" }).querySelector("[data-testid='level-wall']")!.textContent).toContain(cm);
  });
  it("Standard needs no note", () => {
    expect(draw([M(0, 0)], "floor-plan", { levelTier: "T3" }).querySelector("[data-testid='level-wall']")).toBeNull();
  });
});

describe("timber panelling inside", () => {
  it("is named in the layer list of the detail and under the plan, instead of the board", () => {
    const m = M(0, 0, { wallColor: "timber-panelling" });
    const list = draw([m], "wall-detail", { wallTier: "T3", lang: "ro" }).querySelector("[data-testid='layer-list']")!.textContent!;
    const legend = draw([m], "floor-plan", { lang: "ro" }).querySelector("[data-testid='wall-legend']")!.textContent!;
    for (const t of [list, legend]) { expect(t).toContain("Lambriu interior"); expect(t).not.toContain("gips"); }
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
