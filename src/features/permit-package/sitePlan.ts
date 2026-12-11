/**
 * 5.30 — plan de situație (site plan) data: the plot outline, the existing
 * house and the annex position, from the client dossier, plus the checks the
 * art. 299 sheet reads (distances to the property limits and to the house).
 *
 * Coordinates in metres, x → east, y → north, origin at the plot's
 * south-west corner (rectangle) or as the client typed the polygon points.
 * House and annex positions are their SOUTH-WEST corners. The annex keeps the
 * drawings' orientation (north up, gutter on the north side).
 * Missing data → an indicative layout, flagged so the sheet prints
 * "de completat de beneficiar". Pure: no React, no store.
 */
import type { Facing } from "@/features/design/layouts";
import { SUNK_PLAN } from "./sunkBase";
import { rowLength } from "@/features/design/sharedWalls";
import { buildUp } from "./drawings/geometry";
import type { PackageInputs } from "./types";

export type Pt = [number, number];
export interface Rect { x: number; y: number; w: number; d: number }

/** What the dossier stores (all optional). */
export interface SitePlanInput {
  /** Plot: a rectangle (width east–west × depth north–south, m) or a polygon (≥ 3 points). */
  plot?: { widthM: number; depthM: number } | { points: Pt[] };
  /** Side of the plot on the street (access). Default south. */
  streetSide?: Facing;
  /** Existing house footprint (south-west corner + size, m). */
  house?: Rect;
  /** Annex south-west corner on the plot, m. */
  annex?: { x: number; y: number };
}

/** Rules adopted in the package (draft, to be checked against the PUG / RLU). */
export const MIN_BOUNDARY_M = 2.0;
/** Codul civil art. 612: absolute minimum to the boundary without the neighbour's consent. */
export const CIVIL_CODE_MIN_M = 0.6;
export const DOWNPIPE_MIN_M = 1.0;
export const SOAKAWAY_MIN_M = 3.0;
const DEFAULT_PLOT = { widthM: 20, depthM: 40 };

const num = (v: unknown, min: number, max: number): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 100) / 100 : null;
};
const SIDES: Facing[] = ["north", "south", "east", "west"];

/** Clean untrusted input (localStorage, database, form) into a site plan; undefined when empty. */
export function normalizeSitePlan(raw: unknown): SitePlanInput | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  const out: SitePlanInput = {};
  const plot = o.plot as Record<string, unknown> | undefined;
  if (plot && Array.isArray(plot.points)) {
    const pts = (plot.points as unknown[])
      .map((p) => (Array.isArray(p) ? [num(p[0], -5000, 5000), num(p[1], -5000, 5000)] : [null, null]))
      .filter((p): p is Pt => p[0] !== null && p[1] !== null)
      .slice(0, 40);
    if (pts.length >= 3 && Math.abs(polygonArea(pts)) > 1) out.plot = { points: pts };
  } else if (plot) {
    const w = num(plot.widthM, 3, 2000), d = num(plot.depthM, 3, 2000);
    if (w && d) out.plot = { widthM: w, depthM: d };
  }
  if (SIDES.includes(o.streetSide as Facing)) out.streetSide = o.streetSide as Facing;
  const h = o.house as Record<string, unknown> | undefined;
  if (h) {
    const x = num(h.x, -2000, 2000), y = num(h.y, -2000, 2000), w = num(h.w, 2, 200), d = num(h.d, 2, 200);
    if (x !== null && y !== null && w && d) out.house = { x, y, w, d };
  }
  const a = o.annex as Record<string, unknown> | undefined;
  if (a) {
    const x = num(a.x, -2000, 2000), y = num(a.y, -2000, 2000);
    if (x !== null && y !== null) out.annex = { x, y };
  }
  return Object.keys(out).length ? out : undefined;
}

/** Text "0,0; 20,0; 20,40; 0,40" ⇄ points (the form's polygon field). */
export function parsePoints(text: string): Pt[] {
  return text.split(";").map((p) => p.trim()).filter(Boolean).map((p) => {
    // "24 0" or "24,5 0" (space between, comma decimals) or "24,0" (comma between).
    const parts = /\s/.test(p) ? p.split(/\s+/).map((v) => v.replace(",", ".")) : p.split(",");
    return [Number(parts[0]), Number(parts[1])] as Pt;
  }).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
}

export const formatPoints = (pts: Pt[]) => pts.map(([x, y]) => `${x} ${y}`).join("; ");

// ── geometry ──────────────────────────────────────────────────────────────

/** Signed shoelace area, m² (positive counter-clockwise). */
export function polygonArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}

export function pointInPolygon([x, y]: Pt, pts: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function pointSegment([px, py]: Pt, [ax, ay]: Pt, [bx, by]: Pt): number {
  const dx = bx - ax, dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

function segmentSegment(a: Pt, b: Pt, c: Pt, d: Pt): number {
  if (segmentsCross(a, b, c, d)) return 0;
  return Math.min(pointSegment(a, c, d), pointSegment(b, c, d), pointSegment(c, a, b), pointSegment(d, a, b));
}

export const rectPoints = (r: Rect): Pt[] => [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.d], [r.x, r.y + r.d]];
const edges = (pts: Pt[]): [Pt, Pt][] => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);

/** Shortest distance from a rectangle to the plot outline; negative when it leaves the plot. */
export function rectToBoundary(r: Rect, plot: Pt[]): number {
  const corners = rectPoints(r);
  let min = Infinity;
  for (const [a, b] of edges(corners)) for (const [c, d] of edges(plot)) min = Math.min(min, segmentSegment(a, b, c, d));
  const inside = corners.every((p) => pointInPolygon(p, plot));
  return inside ? min : -Math.max(min, 0.01);
}

/** Gap between two axis-aligned rectangles (0 when they touch or overlap) + the closest points. */
export function rectGap(a: Rect, b: Rect): { m: number; from: Pt; to: Pt } {
  const gx = Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w));
  const gy = Math.max(0, b.y - (a.y + a.d), a.y - (b.y + b.d));
  const span = (a0: number, a1: number, b0: number, b1: number): [number, number] => {
    if (b0 >= a1) return [a1, b0];
    if (a0 >= b1) return [a0, b1];
    const m = (Math.max(a0, b0) + Math.min(a1, b1)) / 2;
    return [m, m];
  };
  const [fx, tx] = span(a.x, a.x + a.w, b.x, b.x + b.w);
  const [fy, ty] = span(a.y, a.y + a.d, b.y, b.y + b.d);
  return { m: Math.hypot(gx, gy), from: [fx, fy], to: [tx, ty] };
}

/** First crossing of a ray from `p` along (dx, dy) with the plot outline, m (Infinity when none). */
export function rayToBoundary(p: Pt, dx: number, dy: number, plot: Pt[]): number {
  let best = Infinity;
  for (const [a, b] of edges(plot)) {
    const ex = b[0] - a[0], ey = b[1] - a[1];
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den;
    const u = ((a[0] - p[0]) * dy - (a[1] - p[1]) * dx) / den;
    if (t >= -1e-9 && u >= -1e-9 && u <= 1 + 1e-9) best = Math.min(best, t);
  }
  return best;
}

// ── resolved layout ───────────────────────────────────────────────────────

export interface SiteLayout {
  plot: Pt[];
  streetSide: Facing;
  house: Rect | null;
  annex: Rect;
  /** Gravel dish outline (sunk low module), else null. */
  dish: Rect | null;
  /** Downpipe discharge points on the own plot (north side, A-06). */
  downpipes: Pt[];
  /** Soakaway centre for the sunk drain (≥ 3 m from the annex), else null. */
  soakaway: Pt | null;
  /** Which parts were invented (drawn "indicativ — de completat de beneficiar"). */
  schematic: { plot: boolean; house: boolean; annex: boolean };
}

/** Plot outline from the input (rectangle → 4 corners counter-clockwise). */
export function plotPoints(inp?: SitePlanInput): Pt[] {
  const p = inp?.plot;
  if (p && "points" in p) return polygonArea(p.points) < 0 ? [...p.points].reverse() : p.points;
  const { widthM: w, depthM: d } = p ?? DEFAULT_PLOT;
  return [[0, 0], [w, 0], [w, d], [0, d]];
}

function bbox(pts: Pt[]) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/**
 * Indicative positions: house near the street, annex near the back corner,
 * 3 m inside the limits. Front / back follow the street side.
 */
function placeDefault(plot: Pt[], street: Facing, w: number, d: number, back: boolean, inset: number): Rect {
  const b = bbox(plot);
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  const front = 6;
  const r = (x: number, y: number): Rect => ({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, w, d });
  if (!back) {
    if (street === "south") return r(cx - w / 2, b.y0 + front);
    if (street === "north") return r(cx - w / 2, b.y1 - front - d);
    if (street === "west") return r(b.x0 + front, cy - d / 2);
    return r(b.x1 - front - w, cy - d / 2);
  }
  if (street === "south") return r(b.x0 + inset, b.y1 - inset - d);
  if (street === "north") return r(b.x0 + inset, b.y0 + inset);
  if (street === "west") return r(b.x1 - inset - w, b.y1 - inset - d);
  return r(b.x0 + inset, b.y1 - inset - d);
}

export interface AnnexFootprint { widthM: number; depthM: number; sunk: boolean; downpipes: number }

export function resolveSiteLayout(inp: SitePlanInput | undefined, fp: AnnexFootprint): SiteLayout {
  const plot = plotPoints(inp);
  const streetSide = inp?.streetSide ?? "south";
  const b = bbox(plot);
  const hw = Math.min(10, (b.x1 - b.x0) * 0.5), hd = Math.min(10, (b.y1 - b.y0) * 0.3);
  const house = inp?.house ?? (inp?.plot ? null : placeDefault(plot, streetSide, hw, hd, false, 0));
  const inset = fp.sunk ? 3.5 : 3;
  const annex: Rect = inp?.annex
    ? { x: inp.annex.x, y: inp.annex.y, w: fp.widthM, d: fp.depthM }
    : placeDefault(plot, streetSide, fp.widthM, fp.depthM, true, inset);
  const ov = SUNK_PLAN.overhang;
  const dish = fp.sunk ? { x: annex.x - ov, y: annex.y - ov, w: annex.w + 2 * ov, d: annex.d + 2 * ov } : null;
  // Gutter on the north edge (A-06): downpipe at the west end (and the east end when 2),
  // discharged 0,5 m north of the wall (beyond the gravel dish when sunk).
  const out = fp.sunk ? ov + 0.5 : 0.5;
  const ny = annex.y + annex.d + out;
  const downpipes: Pt[] = fp.downpipes === 2 ? [[annex.x + 0.15, ny], [annex.x + annex.w - 0.15, ny]] : [[annex.x + 0.15, ny]];
  // Soakaway: 3 m from the annex, on the side with the most room to the limit.
  let soakaway: Pt | null = null;
  if (fp.sunk) {
    const c: Pt = [annex.x + annex.w / 2, annex.y + annex.d / 2];
    const options = ([
      { p: [c[0], annex.y + annex.d + SOAKAWAY_MIN_M], dir: [0, 1] },
      { p: [c[0], annex.y - SOAKAWAY_MIN_M], dir: [0, -1] },
      { p: [annex.x + annex.w + SOAKAWAY_MIN_M, c[1]], dir: [1, 0] },
      { p: [annex.x - SOAKAWAY_MIN_M, c[1]], dir: [-1, 0] },
    ] as { p: Pt; dir: Pt }[]).map(({ p, dir }) => ({ p, room: pointInPolygon(p, plot) ? rayToBoundary(p, dir[0], dir[1], plot) : -1 }))
      .filter((o) => !house || rectGap({ x: o.p[0] - 0.5, y: o.p[1] - 0.5, w: 1, d: 1 }, house).m > 1);
    soakaway = options.sort((a, z) => z.room - a.room)[0]?.p ?? null;
  }
  return {
    plot, streetSide, house, annex, dish, downpipes, soakaway,
    schematic: { plot: !inp?.plot, house: !inp?.house, annex: !inp?.annex },
  };
}

// ── checks (feed the art. 299 sheet and the memoriu) ──────────────────────

export interface SiteChecks {
  plotAreaM2: number;
  /** Shortest annex ↔ property limit, m (negative = outside the plot). */
  boundaryM: number;
  /** Annex ↔ house, m (null without a house). */
  houseM: number | null;
  /** Shortest downpipe discharge ↔ limit, m. */
  downpipeM: number;
  /** Soakaway ↔ annex and ↔ limit, m (sunk only). */
  soakawayM: number | null;
  soakawayBoundaryM: number | null;
  /** True when the positions come from the client (not the indicative layout). */
  measured: boolean;
}

export function siteChecks(l: SiteLayout): SiteChecks {
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const ptToLimit = (p: Pt) => (pointInPolygon(p, l.plot) ? Math.min(...edges(l.plot).map(([a, b]) => pointSegment(p, a, b))) : -0.01);
  return {
    plotAreaM2: r2(Math.abs(polygonArea(l.plot))),
    boundaryM: r2(rectToBoundary(l.annex, l.plot)),
    houseM: l.house ? r2(rectGap(l.annex, l.house).m) : null,
    downpipeM: r2(Math.min(...l.downpipes.map(ptToLimit))),
    soakawayM: l.soakaway ? r2(rectGap(l.annex, { x: l.soakaway[0], y: l.soakaway[1], w: 0, d: 0 }).m) : null,
    soakawayBoundaryM: l.soakaway ? r2(ptToLimit(l.soakaway)) : null,
    measured: !l.schematic.plot && !l.schematic.annex,
  };
}

// ── from the package inputs ───────────────────────────────────────────────

/** Layout of a package: annex footprint from the project grid (bounding box of the modules). */
export function siteLayoutFor(inp: Pick<PackageInputs, "project" | "sitePlan">): SiteLayout {
  const p = inp.project;
  // 5.33e: n × 2.75 + 0.25 (one shared wall between modules); one module 3.00.
  const w = rowLength(p.gridCols);
  return resolveSiteLayout(inp.sitePlan, { widthM: w, depthM: rowLength(p.gridRows), sunk: buildUp(p).sunk, downpipes: w > 6 ? 2 : 1 });
}

/** Measured checks, or null when the client has not placed the plot and the annex yet. */
export function measuredSiteChecks(inp: Pick<PackageInputs, "project" | "sitePlan">): SiteChecks | null {
  if (!inp.sitePlan) return null;
  const c = siteChecks(siteLayoutFor(inp));
  return c.measured ? c : null;
}

/** 5.30: distances and plot area measured on the site plan (A-00) copied into the site / client data (memoriu). */
export function applySiteChecks(inp: PackageInputs): PackageInputs {
  const sc = measuredSiteChecks(inp);
  if (!sc) return inp;
  return {
    ...inp,
    site: { ...inp.site, distanceToBoundaryM: sc.boundaryM, ...(sc.houseM !== null ? { distanceToHouseM: sc.houseM } : {}) },
    client: { ...inp.client, plotAreaM2: inp.client.plotAreaM2 ?? sc.plotAreaM2 },
  };
}
