/**
 * 5.20: camera per view. Perspective for exterior / interior / structure /
 * rooms, orthographic for the drawing-like views. Pure maths.
 */
import { getModuleLayout } from "../../layoutRotation";
import type { ModuleConfig } from "../../store";
import type { SavedView, SectionAxis, Side, ViewId } from "../../viewerPrefs";
import { EYE_HEIGHT, lookTarget } from "../render/cameraPresets";
import { freeSpot } from "../walkthrough/spawn";
import { moduleOrigin } from "../../sharedWalls";
import type { HouseBounds, ModuleInfo } from "./houseModel";

export interface CameraSpec {
  ortho: boolean;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  /** Orthographic: metres that must fit on screen (width, height). */
  fit: [number, number];
  rotate: "free" | "azimuth" | "look" | "none";
  /** A saved view replayed: the camera does not move. */
  locked?: boolean;
  /** Orthographic zoom as saved, with the canvas size it belongs to. */
  saved?: { zoom: number; size: [number, number] };
}

/** The camera of a saved view, on top of the default camera of that view type. */
export function savedCamera(base: CameraSpec, view: SavedView): CameraSpec {
  return {
    ...base,
    position: view.position,
    target: view.target,
    fov: view.fov ?? base.fov,
    locked: true,
    ...(view.zoom && view.size ? { saved: { zoom: view.zoom, size: view.size } } : {}),
  };
}

/** Same framing on a canvas of another size. */
export function zoomFor(spec: CameraSpec, width: number, height: number): number {
  return spec.saved
    ? spec.saved.zoom * Math.min(width / spec.saved.size[0], height / spec.saved.size[1])
    : orthoZoom(spec.fit, width, height);
}

/**
 * Where to stand in a room: the inner corner farthest from the tall furniture,
 * so the whole room is in front of you. Full corners → the free spot.
 */
export function roomEye(mod: ModuleConfig): [number, number] {
  const { furniture, overrides } = getModuleLayout(mod);
  const tall = furniture
    .filter((f) => (f.mountY ?? 0) + f.height > 1.35)
    .map((f) => ({ x: overrides[f.id]?.x ?? f.x, z: overrides[f.id]?.z ?? f.z, w: f.width, d: f.depth }));
  const { x: ox, z: oz } = moduleOrigin(mod.row, mod.col); // 5.33: 2.75 m pitch
  /** Distance from a point to the nearest tall piece. */
  const room = (x: number, z: number) =>
    Math.min(9, ...tall.map((b) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.z - z, 0, z - b.z - b.d))));
  const corners: [number, number][] = [[2.55, 2.55], [0.45, 2.55], [2.55, 0.45], [0.45, 0.45]];
  const [best, gap] = corners.map((c) => [c, room(...c)] as const).sort((a, b) => b[1] - a[1])[0];
  const free = freeSpot(mod);
  return gap >= 0.25 ? [ox + best[0], oz + best[1]] : [ox + free[0], oz + free[1]];
}

/** Polar angle of an isometric view (from the vertical axis). */
export const ISO_POLAR = Math.atan(Math.SQRT2);

export function cameraFor(
  view: ViewId,
  b: HouseBounds,
  opts: { side: Side; axis: SectionAxis; room?: ModuleInfo; portrait?: boolean },
): CameraSpec {
  const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
  const w = b.maxX - b.minX, d = b.maxZ - b.minZ, h = b.maxY - b.minY;
  const span = Math.max(w, d);
  const midY = (b.minY + b.maxY) / 2;
  const base = { fov: 35, fit: [w, d] as [number, number] };
  const far = 60;

  switch (view) {
    case "plan":
      // a hair south of straight down, so north stays at the top of the screen
      return { ...base, ortho: true, position: [cx, far, cz + 0.001], target: [cx, 0, cz], rotate: "none" };
    case "facade": {
      const from: Record<Side, [number, number, number]> = {
        north: [cx, midY, b.minZ - far], south: [cx, midY, b.maxZ + far],
        west: [b.minX - far, midY, cz], east: [b.maxX + far, midY, cz],
      };
      const across = opts.side === "north" || opts.side === "south" ? w : d;
      return { ...base, ortho: true, position: from[opts.side], target: [cx, midY, cz], fit: [across, h], rotate: "none" };
    }
    case "section":
      return opts.axis === "A"
        ? { ...base, ortho: true, position: [cx, midY, b.maxZ + far], target: [cx, midY, cz], fit: [w, h], rotate: "none" }
        : { ...base, ortho: true, position: [b.maxX + far, midY, cz], target: [cx, midY, cz], fit: [d, h], rotate: "none" };
    case "axo": {
      const k = far / Math.sqrt(3);
      return {
        ...base, ortho: true, position: [cx + k, midY + k, cz + k], target: [cx, midY, cz],
        fit: [(w + d) * 0.71, (w + d) * 0.41 + h], rotate: "azimuth",
      };
    }
    case "rooms": {
      const room = opts.room;
      if (!room) break;
      const mod: ModuleConfig = room.module;
      const [x, z] = roomEye(mod);
      const o = moduleOrigin(mod.row, mod.col);
      const [lx, lz] = [o.x + 1.5, o.z + 1.5];
      const floor = room.heights.floorTopM;
      const eye: [number, number, number] = [x, floor + EYE_HEIGHT, z];
      return {
        ...base, ortho: false, position: eye, target: lookTarget(eye, [lx, floor + 1, lz]),
        fov: opts.portrait ? 85 : 70, rotate: "look",
      };
    }
  }
  const dist = (span * 1.3 + 6) * (opts.portrait ? 1.6 : 1);
  const lift = view === "interior" ? 1 : 0.45;
  return {
    ...base, ortho: false, position: [cx + dist * 0.6, dist * lift, cz + dist * 0.7],
    target: [cx, view === "interior" ? 0.6 : 1.3, cz], rotate: "free",
  };
}

/** Pixels per metre so that `fit` (plus a margin) fills the canvas. */
export function orthoZoom(fit: [number, number], width: number, height: number): number {
  return Math.max(4, Math.min(width / (fit[0] * 1.15 + 1), height / (fit[1] * 1.15 + 1)));
}
