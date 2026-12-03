import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FURNITURE_VARIANTS, LABEL_TO_TYPE, variantsForLabel, type FurnitureType } from "./furnitureVariants";
import { P2_VARIANTS } from "./furnitureVariantsP2";
import { realGlbPath } from "./realModels";
import { ROOM_LAYOUTS, modelFrame } from "../../layouts";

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

const P2 = Object.keys(P2_VARIANTS) as FurnitureType[];
const all = P2.flatMap((t) => FURNITURE_VARIANTS[t]);

describe("3.17 B0 P2 (terrace + gym) in the variant registry", () => {
  it("every P2 GLB has the registered real size (±1 cm) and stands on the floor", () => {
    expect(all.length).toBeGreaterThan(0);
    for (const v of all) {
      const b = glbBox(v.glb);
      expect(Math.abs(b.w - v.w), `${v.id} w ${b.w}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.d - v.d), `${v.id} d ${b.d}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.h - v.h), `${v.id} h ${b.h}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.minY), `${v.id} floor`).toBeLessThanOrEqual(0.005);
      if (v.clearance) expect(v.clearance.src.length, v.id).toBeGreaterThan(5);
    }
  });

  it("terrace preset slots (house terrace + 5.12 gazebo) take the real model", () => {
    localStorage.removeItem("mca-real3d");
    const miss: string[] = [];
    let hits = 0;
    for (const room of ROOM_LAYOUTS.filter((r) => ["terrace", "gazebo"].includes(r.moduleType)))
      for (const p of room.presets)
        for (const item of p.furniture) {
          const type = LABEL_TO_TYPE[item.label.toLowerCase()];
          if (!type || !P2.includes(type)) continue;
          const f = modelFrame(item);
          if (realGlbPath(item.label, f.modelW, f.modelD)) hits++;
          else miss.push(`${room.moduleType}/${p.id}/${item.id} ${f.modelW}×${f.modelD}`);
        }
    expect(miss).toEqual([]);
    expect(hits).toBeGreaterThanOrEqual(8);
    expect(realGlbPath("Picnic Table", 1.83, 0.76)).toBe("/models/real/picnic-table-183.glb");
    expect(realGlbPath("Garden Bench", 1.83, 0.45)).toBe("/models/real/garden-bench-183.glb");
    expect(realGlbPath("Sun Lounger", 0.7, 1.8)).toBe("/models/real/lounger-180.glb");
    expect(realGlbPath("Large Planter", 0.8, 0.8)).toBe("/models/real/planter-80-sq.glb");
    for (const label of ["picnic-table", "outdoor-bench", "lounger", "planter", "deck-box", "Deck Box", "Outdoor Chair", "Outdoor Table"])
      expect(variantsForLabel(label).length, label).toBeGreaterThan(0);
    expect(realGlbPath("Hall Bench", 1.0, 0.45)).toBeNull(); // other benches keep their own path
  });

  it("gym: B0 §0 #4–5 in-use footprints flag what does not fit one module straight", () => {
    localStorage.removeItem("mca-real3d");
    const INTERIOR = 2.5;
    const tooBig = (id: string) => {
      const u = all.find((x) => x.id === id)?.clearance?.inUse;
      return !!u && (u.d > INTERIOR || u.w > INTERIOR);
    };
    expect(FURNITURE_VARIANTS.rower[0].clearance?.inUse).toEqual({ w: 1.22, d: 2.74 });
    expect(tooBig("rower-244")).toBe(true);
    expect(tooBig("treadmill-199")).toBe(true);
    expect(FURNITURE_VARIANTS["gym-rack"][0].clearance?.inUse?.w).toBe(2.2); // barbell, not the 1.35 rack
    expect(tooBig("gym-bench-130")).toBe(false);
    expect(tooBig("dumbbell-rack-100")).toBe(false);
    for (const label of ["Power Rack", "gym-rack", "Weight Bench", "gym-bench", "Dumbbell Rack", "Rowing Machine", "rower", "Treadmill", "Floor Mat", "floor-mat", "Yoga Mat"])
      expect(variantsForLabel(label).length, label).toBeGreaterThan(0);
    expect(realGlbPath("Rowing Machine", 0.61, 2.44)).toBe("/models/real/rower-244.glb");
    expect(realGlbPath("Treadmill", 0.9, 1.99)).toBe("/models/real/treadmill-199.glb");
    expect(realGlbPath("Mat Zone")).toBe("/models/real/floor-mat-100.glb");
  });
});
