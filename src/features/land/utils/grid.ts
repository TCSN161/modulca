import type { LatLng, GridCell } from "../store";

const MODULE_SIZE_METERS = 3;

/**
 * Convert LatLng to local meter coordinates relative to a reference point.
 * This ensures rotation preserves 90-degree angles.
 */
function toMeters(point: LatLng, ref: LatLng): { x: number; y: number } {
  return {
    x: (point.lng - ref.lng) * 111320 * Math.cos((ref.lat * Math.PI) / 180),
    y: (point.lat - ref.lat) * 111320,
  };
}

/**
 * Convert local meter coordinates back to LatLng.
 */
function toLatLng(m: { x: number; y: number }, ref: LatLng): LatLng {
  return {
    lat: ref.lat + m.y / 111320,
    lng: ref.lng + m.x / (111320 * Math.cos((ref.lat * Math.PI) / 180)),
  };
}

/**
 * Rotate a point (in meters) around origin by angle (degrees).
 */
function rotateM(
  p: { x: number; y: number },
  angleDeg: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: p.x * cos - p.y * sin,
    y: p.x * sin + p.y * cos,
  };
}

/**
 * Check if a point is inside a polygon (both in meter coords).
 */
function pointInPolygonM(
  point: { x: number; y: number },
  polygon: { x: number; y: number }[]
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Get the center of a polygon.
 */
export function getPolygonCenter(polygon: LatLng[]): LatLng {
  const lat = polygon.reduce((sum, p) => sum + p.lat, 0) / polygon.length;
  const lng = polygon.reduce((sum, p) => sum + p.lng, 0) / polygon.length;
  return { lat, lng };
}

/** Rows of the grid-aligned bounding box (rotated meter space). */
function rowCount(rotatedPolyM: { x: number; y: number }[]): number {
  const ys = rotatedPolyM.map((p) => p.y);
  return Math.ceil((Math.max(...ys) - Math.min(...ys)) / MODULE_SIZE_METERS);
}

export function gridRowCount(polygon: LatLng[], rotationDeg: number): number {
  const center = getPolygonCenter(polygon);
  return rowCount(polygon.map((p) => rotateM(toMeters(p, center), -rotationDeg)));
}

/**
 * Generate a rotated 3x3m grid inside a polygon.
 *
 * Row 0 is the NORTHERNMOST row (rows grow southwards, columns eastwards), the
 * same way plans, 3D views and presets draw it. This file is the only place
 * that maps rows to geography.
 *
 * All rotation is done in a local meter-based coordinate system
 * so that squares maintain perfect 90-degree corners regardless
 * of latitude distortion.
 */
export function generateGrid(
  polygon: LatLng[],
  rotationDeg: number = 0
): {
  cells: GridCell[];
  center: LatLng;
} {
  if (polygon.length < 3) {
    return { cells: [], center: { lat: 0, lng: 0 } };
  }

  const center = getPolygonCenter(polygon);

  // Convert polygon to meter coords relative to center
  const polyM = polygon.map((p) => toMeters(p, center));

  // Rotate polygon into grid-aligned space (inverse rotation)
  const rotatedPolyM = polyM.map((p) => rotateM(p, -rotationDeg));

  // Bounding box in rotated meter space
  const minX = Math.min(...rotatedPolyM.map((p) => p.x));
  const maxX = Math.max(...rotatedPolyM.map((p) => p.x));
  const minY = Math.min(...rotatedPolyM.map((p) => p.y));

  const cols = Math.ceil((maxX - minX) / MODULE_SIZE_METERS);
  const rows = rowCount(rotatedPolyM);

  const cells: GridCell[] = [];

  for (let r = 0; r < rows; r++) {
    // grid lines stay anchored at the south edge; only the numbering starts north
    const fromSouth = rows - 1 - r;
    for (let c = 0; c < cols; c++) {
      // Cell center in rotated meter space
      const cx = minX + (c + 0.5) * MODULE_SIZE_METERS;
      const cy = minY + (fromSouth + 0.5) * MODULE_SIZE_METERS;
      if (pointInPolygonM({ x: cx, y: cy }, rotatedPolyM)) {
        cells.push({ row: r, col: c, moduleType: null });
      }
    }
  }

  return { cells, center };
}

/**
 * Get the 4 corners of a grid cell in LatLng (world coordinates).
 *
 * Process:
 * 1. Compute corners in rotated meter space (axis-aligned squares)
 * 2. Rotate back to world meter space
 * 3. Convert to LatLng
 *
 * Because we work in meters, squares stay perfectly square.
 */
export function getCellCorners(
  polygon: LatLng[],
  row: number,
  col: number,
  center: LatLng,
  rotationDeg: number
): [number, number][] {
  // Recompute bounding box origin (same as generateGrid)
  const polyM = polygon.map((p) => toMeters(p, center));
  const rotatedPolyM = polyM.map((p) => rotateM(p, -rotationDeg));
  const minX = Math.min(...rotatedPolyM.map((p) => p.x));
  const minY = Math.min(...rotatedPolyM.map((p) => p.y));

  const fromSouth = rowCount(rotatedPolyM) - 1 - row;

  // 4 corners of this cell in rotated (grid-aligned) meter space
  const corners = [
    { x: minX + col * MODULE_SIZE_METERS, y: minY + fromSouth * MODULE_SIZE_METERS },
    { x: minX + (col + 1) * MODULE_SIZE_METERS, y: minY + fromSouth * MODULE_SIZE_METERS },
    { x: minX + (col + 1) * MODULE_SIZE_METERS, y: minY + (fromSouth + 1) * MODULE_SIZE_METERS },
    { x: minX + col * MODULE_SIZE_METERS, y: minY + (fromSouth + 1) * MODULE_SIZE_METERS },
  ];

  // Rotate back to world meter coords, then convert to LatLng
  return corners.map((c) => {
    const world = rotateM(c, rotationDeg);
    const ll = toLatLng(world, center);
    return [ll.lat, ll.lng] as [number, number];
  });
}

/**
 * Cached version of getCellCorners that precomputes the bounding box origin.
 * Use this when rendering many cells to avoid recomputing for each cell.
 */
export function createCellCornersFn(
  polygon: LatLng[],
  center: LatLng,
  rotationDeg: number
): (row: number, col: number) => [number, number][] {
  const polyM = polygon.map((p) => toMeters(p, center));
  const rotatedPolyM = polyM.map((p) => rotateM(p, -rotationDeg));
  const minX = Math.min(...rotatedPolyM.map((p) => p.x));
  const minY = Math.min(...rotatedPolyM.map((p) => p.y));

  const rows = rowCount(rotatedPolyM);

  return (row: number, col: number) => {
    const fromSouth = rows - 1 - row;
    const corners = [
      { x: minX + col * MODULE_SIZE_METERS, y: minY + fromSouth * MODULE_SIZE_METERS },
      { x: minX + (col + 1) * MODULE_SIZE_METERS, y: minY + fromSouth * MODULE_SIZE_METERS },
      { x: minX + (col + 1) * MODULE_SIZE_METERS, y: minY + (fromSouth + 1) * MODULE_SIZE_METERS },
      { x: minX + col * MODULE_SIZE_METERS, y: minY + (fromSouth + 1) * MODULE_SIZE_METERS },
    ];

    return corners.map((c) => {
      const world = rotateM(c, rotationDeg);
      const ll = toLatLng(world, center);
      return [ll.lat, ll.lng] as [number, number];
    });
  };
}
