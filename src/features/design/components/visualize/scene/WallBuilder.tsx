"use client";

import type { ReactElement } from "react";
import type { WallConfigs, WallThicknessConfigs } from "../../../store";
import {
  MODULE_SIZE,
  WALL_HEIGHT,
  WALL_THICKNESS,
  DOOR_WIDTH,
  DOOR_HEIGHT,
  WINDOW_BOTTOM,
  WINDOW_TOP,
} from "./constants";
import { highWindowBoxes } from "../../shared/highWindow3d";

/** 5.12: per-module wall, door and window-head heights (m). */
export interface WallHeights { wall: number; door: number; windowTop: number }
export const STANDARD_HEIGHTS: WallHeights = { wall: WALL_HEIGHT, door: DOOR_HEIGHT, windowTop: WINDOW_TOP };

/* ------------------------------------------------------------------ */
/*  Wall segment                                                       */
/* ------------------------------------------------------------------ */

function WallSegment({
  position,
  size,
  color,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
}

function GlassPane({
  position,
  size,
}: {
  position: [number, number, number];
  size: [number, number, number];
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#8ec8e8" transparent opacity={0.35} roughness={0.1} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Build wall geometry based on wall type                             */
/* ------------------------------------------------------------------ */

function buildWall(
  key: string,
  pos: [number, number, number],
  fullSize: [number, number, number],
  wallType: string,
  wallColor: string,
  isHorizontal: boolean,
  hs: WallHeights = STANDARD_HEIGHTS,
): ReactElement[] {
  // 5.12: wall / door / window heights of this module (low variant = 1.90 m clear)
  const WALL_HEIGHT = hs.wall, HALF_HEIGHT = hs.wall / 2, DOOR_HEIGHT = hs.door, WINDOW_TOP = hs.windowTop;
  const walls: ReactElement[] = [];

  if (wallType === "none") return walls;
  if (wallType === "shared") return walls;

  // Derive wall thickness from fullSize (already set by caller)
  const wt = isHorizontal ? fullSize[2] : fullSize[0];

  if (wallType === "solid") {
    walls.push(<WallSegment key={key} position={pos} size={fullSize} color={wallColor} />);
    return walls;
  }

  // A2: small high window (bathroom), 60 × 40 cm under the window head
  if (wallType === "window-high") {
    for (const b of highWindowBoxes(key, pos, fullSize, isHorizontal, WALL_HEIGHT)) {
      walls.push(b.kind === "glass"
        ? <GlassPane key={b.key} position={b.position} size={b.size} />
        : <WallSegment key={b.key} position={b.position} size={b.size} color={wallColor} />);
    }
    return walls;
  }

  if (wallType === "window") {
    const wallLen = isHorizontal ? fullSize[0] : fullSize[2];
    const windowH = WINDOW_TOP - WINDOW_BOTTOM;

    if (isHorizontal) {
      walls.push(<WallSegment key={`${key}-bot`} position={[pos[0], WINDOW_BOTTOM / 2, pos[2]]} size={[wallLen, WINDOW_BOTTOM, wt]} color={wallColor} />);
      walls.push(<GlassPane key={`${key}-glass`} position={[pos[0], WINDOW_BOTTOM + windowH / 2, pos[2]]} size={[wallLen * 0.7, windowH, wt * 0.5]} />);
      const pillarW = wallLen * 0.15;
      walls.push(<WallSegment key={`${key}-pl`} position={[pos[0] - wallLen / 2 + pillarW / 2, WINDOW_BOTTOM + windowH / 2, pos[2]]} size={[pillarW, windowH, wt]} color={wallColor} />);
      walls.push(<WallSegment key={`${key}-pr`} position={[pos[0] + wallLen / 2 - pillarW / 2, WINDOW_BOTTOM + windowH / 2, pos[2]]} size={[pillarW, windowH, wt]} color={wallColor} />);
      const topH = WALL_HEIGHT - WINDOW_TOP;
      walls.push(<WallSegment key={`${key}-top`} position={[pos[0], WINDOW_TOP + topH / 2, pos[2]]} size={[wallLen, topH, wt]} color={wallColor} />);
    } else {
      walls.push(<WallSegment key={`${key}-bot`} position={[pos[0], WINDOW_BOTTOM / 2, pos[2]]} size={[wt, WINDOW_BOTTOM, wallLen]} color={wallColor} />);
      walls.push(<GlassPane key={`${key}-glass`} position={[pos[0], WINDOW_BOTTOM + windowH / 2, pos[2]]} size={[wt * 0.5, windowH, wallLen * 0.7]} />);
      const pillarD = wallLen * 0.15;
      walls.push(<WallSegment key={`${key}-pl`} position={[pos[0], WINDOW_BOTTOM + windowH / 2, pos[2] - wallLen / 2 + pillarD / 2]} size={[wt, windowH, pillarD]} color={wallColor} />);
      walls.push(<WallSegment key={`${key}-pr`} position={[pos[0], WINDOW_BOTTOM + windowH / 2, pos[2] + wallLen / 2 - pillarD / 2]} size={[wt, windowH, pillarD]} color={wallColor} />);
      const topH = WALL_HEIGHT - WINDOW_TOP;
      walls.push(<WallSegment key={`${key}-top`} position={[pos[0], WINDOW_TOP + topH / 2, pos[2]]} size={[wt, topH, wallLen]} color={wallColor} />);
    }
    return walls;
  }

  // "door"
  const wallLen = isHorizontal ? fullSize[0] : fullSize[2];
  const doorLeft = (wallLen - DOOR_WIDTH) / 2;
  const doorRight = doorLeft + DOOR_WIDTH;
  const rightWidth = wallLen - doorRight;
  const topHeight = WALL_HEIGHT - DOOR_HEIGHT;

  if (isHorizontal) {
    const baseX = pos[0] - wallLen / 2;
    const baseZ = pos[2];
    walls.push(<WallSegment key={`${key}-l`} position={[baseX + doorLeft / 2, HALF_HEIGHT, baseZ]} size={[doorLeft, WALL_HEIGHT, wt]} color={wallColor} />);
    walls.push(<WallSegment key={`${key}-r`} position={[baseX + doorRight + rightWidth / 2, HALF_HEIGHT, baseZ]} size={[rightWidth, WALL_HEIGHT, wt]} color={wallColor} />);
    walls.push(<WallSegment key={`${key}-t`} position={[pos[0], DOOR_HEIGHT + topHeight / 2, baseZ]} size={[DOOR_WIDTH, topHeight, wt]} color={wallColor} />);
  } else {
    const baseX = pos[0];
    const baseZ = pos[2] - wallLen / 2;
    walls.push(<WallSegment key={`${key}-l`} position={[baseX, HALF_HEIGHT, baseZ + doorLeft / 2]} size={[wt, WALL_HEIGHT, doorLeft]} color={wallColor} />);
    walls.push(<WallSegment key={`${key}-r`} position={[baseX, HALF_HEIGHT, baseZ + doorRight + rightWidth / 2]} size={[wt, WALL_HEIGHT, rightWidth]} color={wallColor} />);
    walls.push(<WallSegment key={`${key}-t`} position={[baseX, DOOR_HEIGHT + topHeight / 2, pos[2]]} size={[wt, topHeight, DOOR_WIDTH]} color={wallColor} />);
  }

  return walls;
}

/* ------------------------------------------------------------------ */
/*  Walls using wallConfigs                                            */
/* ------------------------------------------------------------------ */

export function Walls({ color, wallConfigs, wallThickness, heights = STANDARD_HEIGHTS }: { color: string; wallConfigs: WallConfigs; wallThickness?: WallThicknessConfigs; heights?: WallHeights }) {
  const walls: ReactElement[] = [];
  const WALL_HEIGHT = heights.wall, HALF_HEIGHT = heights.wall / 2;
  const wc = wallConfigs;

  // Per-wall thickness in meters (default 25cm)
  const tN = wallThickness ? wallThickness.north / 100 : WALL_THICKNESS;
  const tS = wallThickness ? wallThickness.south / 100 : WALL_THICKNESS;
  const tW = wallThickness ? wallThickness.west  / 100 : WALL_THICKNESS;
  const tE = wallThickness ? wallThickness.east  / 100 : WALL_THICKNESS;

  // North wall (z = 0, along X)
  walls.push(
    ...buildWall(
      "north", [MODULE_SIZE / 2, HALF_HEIGHT, tN / 2],
      [MODULE_SIZE, WALL_HEIGHT, tN],
      wc.north, color, true, heights,
    ),
  );

  // South wall (z = MODULE_SIZE, along X)
  walls.push(
    ...buildWall(
      "south", [MODULE_SIZE / 2, HALF_HEIGHT, MODULE_SIZE - tS / 2],
      [MODULE_SIZE, WALL_HEIGHT, tS],
      wc.south, color, true, heights,
    ),
  );

  // West wall (x = 0, along Z)
  walls.push(
    ...buildWall(
      "west", [tW / 2, HALF_HEIGHT, MODULE_SIZE / 2],
      [tW, WALL_HEIGHT, MODULE_SIZE],
      wc.west, color, false, heights,
    ),
  );

  // East wall (x = MODULE_SIZE, along Z)
  walls.push(
    ...buildWall(
      "east", [MODULE_SIZE - tE / 2, HALF_HEIGHT, MODULE_SIZE / 2],
      [tE, WALL_HEIGHT, MODULE_SIZE],
      wc.east, color, false, heights,
    ),
  );

  return <group>{walls}</group>;
}
