/**
 * A2 (Costin, 8 Dec 2026): small high window ("window-high", bathroom),
 * 60 × 40 cm, centred, head 2.10 m (sill 1.70) or just under a lower ceiling.
 * Returns the boxes of the wall; each 3D view draws them with its own
 * WallSegment / GlassPane (module3d.tsx, visualize/scene/WallBuilder.tsx).
 */
export const HIGH_WINDOW_M = { width: 0.6, height: 0.4, head: 2.1 };

/** Sill and head above the floor, m, under a wall (clear height) of `wallHeight`. */
export function highWindowSpan(wallHeight: number): { sill: number; head: number } {
  const head = Math.min(HIGH_WINDOW_M.head, wallHeight - 0.1);
  return { sill: head - HIGH_WINDOW_M.height, head };
}

export interface WallBox {
  kind: "wall" | "glass";
  key: string;
  position: [number, number, number];
  size: [number, number, number];
}

export function highWindowBoxes(
  key: string,
  pos: [number, number, number],
  fullSize: [number, number, number],
  isHorizontal: boolean,
  wallHeight: number,
): WallBox[] {
  const len = isHorizontal ? fullSize[0] : fullSize[2];
  const wt = isHorizontal ? fullSize[2] : fullSize[0];
  const { sill, head: top } = highWindowSpan(wallHeight);
  const h = HIGH_WINDOW_M.height;
  const w = Math.min(HIGH_WINDOW_M.width, len * 0.8);
  const pillar = (len - w) / 2;
  // along = offset along the wall from its centre; size given as (along, height, across)
  const box = (kind: WallBox["kind"], k: string, along: number, y: number, a: number, hh: number, across: number): WallBox => ({
    kind,
    key: `${key}-${k}`,
    position: isHorizontal ? [pos[0] + along, y, pos[2]] : [pos[0], y, pos[2] + along],
    size: isHorizontal ? [a, hh, across] : [across, hh, a],
  });
  return [
    box("wall", "bot", 0, sill / 2, len, sill, wt),
    box("wall", "pl", -len / 2 + pillar / 2, sill + h / 2, pillar, h, wt),
    box("wall", "pr", len / 2 - pillar / 2, sill + h / 2, pillar, h, wt),
    box("glass", "glass", 0, sill + h / 2, w, h, wt * 0.5),
    box("wall", "top", 0, top + (wallHeight - top) / 2, len, wallHeight - top, wt),
  ];
}
