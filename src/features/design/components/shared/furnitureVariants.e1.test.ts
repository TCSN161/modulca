import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FURNITURE_VARIANTS, LABEL_TO_TYPE, variantsForLabel, type FurnitureType } from "./furnitureVariants";
import { E1_VARIANTS } from "./furnitureVariantsE1";
import { realGlbPath } from "./realModels";
import { modelFrame } from "../../layouts";
import { SMALL_SPACE_LAYOUTS } from "../../smallSpaceLayouts";
import { ANNEX_ROOM_LAYOUTS } from "../../annex/annexLayouts";

/** world bbox of a GLB (meshopt + KHR_mesh_quantization: node TRS × normalised accessor min/max). */
function glbBox(publicPath: string) {
  const buf = readFileSync(join(process.cwd(), "public", publicPath));
  const gltf = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString("utf8"));
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const node of gltf.nodes ?? []) {
    if (node.mesh == null) continue;
    for (const prim of gltf.meshes[node.mesh].primitives) {
      const a = gltf.accessors[prim.attributes.POSITION];
      const div = a.normalized ? ({ 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType as 5122] ?? 1) : 1;
      for (let i = 0; i < 3; i++) {
        const s = node.scale?.[i] ?? 1;
        const t = node.translation?.[i] ?? 0;
        lo[i] = Math.min(lo[i], t + s * Math.max(a.min[i] / div, -1));
        hi[i] = Math.max(hi[i], t + s * (a.max[i] / div));
      }
    }
  }
  return { w: hi[0] - lo[0], h: hi[1] - lo[1], d: hi[2] - lo[2], minY: lo[1] };
}

const E1 = Object.keys(E1_VARIANTS) as FurnitureType[];
const all = E1.flatMap((t) => FURNITURE_VARIANTS[t]);

describe("3.18 E1 small-space + P3 left-overs in the variant registry", () => {
  it("every E1 GLB has the registered real size (±1 cm) and stands on the floor", () => {
    expect(all.length).toBe(25);
    for (const v of all) {
      const b = glbBox(v.glb);
      expect(Math.abs(b.w - v.w), `${v.id} w ${b.w}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.d - v.d), `${v.id} d ${b.d}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.h - v.h), `${v.id} h ${b.h}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.minY), `${v.id} floor`).toBeLessThanOrEqual(0.005);
      if (v.clearance) expect(v.clearance.src.length, v.id).toBeGreaterThan(5);
    }
  });

  it("budget: the 25 GLBs together stay ≤ 1.5 MB", () => {
    const bytes = all.reduce((s, v) => s + readFileSync(join(process.cwd(), "public", v.glb)).length, 0);
    expect(bytes).toBeLessThanOrEqual(1.5 * 1024 * 1024);
  });

  it("every E1 small-space slot of a mapped label takes a real model (no placeholder left)", () => {
    localStorage.removeItem("mca-real3d");
    const miss: string[] = [];
    let hits = 0;
    for (const room of SMALL_SPACE_LAYOUTS)
      for (const p of room.presets)
        for (const item of p.furniture) {
          if (!LABEL_TO_TYPE[item.label.toLowerCase()]) continue;
          const f = modelFrame(item);
          if (realGlbPath(item.label, f.modelW, f.modelD)) hits++;
          else miss.push(`${room.moduleType}/${p.id}/${item.id} ${item.label} ${f.modelW}×${f.modelD}`);
        }
    expect(miss).toEqual([]);
    expect(hits).toBeGreaterThanOrEqual(30);
    expect(realGlbPath("Bunk Bed", 0.9, 2.0)).toBe("/models/real/bunk-bed-90.glb");
    expect(realGlbPath("Headboard Shelf", 0.9, 0.3)).toBe("/models/real/headboard-shelf-90.glb");
    expect(realGlbPath("Fold-down Table", 0.7, 0.6)).toBe("/models/real/fold-table-70.glb");
    expect(realGlbPath("Window Seat", 2.5, 0.6)).toBe("/models/real/window-seat-250.glb");
    expect(realGlbPath("Wall Shelf", 1.6, 0.25)).toBe("/models/real/wall-shelf-160.glb");
    for (const cm of [100, 120, 180]) expect(realGlbPath("Storage Bench", cm / 100, 0.45)).toBe(`/models/real/storage-bench-${cm}.glb`);
    expect(realGlbPath("Armchair", 0.75, 0.75)).toBe("/models/real/armchair-75.glb");
    expect(realGlbPath("Side Table", 0.45, 0.45)).toBe("/models/real/side-table-45.glb");
    expect(realGlbPath("Sideboard", 0.8, 0.4)).toBe("/models/real/sideboard-80.glb");
  });

  it("garden lounge + bathroom left-overs", () => {
    localStorage.removeItem("mca-real3d");
    for (const room of ANNEX_ROOM_LAYOUTS.filter((r) => r.moduleType === "gazebo"))
      for (const p of room.presets)
        for (const item of p.furniture) {
          if (!["outdoor sofa", "coffee table", "side table"].includes(item.label.toLowerCase())) continue;
          const f = modelFrame(item);
          expect(realGlbPath(item.label, f.modelW, f.modelD), `${p.id}/${item.id}`).not.toBeNull();
        }
    expect(realGlbPath("Outdoor Sofa", 1.8, 0.8)).toBe("/models/real/outdoor-sofa-180.glb");
    expect(realGlbPath("Coffee Table", 0.8, 0.6)).toBe("/models/real/outdoor-coffee-80x60.glb");
    expect(realGlbPath("Side Table", 0.4, 0.4)).toBe("/models/real/outdoor-side-40.glb");
    expect(realGlbPath("Water Heater", 0.5, 0.45)).toBe("/models/real/water-heater-50.glb");
    expect(realGlbPath("Coffee Table", 1.0, 0.4)).toBeNull(); // living coffee table keeps the kit path
    for (const label of ["Towel Radiator", "Mirror Cabinet", "boiler", "storage-bench", "bunk-bed"])
      expect(variantsForLabel(label).length, label).toBeGreaterThan(0);
    expect(FURNITURE_VARIANTS["water-heater"][0].clearance?.mountY).toBe(1.2);
  });
});
