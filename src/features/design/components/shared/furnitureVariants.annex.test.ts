import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FURNITURE_VARIANTS, LABEL_TO_TYPE, variantsForLabel, type FurnitureType } from "./furnitureVariants";
import { realGlbPath } from "./realModels";

/** world bbox of a GLB (meshopt + KHR_mesh_quantization: node TRS × normalised accessor min/max). */
function glbBox(publicPath: string) {
  const buf = readFileSync(join(process.cwd(), "public", publicPath));
  const len = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + len).toString("utf8"));
  const norm = (a: { componentType: number; normalized?: boolean }, x: number) => {
    if (!a.normalized) return x;
    const div = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType] ?? 1;
    return Math.max(x / div, -1);
  };
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const node of gltf.nodes ?? []) {
    if (node.mesh == null) continue;
    const s = node.scale ?? [1, 1, 1];
    const t = node.translation ?? [0, 0, 0];
    for (const prim of gltf.meshes[node.mesh].primitives) {
      const a = gltf.accessors[prim.attributes.POSITION];
      for (let i = 0; i < 3; i++) {
        lo[i] = Math.min(lo[i], t[i] + s[i] * norm(a, a.min[i]));
        hi[i] = Math.max(hi[i], t[i] + s[i] * norm(a, a.max[i]));
      }
    }
  }
  return { w: hi[0] - lo[0], h: hi[1] - lo[1], d: hi[2] - lo[2], minY: lo[1] };
}

const ANNEX_TYPES: FurnitureType[] = [
  "sauna-bench", "sauna-heater", "sauna-rail", "sauna-backrest", "sauna-door",
  "kitchen-counter", "kitchen-sink", "grill",
  "workbench", "shelving", "pegboard", "tool-cabinet",
  "desk", "office-chair", "monitor", "drawer-unit",
];
/** 3.15 pieces filed under an older type */
const ANNEX_EXTRA = ["fridge-55-uc"];

describe("3.15 annex kit (B0 P1) in the variant registry", () => {
  const annex = [
    ...ANNEX_TYPES.flatMap((t) => FURNITURE_VARIANTS[t]),
    ...Object.values(FURNITURE_VARIANTS).flat().filter((v) => ANNEX_EXTRA.includes(v.id)),
  ];

  it("every annex GLB has the registered real size (±1 cm) and stands on the floor", () => {
    expect(annex.length).toBeGreaterThan(0);
    for (const v of annex) {
      const b = glbBox(v.glb);
      expect(Math.abs(b.w - v.w), `${v.id} w ${b.w}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.d - v.d), `${v.id} d ${b.d}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.h - v.h), `${v.id} h ${b.h}`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(b.minY), `${v.id} floor`).toBeLessThanOrEqual(0.005);
    }
  });

  it("5.12 preset labels and the shared tags map to the annex types", () => {
    for (const label of ["Sauna Bench", "sauna-bench", "Sauna Heater", "sauna-heater", "Kitchen Counter", "kitchen-counter", "Sink Cabinet", "Under-counter Fridge", "Gas Grill", "grill", "BBQ Grill", "Workbench", "Steel Shelving", "Wood Shelving", "shelving", "Tool Wall", "Tool Cabinet", "Office Desk", "desk", "Office Chair", "office-chair", "Drawer Unit", "Monitor"]) {
      expect(variantsForLabel(label).length, label).toBeGreaterThan(0);
    }
    for (const t of Object.values(LABEL_TO_TYPE)) expect(FURNITURE_VARIANTS[t].length).toBeGreaterThan(0);
  });

  it("size picks the annex model; clearance hints are optional and carry a source", () => {
    localStorage.removeItem("mca-real3d");
    expect(realGlbPath("Sauna Heater", 0.48, 0.31)).toBe("/models/real/sauna-heater-48.glb");
    expect(realGlbPath("Sauna Bench", 1.8, 0.6)).toBe("/models/real/sauna-bench-60-180.glb");
    expect(realGlbPath("Sauna Bench", 1.9, 0.5)).toBeNull(); // 1.90 bench: no model (5.12 uses 1.80 or keeps the kit)
    const heater = FURNITURE_VARIANTS["sauna-heater"][0].clearance;
    expect(heater?.safety?.above).toBe(1.1);
    expect(heater?.needsSolidWall).toBe(true);
    for (const v of annex) if (v.clearance) expect(v.clearance.src.length, v.id).toBeGreaterThan(5);
    // grill: B0 §0 #2 — 61 cm all round and above, never under the roof
    const grill = FURNITURE_VARIANTS.grill[0];
    expect(grill.clearance?.underRoof).toBe(false);
    expect(grill.clearance?.safety).toEqual({ front: 0.61, side: 0.61, back: 0.61, above: 0.61 });
    expect(realGlbPath("Gas Grill", 1.26, 0.61)).toBe("/models/real/grill-gas-126.glb");
    expect(realGlbPath("Sink Cabinet", 0.8, 0.6)).toBe("/models/real/kitchen-sink-80.glb");
    expect(realGlbPath("Kitchen Counter", 0.8, 0.6)).toBe("/models/real/kitchen-counter-80.glb");
    expect(realGlbPath("Under-counter Fridge", 0.55, 0.58)).toBe("/models/real/fridge-55-uc.glb");
    expect(realGlbPath("Fridge")).toBe("/models/real/fridge-60.glb"); // default unchanged
    // workshop: 5.12 shed slots (steel shelving 0.55 × 0.85 facing west → model 0.85 × 0.55)
    expect(realGlbPath("Steel Shelving", 0.85, 0.55)).toBe("/models/real/shelving-steel-85.glb");
    expect(realGlbPath("Wood Shelving", 0.89, 0.5)).toBe("/models/real/shelving-wood-89.glb");
    expect(realGlbPath("Workbench", 1.7, 0.6)).toBe("/models/real/workbench-170.glb");
    expect(realGlbPath("Tool Wall", 1.2, 0.05)).toBe("/models/real/pegboard-120.glb");
    expect(FURNITURE_VARIANTS.pegboard[0].clearance?.mountY).toBe(1.0);
    // garden office: 5.12 slots (desk 1.20 × 0.60, chair 0.65 × 0.65, drawer unit 0.42 × 0.55)
    expect(realGlbPath("Office Desk", 1.2, 0.6)).toBe("/models/real/desk-120.glb");
    expect(realGlbPath("Office Desk", 1.6, 0.8)).toBe("/models/real/desk-160.glb");
    expect(realGlbPath("Office Chair", 0.65, 0.65)).toBe("/models/real/office-chair-65.glb");
    expect(realGlbPath("Drawer Unit", 0.42, 0.55)).toBe("/models/real/drawer-unit-42.glb");
    expect(realGlbPath("Office Desk", 1.2, 0.7)).toBeNull(); // 120×70 slot: no model
    expect(FURNITURE_VARIANTS.bed[0].clearance).toBeUndefined(); // backward compatible: old entries untouched
  });
});
