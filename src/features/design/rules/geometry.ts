/**
 * Pure geometry helpers for the layout checker (cm, axis-aligned).
 */
import type { Dir, Opening, RuleItem, Vec2 } from "./types";

export interface Rect { x0: number; x1: number; z0: number; z1: number }

/** One polygon side with its inward normal and the room-facing wall line. */
export interface Side {
  index: number;
  a: Vec2;
  b: Vec2;
  axis: "x" | "z";      // axis the side runs along
  /** Fixed coordinate of the side (z for an x-running side, x otherwise). */
  at: number;
  lo: number; hi: number; // extent along `axis`
  /** Direction pointing into the room. */
  inward: Dir;
}

export const overlap1D = (a0: number, a1: number, b0: number, b1: number) =>
  Math.min(a1, b1) - Math.max(a0, b0);

export function rectOverlap(a: Rect, b: Rect): { dx: number; dz: number } {
  return { dx: overlap1D(a.x0, a.x1, b.x0, b.x1), dz: overlap1D(a.z0, a.z1, b.z0, b.z1) };
}

/** Ray-casting point-in-polygon; points on the boundary count as inside. */
export function pointInPolygon(p: Vec2, poly: Vec2[]): boolean {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const onX = a.z === b.z && p.z === a.z && p.x >= Math.min(a.x, b.x) && p.x <= Math.max(a.x, b.x);
    const onZ = a.x === b.x && p.x === a.x && p.z >= Math.min(a.z, b.z) && p.z <= Math.max(a.z, b.z);
    if (onX || onZ) return true;
  }
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.z > p.z) !== (b.z > p.z) && p.x < ((b.x - a.x) * (p.z - a.z)) / (b.z - a.z) + a.x) inside = !inside;
  }
  return inside;
}

/**
 * Rect fully inside a rectilinear polygon: corners inside, no polygon vertex strictly inside.
 * `sides` = getSides(poly) when the caller tests many rects (A2: GEN-05 grid).
 */
export function rectInPolygon(r: Rect, poly: Vec2[], sides?: Side[]): boolean {
  if (poly.length === 4) {
    // axis-aligned rectangle (one module, or 2 side by side): plain bounds
    const xs = poly.map((v) => v.x), zs = poly.map((v) => v.z);
    return r.x0 >= Math.min(...xs) && r.x1 <= Math.max(...xs) && r.z0 >= Math.min(...zs) && r.z1 <= Math.max(...zs);
  }
  const corners = [{ x: r.x0, z: r.z0 }, { x: r.x1, z: r.z0 }, { x: r.x0, z: r.z1 }, { x: r.x1, z: r.z1 }];
  if (!corners.every((c) => pointInPolygon(c, poly))) return false;
  if (poly.some((v) => v.x > r.x0 && v.x < r.x1 && v.z > r.z0 && v.z < r.z1)) return false;
  // Edges crossing the rect interior (concave notch between corners).
  return (sides ?? getSides(poly)).every((s) => {
    if (s.axis === "x") return !(s.at > r.z0 && s.at < r.z1 && overlap1D(s.lo, s.hi, r.x0, r.x1) > 0);
    return !(s.at > r.x0 && s.at < r.x1 && overlap1D(s.lo, s.hi, r.z0, r.z1) > 0);
  });
}

/**
 * 8.05: the parts of the bounding box outside a rectilinear polygon, as rects.
 * A rect in the bounding box is inside the polygon when it overlaps none of
 * them: same answer as rectInPolygon, much faster for the GEN-05 grid.
 */
export function outsideRects(poly: Vec2[]): Rect[] {
  const xs = [...new Set(poly.map((v) => v.x))].sort((a, b) => a - b);
  const zs = [...new Set(poly.map((v) => v.z))].sort((a, b) => a - b);
  const out: Rect[] = [];
  for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < zs.length - 1; k++) {
    if (!pointInPolygon({ x: (xs[i] + xs[i + 1]) / 2, z: (zs[k] + zs[k + 1]) / 2 }, poly)) {
      out.push({ x0: xs[i], x1: xs[i + 1], z0: zs[k], z1: zs[k + 1] });
    }
  }
  return out;
}

export function getSides(poly: Vec2[]): Side[] {
  return poly.map((a, index) => {
    const b = poly[(index + 1) % poly.length];
    const axis: "x" | "z" = a.z === b.z ? "x" : "z";
    const at = axis === "x" ? a.z : a.x;
    const lo = axis === "x" ? Math.min(a.x, b.x) : Math.min(a.z, b.z);
    const hi = axis === "x" ? Math.max(a.x, b.x) : Math.max(a.z, b.z);
    const mid = (lo + hi) / 2;
    let inward: Dir;
    if (axis === "x") inward = pointInPolygon({ x: mid, z: at + 1 }, poly) && !onBoundary({ x: mid, z: at + 1 }, poly) ? "south" : "north";
    else inward = pointInPolygon({ x: at + 1, z: mid }, poly) && !onBoundary({ x: at + 1, z: mid }, poly) ? "east" : "west";
    return { index, a, b, axis, at, lo, hi, inward };
  });
}

function onBoundary(p: Vec2, poly: Vec2[]): boolean {
  return getSidesRaw(poly).some(([a, b]) =>
    (a.z === b.z && p.z === a.z && p.x >= Math.min(a.x, b.x) && p.x <= Math.max(a.x, b.x)) ||
    (a.x === b.x && p.x === a.x && p.z >= Math.min(a.z, b.z) && p.z <= Math.max(a.z, b.z)));
}
const getSidesRaw = (poly: Vec2[]) => poly.map((a, i) => [a, poly[(i + 1) % poly.length]] as const);

/** Opening span in room coordinates along its side's axis. */
export function openingSpan(o: Opening, side: Side): { lo: number; hi: number } {
  const start = side.axis === "x" ? side.a.x : side.a.z;
  const end = side.axis === "x" ? side.b.x : side.b.z;
  const sign = end >= start ? 1 : -1;
  const p = start + sign * o.from, q = start + sign * o.to;
  return { lo: Math.min(p, q), hi: Math.max(p, q) };
}

/** Rectangle reaching `depth` into the room from an opening (or a span of a side). */
export function zoneFromSide(side: Side, lo: number, hi: number, d0: number, d1: number): Rect {
  switch (side.inward) {
    case "south": return { x0: lo, x1: hi, z0: side.at + d0, z1: side.at + d1 };
    case "north": return { x0: lo, x1: hi, z0: side.at - d1, z1: side.at - d0 };
    case "east": return { x0: side.at + d0, x1: side.at + d1, z0: lo, z1: hi };
    case "west": return { x0: side.at - d1, x1: side.at - d0, z0: lo, z1: hi };
  }
}

export const opposite: Record<Dir, Dir> = { north: "south", south: "north", east: "west", west: "east" };

/** Face of an item on a given side: fixed coordinate + span. */
export function faceOf(it: Rect, dir: Dir): { at: number; lo: number; hi: number; axis: "x" | "z" } {
  switch (dir) {
    case "north": return { at: it.z0, lo: it.x0, hi: it.x1, axis: "x" };
    case "south": return { at: it.z1, lo: it.x0, hi: it.x1, axis: "x" };
    case "west": return { at: it.x0, lo: it.z0, hi: it.z1, axis: "z" };
    case "east": return { at: it.x1, lo: it.z0, hi: it.z1, axis: "z" };
  }
}

const SIGN: Record<Dir, 1 | -1> = { north: -1, south: 1, west: -1, east: 1 };

/**
 * Free depth in front of the slice [lo, hi] of a face, looking `dir`:
 * nearest obstacle face or wall ahead. Obstacles that only touch the slice
 * edge are ignored. Returns 0 if blocked at the face.
 */
export function freeDepth(
  sides: Side[], at: number, lo: number, hi: number, dir: Dir, obstacles: Rect[],
): number {
  const s = SIGN[dir];
  const across: "x" | "z" = dir === "north" || dir === "south" ? "z" : "x";
  let best = Infinity;
  for (const o of obstacles) {
    const olo = across === "z" ? o.x0 : o.z0, ohi = across === "z" ? o.x1 : o.z1;
    if (overlap1D(lo, hi, olo, ohi) <= 1e-6) continue;
    const near = across === "z" ? (s > 0 ? o.z0 : o.z1) : (s > 0 ? o.x0 : o.x1);
    const far = across === "z" ? (s > 0 ? o.z1 : o.z0) : (s > 0 ? o.x1 : o.x0);
    const dNear = (near - at) * s, dFar = (far - at) * s;
    if (dFar <= 0) continue;           // entirely behind the face
    best = Math.min(best, Math.max(0, dNear));
  }
  for (const side of sides) {
    if (side.axis === across) continue; // parallel to the look direction
    if (overlap1D(lo, hi, side.lo, side.hi) <= 0) continue;
    const d = (side.at - at) * s;
    if (d >= -0.001) best = Math.min(best, Math.max(0, d));
  }
  return best === Infinity ? 0 : best;
}

/** Depth profile along a face in `step` cm slices. */
export function depthProfile(
  sides: Side[], face: { at: number; lo: number; hi: number }, dir: Dir, obstacles: Rect[], step = 1,
): number[] {
  const out: number[] = [];
  for (let t = face.lo; t < face.hi - 1e-6; t += step) {
    out.push(freeDepth(sides, face.at, t, Math.min(t + step, face.hi), dir, obstacles));
  }
  return out;
}

export const isFlat = (it: RuleItem, flatHeight: number) => it.base === 0 && it.top <= flatHeight;

export const longSides = (it: RuleItem): [Dir, Dir] =>
  it.front === "east" || it.front === "west" ? ["north", "south"] : ["west", "east"];

export const minSide = (it: Rect) => Math.min(it.x1 - it.x0, it.z1 - it.z0);
export const maxSide = (it: Rect) => Math.max(it.x1 - it.x0, it.z1 - it.z0);
