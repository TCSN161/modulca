/** 5.30 — site plan data, geometry and the checks that feed the art. 299 sheet. */
import { describe, it, expect } from "vitest";
import { checkArt299 } from "./conformity";
import { normalizeDossier } from "./dossier/types";
import { buildP2Inputs } from "./sales/eligibility";
import { SAMPLE_MODULES, SAMPLE_P2, SAMPLE_P2_SUNK } from "./sample";
import {
  applySiteChecks, measuredSiteChecks, normalizeSitePlan, parsePoints, polygonArea, rectToBoundary, resolveSiteLayout,
  siteChecks, siteLayoutFor, SOAKAWAY_MIN_M,
} from "./sitePlan";

const fp = { widthM: 3, depthM: 3, sunk: false, downpipes: 1 };

describe("normalizeSitePlan", () => {
  it("keeps complete groups, drops partial ones and junk", () => {
    expect(normalizeSitePlan(null)).toBeUndefined();
    expect(normalizeSitePlan({ house: { x: 1, y: 2, w: 10 } })).toBeUndefined();
    expect(normalizeSitePlan({ plot: { widthM: "24", depthM: "50,5" }, annex: { x: 4, y: 22 }, streetSide: "up" }))
      .toEqual({ plot: { widthM: 24, depthM: 50.5 }, annex: { x: 4, y: 22 } });
    expect(normalizeSitePlan({ plot: { points: [[0, 0], [1, 0]] } })).toBeUndefined();
  });
  it("the dossier keeps the site plan through normalisation", () => {
    const d = normalizeDossier({ fullName: "X", sitePlan: { plot: { points: [[0, 0], [20, 0], [20, 30]] }, streetSide: "east" } });
    expect(d.sitePlan).toEqual({ plot: { points: [[0, 0], [20, 0], [20, 30]] }, streetSide: "east" });
  });
  it("parses polygon text with spaces, comma decimals or commas", () => {
    expect(parsePoints("0 0; 24,5 0; 25 50")).toEqual([[0, 0], [24.5, 0], [25, 50]]);
    expect(parsePoints("0,0;24,0;24,40")).toEqual([[0, 0], [24, 0], [24, 40]]);
  });
});

describe("geometry", () => {
  it("polygon area and distance to the limits (negative outside)", () => {
    const sq: [number, number][] = [[0, 0], [20, 0], [20, 40], [0, 40]];
    expect(polygonArea(sq)).toBe(800);
    expect(rectToBoundary({ x: 4, y: 22, w: 3, d: 3 }, sq)).toBeCloseTo(4);
    expect(rectToBoundary({ x: 18.5, y: 5, w: 3, d: 3 }, sq)).toBeLessThan(0);
  });
  it("no data → indicative layout (default plot, house near the street, annex 3 m inside a back corner)", () => {
    const l = resolveSiteLayout(undefined, fp);
    expect(l.schematic).toEqual({ plot: true, house: true, annex: true });
    expect(l.house).not.toBeNull();
    const c = siteChecks(l);
    expect(c.boundaryM).toBeCloseTo(3);
    expect(c.measured).toBe(false);
  });
  it("sunk module: gravel dish 60 cm around, soakaway at ≥ 3 m on the plot, downpipe beyond the dish", () => {
    const l = resolveSiteLayout({ plot: { widthM: 24, depthM: 50 }, annex: { x: 4, y: 22 } }, { ...fp, sunk: true });
    expect(l.dish).toEqual({ x: 3.4, y: 21.4, w: 4.2, d: 4.2 });
    const c = siteChecks(l);
    expect(c.soakawayM).toBeGreaterThanOrEqual(SOAKAWAY_MIN_M);
    expect(c.soakawayBoundaryM).toBeGreaterThan(1);
    expect(l.downpipes[0][1]).toBeCloseTo(25 + 0.6 + 0.5);
  });
});

describe("checks → art. 299 sheet and memoriu", () => {
  it("sample: measured 4,00 m to the limits and 6,00 m to the house", () => {
    const c = measuredSiteChecks(SAMPLE_P2)!;
    expect(c.boundaryM).toBe(4);
    expect(c.houseM).toBe(6);
    expect(SAMPLE_P2.site.distanceToBoundaryM).toBe(4);
    expect(SAMPLE_P2.site.distanceToHouseM).toBe(6);
    const items = checkArt299(SAMPLE_P2);
    expect(items.find((i) => i.id === "distances")).toMatchObject({ status: "ok" });
    expect(items.find((i) => i.id === "distances")!.valueRo).toContain("plan de situație A-00");
  });
  it("annex 1 m from the limit → to confirm; outside the plot → fail", () => {
    const near = applySiteChecks({ ...SAMPLE_P2, sitePlan: { ...SAMPLE_P2.sitePlan, annex: { x: 1, y: 22 } } });
    expect(checkArt299(near).find((i) => i.id === "distances")!.status).toBe("check");
    const out = { ...SAMPLE_P2, sitePlan: { ...SAMPLE_P2.sitePlan, annex: { x: 22, y: 22 } } };
    expect(checkArt299(out).find((i) => i.id === "distances")!.status).toBe("fail");
  });
  it("a house drawn on the plan answers 'next to a house' when the dossier left it unknown", () => {
    const inp = { ...SAMPLE_P2, site: { ...SAMPLE_P2.site, nextToHouse: "unknown" as const } };
    const row = checkArt299(inp).find((i) => i.id === "next-to-house")!;
    expect(row.status).toBe("ok");
    expect(row.valueRo).toContain("6,00 m");
  });
  it("buildP2Inputs carries the dossier's site plan and the measured distances", () => {
    const dossier = normalizeDossier({ fullName: "X", sitePlan: SAMPLE_P2.sitePlan });
    const inp = buildP2Inputs(SAMPLE_MODULES, dossier, { projectId: "p1", date: "2026-12-10" });
    expect(inp.sitePlan).toEqual(SAMPLE_P2.sitePlan);
    expect(inp.site.distanceToBoundaryM).toBe(4);
    expect(inp.client.plotAreaM2).toBe(1200);
  });
  it("sunk sample uses a polygon plot", () => {
    const l = siteLayoutFor(SAMPLE_P2_SUNK);
    expect(l.plot).toHaveLength(4);
    expect(l.dish).not.toBeNull();
    expect(measuredSiteChecks(SAMPLE_P2_SUNK)!.plotAreaM2).toBeGreaterThan(1200);
  });
});
