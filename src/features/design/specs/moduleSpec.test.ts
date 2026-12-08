import { describe, expect, it } from "vitest";
import {
  DIMENSION_ROWS, DRAFT_NOTE, FLOOR_CASSETTE_M, MODULE_EXTERIOR_M, MODULE_INTERIOR_M, MODULE_WALL_M,
  STANDARD_ROWS, STRUCTURE_ROWS, heightValue,
} from "./moduleSpec";
import { TIERS, tierBuildUp, totalMm } from "./tierBuildUps";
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
    expect(heightValue("standard", "en")).toMatch(/^2\.70 m clear · ~\d\.\d\d m total$/);
  });

  it("has five R7 tiers with wall/floor/roof layers named in RO/EN/NL", () => {
    expect(TIERS.map((t) => t.id)).toEqual(["T1", "T2", "T3", "T4", "T5"]);
    for (const t of TIERS) {
      for (const part of [t.wall, t.floor, t.roof]) {
        expect(part.length).toBeGreaterThan(1);
        for (const l of part) for (const lang of LANGS) expect(l.name[lang]).toBeTruthy();
      }
    }
    expect(totalMm(tierBuildUp("T4").wall)).toBe(294); // R7: "total 30 cm"
    expect(tierBuildUp("T4").u.wall).toBe(0.18);
  });

  it("marks values as orientativ", () => {
    for (const lang of LANGS) expect(DRAFT_NOTE[lang]).toMatch(/orientativ/i);
  });
});
