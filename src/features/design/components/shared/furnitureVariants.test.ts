import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { FURNITURE_VARIANTS, LABEL_DEFAULT, LABEL_TO_TYPE, variantById, variantsForLabel } from "./furnitureVariants";
import { realGlbPath } from "./realModels";
import { ROOM_LAYOUTS, modelFrame } from "../../layouts";

// 3.15: house module types only; annex rooms (5.12) are checked in furnitureVariants.annex.test.ts
const HOUSE_TYPES = ["bathroom", "bedroom", "hallway", "kitchen", "living", "office", "storage", "terrace"];

describe("3.12 furniture variant registry", () => {
  const all = Object.values(FURNITURE_VARIANTS).flat();

  it("every variant has a GLB on disk, unique id, RO/EN/NL labels and real dimensions", () => {
    expect(new Set(all.map((v) => v.id)).size).toBe(all.length);
    for (const v of all) {
      expect(existsSync(join(process.cwd(), "public", v.glb)), v.glb).toBe(true);
      expect(v.label.ro && v.label.en && v.label.nl, v.id).toBeTruthy();
      // 3.15: pegboard 0.05, backrest 0.10 deep; 3.17: rubber floor mat 0.02 high; 3.18: window seat = full 2.5 interior
      for (const n of [v.w, v.d, v.h]) expect(n >= (["floor-mat", "studio-mat", "paper-sweep"].includes(v.type) ? 0.005 : 0.03) && n <= (v.type === "car" ? 4.5 : 2.5), v.id).toBe(true);
      expect(variantById(v.id)).toBe(v);
    }
  });

  it("stage A batch: beds 80/90/120/140/160, tables for 2/4/6, chair + stool, 3 nightstands", () => {
    expect(FURNITURE_VARIANTS.bed.map((v) => v.w)).toEqual([0.8, 0.9, 1.2, 1.4, 1.6]);
    expect(FURNITURE_VARIANTS["dining-table"].map((v) => v.id)).toEqual(["table-2-80", "table-4-120", "table-6-180"]);
    expect(FURNITURE_VARIANTS.nightstand).toHaveLength(3);
    expect(variantsForLabel("Chair")[0].id).toBe("chair-back-41");
    expect(variantsForLabel("Bar Stool")[0].id).toBe("stool-bar-35");
    expect(variantsForLabel("Lounge Chair")).toEqual([]);
    for (const [label, id] of Object.entries(LABEL_DEFAULT)) expect(variantsForLabel(label).map((v) => v.id)).toContain(id);
  });

  it("size picks the variant: the same label renders the size that fits the slot", () => {
    localStorage.removeItem("mca-real3d");
    expect(realGlbPath("Double Bed", 1.4, 2.0)).toBe("/models/real/bed-double-140.glb");
    expect(realGlbPath("Double Bed", 1.6, 2.0)).toBe("/models/real/bed-double-160.glb");
    expect(realGlbPath("Double Bed", 1.2, 2.0)).toBe("/models/real/bed-double-120.glb"); // 5.10b
    expect(realGlbPath("Single Bed", 0.9, 2.0)).toBe("/models/real/bed-single-90.glb");
    expect(realGlbPath("Dining Table", 1.8, 0.9)).toBe("/models/real/table-6-180.glb");
    expect(realGlbPath("Double Bed")).toBe("/models/real/bed-double-140.glb");
    expect(realGlbPath("Dining Table", 1.0, 1.0)).toBeNull(); // no size fits → old path
  });

  it("preset slots: which ones take a real variant today (the rest are listed for Chat 5 in NEXT-3)", () => {
    localStorage.removeItem("mca-real3d");
    const hit: string[] = [];
    const miss: string[] = [];
    for (const room of ROOM_LAYOUTS.filter((r) => HOUSE_TYPES.includes(r.moduleType))) for (const p of room.presets) for (const item of p.furniture) {
      if (!(item.label.toLowerCase() in LABEL_TO_TYPE)) continue;
      const f = modelFrame(item);
      const key = `${room.moduleType}/${p.id}/${item.id}`;
      (realGlbPath(item.label, f.modelW, f.modelD) ? hit : miss).push(key);
    }
    expect(hit).toEqual(expect.arrayContaining(["living/dining/table", "living/dining/chair1", "kitchen/island/stool1", "bedroom/rest/bed"]));
    // known misfits (slot ≠ any real size), handed to Chat 5 — update NEXT-3 if this list changes
    expect(miss.sort()).toMatchSnapshot();
  });
});
