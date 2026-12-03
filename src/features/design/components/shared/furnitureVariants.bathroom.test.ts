import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FURNITURE_VARIANTS, type FurnitureType } from "./furnitureVariants";
import { realGlbPath } from "./realModels";
import { ROOM_LAYOUTS, modelFrame } from "../../layouts";

const TYPES: FurnitureType[] = ["toilet", "toilet-raised", "vanity", "basin-low", "mirror", "shower", "shower-left", "shower-rollin"];

/** world size of a GLB (node TRS × normalised accessor min/max; meshopt + quantization). */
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
        lo[i] = Math.min(lo[i], t + s * (a.min[i] / div));
        hi[i] = Math.max(hi[i], t + s * (a.max[i] / div));
      }
    }
  }
  return { w: hi[0] - lo[0], h: hi[1] - lo[1], d: hi[2] - lo[2], minY: lo[1] };
}

describe("3.16 bathroom set", () => {
  it("every GLB has the registered real size (±1 cm) and starts at its base", () => {
    for (const v of TYPES.flatMap((t) => FURNITURE_VARIANTS[t])) {
      const b = glbBox(v.glb);
      expect(Math.abs(b.w - v.w), `${v.id} w ${b.w}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.d - v.d), `${v.id} d ${b.d}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.h - v.h), `${v.id} h ${b.h}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.minY), `${v.id} floor`).toBeLessThanOrEqual(0.005);
    }
  });

  it("every WC, basin, mirror and shower of the bathroom presets gets a real model", () => {
    localStorage.removeItem("mca-real3d");
    const bathroom = ROOM_LAYOUTS.find((r) => r.moduleType === "bathroom")!;
    for (const p of bathroom.presets) {
      for (const item of p.furniture.filter((f) => /toilet|vanity|mirror|shower/i.test(f.label))) {
        const f = modelFrame(item);
        expect(realGlbPath(item.label, f.modelW, f.modelD), `${p.id}/${item.id}`).not.toBeNull();
      }
    }
  });

  it("the rain shower in the right-hand corner has its screen on the left", () => {
    expect(realGlbPath("Rain Shower", 0.8, 0.9)).toBe("/models/real/shower-80x90-left.glb");
    expect(realGlbPath("Shower", 0.8, 0.8)).toBe("/models/real/shower-80x80.glb");
  });
});
