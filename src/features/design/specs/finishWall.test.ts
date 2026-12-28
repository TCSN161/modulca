import { describe, expect, it } from "vitest";
import { FINISH_LEVELS } from "@/shared/types";
import { WALL_THICKNESS_SPECS } from "../store";
import { FINISH_WALL, wallCm, wallTierOf } from "./finishWall";
import { tierBuildUp } from "./tierBuildUps";

describe("price level → wall", () => {
  it("every level has a wall: 19.5 · 25 · 30 cm, each better insulated than the one before", () => {
    const tiers = FINISH_LEVELS.map((f) => FINISH_WALL[f.id as keyof typeof FINISH_WALL]);
    expect(tiers.map(wallCm)).toEqual([19.5, 25, 30]);
    const u = tiers.map((t) => tierBuildUp(t).u.wall);
    expect(u).toEqual([...u].sort((a, b) => b - a));
  });
  it("an unknown level falls back to Standard", () => expect(wallTierOf("x")).toBe("T3"));
  it("the prices did not move", () => expect(FINISH_LEVELS.map((f) => f.pricePerModule)).toEqual([6010, 9300, 12600]));
  it("the thickness list describes timber walls, as thick as their name says", () => {
    for (const [cm, spec] of Object.entries(WALL_THICKNESS_SPECS)) {
      expect(JSON.stringify(spec)).not.toMatch(/steel|MgO|SIP/i);
      expect(Math.abs(spec.layers.reduce((s, l) => s + l.mm, 0) - Number(cm) * 10)).toBeLessThan(1);
    }
    expect(WALL_THICKNESS_SPECS[25].uValue).toBe(tierBuildUp("T3").u.wall);
    expect(WALL_THICKNESS_SPECS[30].uValue).toBe(tierBuildUp("T4").u.wall);
  });
});
