/**
 * 5.29: the door wall in 3D, from the door data (door.ts resolveDoor).
 * Pure numbers (like highWindow3d.ts): wall boxes around the opening, the
 * leaf (ajar, so the swing direction reads at a glance) and the floor swing
 * arc. Drawn by <DoorLeaf> (DoorLeaf.tsx) in every 3D view that builds walls
 * (module3d.tsx ModuleWalls, visualize/scene/WallBuilder.tsx Walls).
 *
 * World frame of one module: x west → east, z north → south, y up, metres.
 */
import type { Facing } from "../../layouts";
import { DOOR_WIDTH_M, INWARD, doorPlan, type Door } from "../../door";
import type { WallBox } from "./highWindow3d";

/** How far the 3D leaf stands open (the floor arc shows the full 90°). */
export const DOOR_LEAF_OPEN_RAD = Math.PI / 6;
export const DOOR_LEAF_THICK_M = 0.04;

export interface DoorLeaf3D {
  /** Leaf box centre, its Y rotation and size (width along the leaf, height, thickness). */
  position: [number, number, number];
  rotationY: number;
  size: [number, number, number];
  /** Floor arc (ringGeometry in the XY plane, laid flat with rotation.x = −π/2). */
  arc: { center: [number, number, number]; radius: number; thetaStart: number; thetaLength: number };
}

export interface DoorWall3D { boxes: WallBox[]; leaf: DoorLeaf3D }

/** World direction (dx, dz) → angle of a flat ring laid with rotation.x = −π/2. */
const ringAngle = (dx: number, dz: number) => Math.atan2(-dz, dx);

/**
 * Wall with the door opening. `pos` / `fullSize` = the whole wall box (centre,
 * size) as the wall builders pass it; the wall runs the full module length.
 */
export function doorWall3D(
  key: string,
  pos: [number, number, number],
  fullSize: [number, number, number],
  isHorizontal: boolean,
  side: Facing,
  door: Door,
  wallHeight: number,
  doorHeight: number,
): DoorWall3D {
  const len = isHorizontal ? fullSize[0] : fullSize[2];
  const wt = isHorizontal ? fullSize[2] : fullSize[0];
  const plan = doorPlan(side, door, DOOR_WIDTH_M, len);
  const start = (isHorizontal ? pos[0] : pos[2]) - len / 2; // world coordinate of the wall's low end
  const box = (k: string, a0: number, a1: number, y0: number, y1: number): WallBox => {
    const along = start + (a0 + a1) / 2, y = (y0 + y1) / 2;
    return {
      kind: "wall", key: `${key}-${k}`,
      position: isHorizontal ? [along, y, pos[2]] : [pos[0], y, along],
      size: isHorizontal ? [a1 - a0, y1 - y0, wt] : [wt, y1 - y0, a1 - a0],
    };
  };
  const boxes = [
    box("l", 0, plan.from, 0, wallHeight),
    box("r", plan.to, len, 0, wallHeight),
    box("t", plan.from, plan.to, doorHeight, wallHeight),
  ].filter((b) => b.size.every((s) => s > 1e-6));

  // Leaf: turns on the hinge jamb, at the wall face it opens towards
  const n = INWARD[side];
  const s = plan.inward ? n : { x: -n.x, z: -n.z }; // swing side
  const faceOff = wt / 2;
  const wallX = isHorizontal ? 0 : pos[0], wallZ = isHorizontal ? pos[2] : 0;
  const hingeAlong = start + plan.hinge;
  const hinge = {
    x: (isHorizontal ? hingeAlong : wallX) + s.x * faceOff,
    z: (isHorizontal ? wallZ : hingeAlong) + s.z * faceOff,
  };
  const toFree = Math.sign(plan.free - plan.hinge);
  const a = isHorizontal ? { x: toFree, z: 0 } : { x: 0, z: toFree }; // closed leaf direction
  const c = Math.cos(DOOR_LEAF_OPEN_RAD), si = Math.sin(DOOR_LEAF_OPEN_RAD);
  const dir = { x: a.x * c + s.x * si, z: a.z * c + s.z * si };
  const w = DOOR_WIDTH_M - 0.04, h = doorHeight - 0.02;
  const ta = ringAngle(a.x, a.z), ts = ringAngle(s.x, s.z);
  let d = ts - ta;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return {
    boxes,
    leaf: {
      position: [hinge.x + dir.x * (w / 2) + s.x * DOOR_LEAF_THICK_M / 2, h / 2 + 0.01, hinge.z + dir.z * (w / 2) + s.z * DOOR_LEAF_THICK_M / 2],
      rotationY: Math.atan2(-dir.z, dir.x),
      size: [w, h, DOOR_LEAF_THICK_M],
      arc: { center: [hinge.x, 0.006, hinge.z], radius: w, thetaStart: d >= 0 ? ta : ts, thetaLength: Math.abs(d) },
    },
  };
}
