/**
 * 8.04 — exterior framing for the Express img2img base image.
 *
 * Chat 5's `computeCameraPose("exterior")` stands at span × 1.3 + 4 m, which
 * leaves wide L / U houses small in a 16:9 frame (NEXT-8 "not verified").
 * Express keeps the same eye height, view direction and target, and walks the
 * camera in until the house's bounding box just fits the frame. Pure (three's
 * math only), so it is unit-tested without WebGL.
 */
import { PerspectiveCamera, Vector3 } from "three";
import { EYE_HEIGHT, type CameraPose } from "@/features/design/components/render/cameraPresets";
import type { HouseBounds } from "@/features/design/components/viewer/houseModel";

/** Same view direction as the Chat 5 exterior preset (x 0.75, z 0.55). */
const DIR = (() => {
  const l = Math.hypot(0.75, 0.55);
  return { x: 0.75 / l, z: 0.55 / l };
})();
const TARGET_Y = 1.3;
/** Fraction of the half-frame the house may fill (0.86 = a little air on each side). */
const MARGIN = 0.86;
const STEP_M = 0.1;

function corners(b: HouseBounds): Vector3[] {
  const out: Vector3[] = [];
  for (const x of [b.minX, b.maxX]) for (const y of [b.minY, b.maxY]) for (const z of [b.minZ, b.maxZ]) out.push(new Vector3(x, y, z));
  return out;
}

/** Horizontal distance from the house centre at which the whole box fits, plus the pose. */
export function fitExteriorPose(b: HouseBounds, vfovDeg: number, aspect: number): CameraPose & { distance: number } {
  const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
  const cam = new PerspectiveCamera(vfovDeg, aspect, 0.05, 1000);
  const pts = corners(b);
  const half = Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ) / 2;
  const fits = (d: number) => {
    cam.position.set(cx + DIR.x * d, EYE_HEIGHT, cz + DIR.z * d);
    cam.lookAt(cx, TARGET_Y, cz);
    cam.updateMatrixWorld();
    return pts.every((p) => {
      const v = p.clone().project(cam);
      return v.z > -1 && v.z < 1 && Math.abs(v.x) <= MARGIN && Math.abs(v.y) <= MARGIN;
    });
  };
  let d = half + 1; // never inside the box
  while (!fits(d) && d < 500) d += STEP_M;
  return {
    position: [cx + DIR.x * d, EYE_HEIGHT, cz + DIR.z * d],
    target: [cx, TARGET_Y, cz],
    firstPerson: false,
    distance: d,
  };
}
