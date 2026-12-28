/**
 * 5.20 E3: walking through the house, no Three.js. Walls stop you where they
 * stand (window sills too); door openings, open and shared sides let you pass.
 * Tall furniture stops you as well; low pieces you look down on, so a 2.5 m
 * room never traps you.
 */
import { getModuleLayout } from "../../layoutRotation";
import { isInnerDoor } from "../../halfBathLayouts";
import { M, planCaps, type ModuleInfo } from "./houseModel";

export const WALK_SPEED = 1.4; // m/s, an indoor pace
export const BODY_RADIUS = 0.2;
/** How far outside the house you may step back to look at it. */
const OUTSIDE = 4;

/** Forward (+1 / −1) and sideways (+1 right / −1 left), written by keys and buttons. */
export interface WalkInput { forward: number; strafe: number }

export interface Obstacle { x0: number; x1: number; z0: number; z1: number }

/** Furniture reaching above this (and starting below head height) is walked around. */
const TALL = 1.2;
const HEAD = 1.7;

function tallFurniture(h: ModuleInfo): Obstacle[] {
  const { furniture, overrides } = getModuleLayout(h.module);
  return furniture
    // an inner door is drawn open; you walk through it like through the other doors
    .filter((f) => !isInnerDoor(f.label) && (f.mountY ?? 0) < HEAD && (f.mountY ?? 0) + f.height > TALL)
    .map((f) => {
      const x = h.x + (overrides[f.id]?.x ?? f.x), z = h.z + (overrides[f.id]?.z ?? f.z);
      return { x0: x, x1: x + f.width, z0: z, z1: z + f.depth };
    });
}

export function walkObstacles(house: ModuleInfo[]): Obstacle[] {
  return house.flatMap((h) => [
    ...planCaps(h, 0.5).walls.map((w) => ({
      x0: h.x + w.p[0] - w.s[0] / 2, x1: h.x + w.p[0] + w.s[0] / 2,
      z0: h.z + w.p[2] - w.s[2] / 2, z1: h.z + w.p[2] + w.s[2] / 2,
    })),
    ...tallFurniture(h),
  ]);
}

/** How deep a body standing at (x, z) is inside an obstacle (≤ 0 = clear). */
const depth = (o: Obstacle, x: number, z: number) =>
  BODY_RADIUS - Math.hypot(x - Math.max(o.x0, Math.min(x, o.x1)), z - Math.max(o.z0, Math.min(z, o.z1)));

/**
 * Blocked = the step goes into a wall. Already touching one (spawn corner,
 * a design edit) never traps you: moving away or along it stays allowed.
 */
const blocked = (obstacles: Obstacle[], x: number, z: number, nx: number, nz: number) =>
  obstacles.some((o) => depth(o, nx, nz) > Math.max(0.001, depth(o, x, z) + 1e-9));

/** One step from (x, z): each axis on its own, so you slide along a wall. */
export function walkStep(
  obstacles: Obstacle[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  x: number, z: number, dx: number, dz: number,
): [number, number] {
  const clampX = (v: number) => Math.max(bounds.minX - OUTSIDE, Math.min(bounds.maxX + OUTSIDE, v));
  const clampZ = (v: number) => Math.max(bounds.minZ - OUTSIDE, Math.min(bounds.maxZ + OUTSIDE, v));
  const nx = blocked(obstacles, x, z, clampX(x + dx), z) ? x : clampX(x + dx);
  const nz = blocked(obstacles, nx, z, nx, clampZ(z + dz)) ? z : clampZ(z + dz);
  return [nx, nz];
}

/** The module you are standing in, if any. */
export function moduleAt(house: ModuleInfo[], x: number, z: number): ModuleInfo | undefined {
  return house.find((h) => x >= h.x && x < h.x + M && z >= h.z && z < h.z + M);
}

const KEYS: Record<string, [keyof WalkInput, number]> = {
  KeyW: ["forward", 1], ArrowUp: ["forward", 1],
  KeyS: ["forward", -1], ArrowDown: ["forward", -1],
  KeyD: ["strafe", 1], ArrowRight: ["strafe", 1],
  KeyA: ["strafe", -1], ArrowLeft: ["strafe", -1],
};

/** Input from the keys currently held; null for a key that does not walk. */
export function keyInput(code: string): [keyof WalkInput, number] | null {
  return KEYS[code] ?? null;
}

export function inputFromKeys(held: Iterable<string>): WalkInput {
  const out: WalkInput = { forward: 0, strafe: 0 };
  for (const code of held) {
    const k = KEYS[code];
    if (k) out[k[0]] = Math.max(-1, Math.min(1, out[k[0]] + k[1]));
  }
  return out;
}
