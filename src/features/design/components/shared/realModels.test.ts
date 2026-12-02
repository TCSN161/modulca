import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { fitScale, isRealModelPath, realGlbPath } from "./realModels";
import { ROOM_LAYOUTS, modelFrame } from "../../layouts";

// 3.11 real-size models, bbox in model frame (x = width, y = height, z = depth)
const REAL = {
  "Double Bed": new THREE.Vector3(1.4, 0.95, 2.0),
  Nightstand: new THREE.Vector3(0.45, 0.5, 0.4),
  Wardrobe: new THREE.Vector3(0.8, 2.2, 0.51),
};

// 3.15: house module types only; annex rooms (5.12) are checked in furnitureVariants.annex.test.ts
const HOUSE_TYPES = ["bathroom", "bedroom", "hallway", "kitchen", "living", "office", "storage", "terrace"];

describe("3.11 realModels", () => {
  it("bedroom/rest slots take the real models at uniform scale 1", () => {
    const rest = ROOM_LAYOUTS.find((r) => r.moduleType === "bedroom")!.presets.find((p) => p.id === "rest")!;
    for (const [label, size] of Object.entries(REAL)) {
      const item = rest.furniture.find((f) => f.label === label)!;
      const f = modelFrame(item);
      expect(fitScale(size, f.modelW, item.height, f.modelD)).toEqual([1, 1, 1]);
    }
  });

  it("kit-sized models keep the per-axis fit", () => {
    expect(fitScale(new THREE.Vector3(0.96, 0.38, 1.13), 1.4, 0.5, 2.0)).toEqual([1.4 / 0.96, 0.5 / 0.38, 2.0 / 1.13]);
  });

  it("is on by default, exact-label only, opt-out with mca-real3d=0", () => {
    localStorage.removeItem("mca-real3d");
    expect(realGlbPath("Double Bed")).toBe("/models/real/bed-double-140.glb");
    expect(realGlbPath("Hall Wardrobe")).toBeNull();
    localStorage.setItem("mca-real3d", "0");
    expect(realGlbPath("Double Bed")).toBeNull();
    localStorage.removeItem("mca-real3d");
    expect(isRealModelPath("/models/real/wardrobe-80.glb")).toBe(true);
    expect(isRealModelPath("/models/bedDouble.glb")).toBe(false);
  });

  it("3.11b: every fridge / washer / bookshelf slot gets a real model that fits", () => {
    localStorage.removeItem("mca-real3d");
    const hits: string[] = [];
    for (const room of ROOM_LAYOUTS.filter((r) => HOUSE_TYPES.includes(r.moduleType))) for (const p of room.presets) for (const item of p.furniture) {
      if (!["fridge", "washer", "bookshelf"].includes(item.label.toLowerCase())) continue;
      const f = modelFrame(item);
      const path = realGlbPath(item.label, f.modelW, f.modelD);
      expect(path, `${room.moduleType}/${p.id}/${item.id}`).not.toBeNull();
      hits.push(path!);
    }
    expect(new Set(hits)).toEqual(new Set(["/models/real/fridge-60.glb", "/models/real/washer-60.glb", "/models/real/bookshelf-100.glb", "/models/real/bookshelf-160.glb"]));
    expect(realGlbPath("Bookshelf", 2.0, 0.5)).toBeNull(); // no size fits → old path
  });
});
