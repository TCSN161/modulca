import { describe, it, expect } from "vitest";
import { PerspectiveCamera, Vector3 } from "three";
import { computeCameraPose, focalToVerticalFov, PRESET_FOCAL_MM } from "@/features/design/components/render/cameraPresets";
import type { HouseBounds } from "@/features/design/components/viewer/houseModel";
import { GRID_PITCH_M, MODULE_OUTER_M } from "@/features/design/sharedWalls";
import { fitExteriorPose } from "./captureFraming";

const FOV = focalToVerticalFov(PRESET_FOCAL_MM.exterior);
const ASPECT = 1024 / 576;

/** Bounds of a rows × cols grid on the 2.75 m pitch, standard height. */
const grid = (rows: number, cols: number): HouseBounds => ({
  minX: 0, maxX: (cols - 1) * GRID_PITCH_M + MODULE_OUTER_M,
  minZ: 0, maxZ: (rows - 1) * GRID_PITCH_M + MODULE_OUTER_M,
  minY: 0, maxY: 3.3,
});

/** Projected x / y extent of the box's corners (NDC, -1..1). */
function extent(b: HouseBounds, pose: { position: number[]; target: number[] }) {
  const cam = new PerspectiveCamera(FOV, ASPECT, 0.05, 1000);
  cam.position.set(pose.position[0], pose.position[1], pose.position[2]);
  cam.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  cam.updateMatrixWorld();
  const xs: number[] = [], ys: number[] = [];
  for (const x of [b.minX, b.maxX]) for (const y of [b.minY, b.maxY]) for (const z of [b.minZ, b.maxZ]) {
    const v = new Vector3(x, y, z).project(cam);
    xs.push(v.x); ys.push(v.y);
  }
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

describe("fitExteriorPose (8.04)", () => {
  const shapes: [string, HouseBounds][] = [
    ["1 module", grid(1, 1)],
    ["line of 4", grid(1, 4)],
    ["L of 12 (4 × 4 box)", grid(4, 4)],
    ["wide U (3 × 6 box)", grid(3, 6)],
  ];

  for (const [name, b] of shapes) {
    it(`${name}: the whole house is in frame, at eye height`, () => {
      const pose = fitExteriorPose(b, FOV, ASPECT);
      const e = extent(b, pose);
      expect(e.minX).toBeGreaterThanOrEqual(-0.9);
      expect(e.maxX).toBeLessThanOrEqual(0.9);
      expect(e.minY).toBeGreaterThanOrEqual(-0.9);
      expect(e.maxY).toBeLessThanOrEqual(0.9);
      expect(pose.position[1]).toBeCloseTo(1.6);
      expect(pose.firstPerson).toBe(false);
    });
  }

  it("multi-module houses fill more of the frame than the Chat 5 preset", () => {
    for (const b of [grid(4, 4), grid(3, 6), grid(1, 4)]) {
      const fitted = extent(b, fitExteriorPose(b, FOV, ASPECT));
      const chat5 = extent(b, computeCameraPose("exterior", b));
      const w = (e: ReturnType<typeof extent>) => Math.max(e.maxX - e.minX, e.maxY - e.minY);
      expect(w(fitted)).toBeGreaterThan(w(chat5));
      expect(w(fitted)).toBeGreaterThan(1.2); // > 60% of the frame on its longer axis
    }
  });
});
