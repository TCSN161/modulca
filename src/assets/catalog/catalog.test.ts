/**
 * 3.19 catalog sets: traditional-romanian + annex (E1).
 */
import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { PRODUCT_CATALOG, getProductsByStyle } from "../registry";
import { TRADITIONAL_ROMANIAN_PRODUCTS } from "./traditionalRomanian";
import { ANNEX_PRODUCTS } from "./annexProducts";
import { NO_PHOTO_URL } from "./build";

const NEW = [...TRADITIONAL_ROMANIAN_PRODUCTS, ...ANNEX_PRODUCTS];

describe("catalog 3.19 sets", () => {
  it("ids are unique across the whole catalog", () => {
    const ids = PRODUCT_CATALOG.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every new entry is in PRODUCT_CATALOG", () => {
    const ids = new Set(PRODUCT_CATALOG.map((p) => p.id));
    for (const p of NEW) expect(ids.has(p.id)).toBe(true);
  });

  it("traditional-romanian has a full set like the other styles", () => {
    const trd = getProductsByStyle("traditional-romanian");
    expect(trd.length).toBeGreaterThanOrEqual(12);
    const subs = new Set(trd.map((p) => p.subcategory));
    for (const s of ["flooring", "wall-finish", "tile", "lighting", "textile", "seating", "table", "bed", "storage", "plumbing"]) {
      expect(subs).toContain(s);
    }
  });

  it("covers every annex type the E1 presets furnish", () => {
    for (const room of ["sauna", "summer-kitchen", "workshop", "artist-studio", "garden-lounge", "gazebo"]) {
      expect(ANNEX_PRODUCTS.some((p) => p.roomTypes?.includes(room))).toBe(true);
    }
  });

  it("annex products stay out of main-house rooms (Express picks unchanged)", () => {
    const house = ["bedroom", "living", "kitchen", "bathroom", "office", "hallway", "terrace"];
    for (const p of ANNEX_PRODUCTS) for (const r of p.roomTypes ?? []) expect(house).not.toContain(r);
  });

  it("new entries are marked as estimates, have no invented brand and no fake photo", () => {
    for (const p of NEW) {
      expect(p.priceIsEstimate).toBe(true);
      expect(p.brand).toBeUndefined();
      expect(p.supplierUrl).toBeUndefined();
      expect(p.image.url).toBe(NO_PHOTO_URL);
      expect(p.price).toBeGreaterThan(0);
    }
    expect(existsSync(join(process.cwd(), "public", NO_PHOTO_URL))).toBe(true);
  });

  it("linked 3D models exist in public/models/real", () => {
    for (const p of NEW) {
      if (!p.model3d) continue;
      expect(existsSync(join(process.cwd(), "public", p.model3d.modelPath))).toBe(true);
    }
  });
});
