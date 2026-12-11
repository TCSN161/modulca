import { describe, expect, it } from "vitest";
import {
  DIMENSION_ROWS, DRAFT_NOTE, FLOOR_CASSETTE_M, mm, MODULE_EXTERIOR_M, MODULE_INTERIOR_M, MODULE_WALL_M,
  STANDARD_ROWS, STRUCTURE_ROWS, heightValue, FLAT_ROOF_M, GROUND_GAP_M, HEIGHT_VARIANTS,
} from "./moduleSpec";
import { HEIGHT_ROUTE, MODULE_HEIGHTS, tallestVariant } from "../annex/moduleHeight";
import { FALLBACK_PRICES, MODULE_BOMS } from "@/features/pricing/fallback-prices";
import { MVP_BUILDUP_RO, MVP_ROOF_PIR_MM, MVP_WALL_MM, TIERS, tierBuildUp, totalMm } from "./tierBuildUps";
import { WALL_M, buildUp } from "@/features/permit-package/drawings/geometry";
import { EXT, INT, WALL_THICKNESS } from "../components/technical/drawingConstants";

const LANGS = ["ro", "en", "nl"] as const;

describe("5.18 module spec — one source of truth", () => {
  it("is a 3 × 3 m module with 0.25 m walls → 2.5 × 2.5 m interior", () => {
    expect(MODULE_EXTERIOR_M).toBe(3);
    expect(MODULE_WALL_M).toBe(0.25);
    expect(MODULE_INTERIOR_M).toBe(2.5);
    expect(DIMENSION_ROWS[1].value("en")).toBe("2500 × 2500 mm (6.25 m²)");
    expect(DIMENSION_ROWS[1].value("ro")).toBe("2500 × 2500 mm (6,25 m²)");
    // 5.33: pitch row (shared wall)
    expect(DIMENSION_ROWS[3].value("ro")).toBe("2750 mm · 2 = 5,75 m · 3 = 8,50 m");
  });

  it("drawings and the P2 package read the same numbers", () => {
    expect(WALL_THICKNESS).toBe(MODULE_WALL_M);
    expect(WALL_M).toBe(MODULE_WALL_M);
    expect(EXT).toBe(3000);
    expect(INT).toBe(2500);
    expect(buildUp({ heightVariant: "low", foundation: "pads" }).floor).toBe(FLOOR_CASSETTE_M);
  });

  it("says timber C24, never steel or SIP, in every language", () => {
    const all = [...STRUCTURE_ROWS.flatMap((r) => LANGS.map((l) => r.value[l])), ...STANDARD_ROWS.flatMap((s) => LANGS.map((l) => s[l]))].join(" ");
    expect(all).toContain("C24");
    expect(all).not.toMatch(/steel|oțel|staal|SIP|EN 1090|EN 14509/i);
  });

  it("shows heights per variant", () => {
    expect(heightValue("low", "ro")).toBe("1,90 m liber · ≤ 2,50 m total");
    expect(heightValue("medium", "ro")).toBe("2,40 m liber · 3,00 m total");
    expect(heightValue("standard", "en")).toBe("2.70 m clear · 3.30 m total");
    expect(heightValue("sunk", "ro")).toBe("2,20 m liber · ≤ 2,50 m total");
    expect(HEIGHT_VARIANTS).toEqual(["low", "sunk", "medium", "standard"]);
  });

  it("5.23: three heights computed from one vertical stack (0.15 + 0.25 + clear + 0.20)", () => {
    expect(GROUND_GAP_M + FLOOR_CASSETTE_M + FLAT_ROOF_M).toBeCloseTo(0.6);
    expect(MODULE_HEIGHTS.low).toMatchObject({ clearM: 1.9, totalM: 2.5 });
    expect(MODULE_HEIGHTS.medium).toMatchObject({ clearM: 2.4, totalM: 3 });
    expect(MODULE_HEIGHTS.standard).toMatchObject({ clearM: 2.7, totalM: 3.3 });
    for (const v of HEIGHT_VARIANTS) {
      const b = buildUp({ heightVariant: v, foundation: "pads" });
      expect(b.total).toBe(MODULE_HEIGHTS[v].totalM);
      expect(b.roof).toBe(FLAT_ROOF_M);
    }
    expect(HEIGHT_ROUTE).toEqual({ low: "P2", sunk: "P2", medium: "P3", standard: "P3" });
    expect(tallestVariant(["low", "medium"])).toBe("medium");
    expect(tallestVariant(["low", "sunk"])).toBe("sunk");
    expect(tallestVariant(["sunk", "medium"])).toBe("medium");
    expect(tallestVariant(["low", undefined])).toBe("standard");
    expect(tallestVariant(["low", "low"])).toBe("low");
  });

  it("5.23: four R10 tiers (T5 out of the offer) with wall/floor/roof layers named in RO/EN/NL", () => {
    expect(TIERS.map((t) => t.id)).toEqual(["T1", "T2", "T3", "T4"]);
    for (const t of TIERS) {
      for (const part of [t.wall, t.floor, t.roof]) {
        expect(part.length).toBeGreaterThan(1);
        for (const l of part) for (const lang of LANGS) expect(l.name[lang]).toBeTruthy();
      }
    }
    expect(totalMm(tierBuildUp("T3").wall)).toBe(250); // R10 §3: MVP wall 25 cm = app geometry
    expect(MVP_WALL_MM).toBe(mm(MODULE_WALL_M));
    expect(tierBuildUp("T3").status).toBe("mvp");
    expect(totalMm(tierBuildUp("T4").wall)).toBe(300); // R10 §4: premium 30 cm, after the MVP
    expect(tierBuildUp("T4").status).toBe("after-mvp");
    expect(totalMm(tierBuildUp("T3").floor)).toBeLessThanOrEqual(250); // fits the 25 cm cassette
    expect(tierBuildUp("T3").u).toEqual({ wall: 0.25, floor: 0.2, roof: 0.31 });
  });

  it("5.23: flat EPDM roof for every height in the MVP; no pitched roof in the module cost templates", () => {
    const roof = STRUCTURE_ROWS.find((r) => r.label.en === "Roof")!;
    for (const lang of LANGS) expect(roof.value[lang]).toMatch(/EPDM/);
    expect(roof.value.ro).toContain("toate înălțimile");
    const pitched = ["roof-metal-sheet", "roof-bitumen-shingle", "roof-ceramic-tile"];
    for (const b of MODULE_BOMS) for (const id of pitched) expect(b.items[id]).toBeUndefined();
    expect(FALLBACK_PRICES.find((p) => p.isDefault && p.category === "roofing")?.id).toBe("roof-flat-epdm");
  });

  it("5.23 MAIN review: the flat roof in the height stack equals the sum of the MVP roof layers", () => {
    // T3 roof: joists 120 + OSB 18 + PIR 60 + EPDM 1.14 = 199.14 mm vs FLAT_ROOF_M 200 mm (≤ 1 mm: membrane rounding)
    const t3 = tierBuildUp("T3").roof.reduce((s, l) => s + (l.mm ?? 0), 0);
    expect(Math.abs(t3 - mm(FLAT_ROOF_M))).toBeLessThanOrEqual(1);
    expect(MVP_BUILDUP_RO.roof).toContain(`PIR ${MVP_ROOF_PIR_MM}`);
    for (const t of TIERS.filter((x) => x.status === "mvp")) expect(totalMm(t.roof), t.id).toBeLessThanOrEqual(mm(FLAT_ROOF_M));
    for (const v of HEIGHT_VARIANTS) expect(buildUp({ heightVariant: v, foundation: "pads" }).roof).toBe(FLAT_ROOF_M);
    expect(MODULE_HEIGHTS.low.totalM).toBeLessThanOrEqual(2.5);
  });

  it("marks values as orientativ", () => {
    for (const lang of LANGS) expect(DRAFT_NOTE[lang]).toMatch(/orientativ/i);
  });
});
