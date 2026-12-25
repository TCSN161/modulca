import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BUILDING_PRESETS } from "@/shared/types";
import { buildModules } from "../../landSync";
import { drawFurniture, hasSymbol } from "./furniture";
import { Pen } from "./pen";
import PlanPicture from "./PlanPicture";

const LABELS = ["Office Desk", "Office Chair", "Chair", "Sofa", "Double Bed", "Wardrobe", "Kitchen Sink", "Stove", "Fridge", "Toilet", "Vanity", "Shower", "Round Table", "Bookshelf"];

describe("plan symbols", () => {
  it.each(LABELS)("%s has its own drawing", (label) => {
    expect(hasSymbol(label)).toBe(true);
    const p = new Pen("line");
    drawFurniture(p, label, 90, 60);
    expect(p.out.length).toBeGreaterThan(1);
  });

  it("the technical look uses no colour, and an unknown piece is still drawn", () => {
    const p = new Pen("line");
    drawFurniture(p, "Something new", 80, 40);
    const svg = renderToStaticMarkup(<svg>{p.out}</svg>);
    expect(p.out.length).toBeGreaterThan(0);
    expect([...svg.matchAll(/fill="(#\w+)"/g)].every((m) => m[1] === "#FFFFFF")).toBe(true);
  });

  it.each(BUILDING_PRESETS.map((b) => [b.id, b] as const))("%s is drawn in both looks", (_, b) => {
    const modules = buildModules(b.cells.map(([row, col, moduleType]) => ({ row, col, moduleType })) as Parameters<typeof buildModules>[0], { floor: "oak", wall: "alabaster" });
    for (const look of ["line", "color"] as const) {
      const svg = renderToStaticMarkup(<PlanPicture modules={modules} look={look} />);
      expect(svg).toContain("data-symbol");
      expect(svg).not.toMatch(/NaN|undefined/);
    }
  });
});
