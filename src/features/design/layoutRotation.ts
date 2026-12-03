/**
 * Whole-room layout rotation (0 / 90 / 180 / 270°, clockwise seen from above).
 *
 * Non-destructive: presets and the stored furniture overrides stay in the
 * preset's own (0°) frame. `getModuleLayout()` is the ONE place that turns them
 * into what the user sees; every view and the rules check read through it.
 *
 * Only the furniture turns, around the interior centre. Walls, doors and
 * windows are not touched, so this does not depend on the wall build-up.
 */
import {
  INTERIOR_MIN, INTERIOR_MAX, getPreset, getPresetsForType,
  type Facing, type FurnitureItem, type LayoutPreset,
} from "./layouts";
import type { FurnitureOverride } from "./store";

export type LayoutRotation = 0 | 90 | 180 | 270;
export const LAYOUT_ROTATIONS: LayoutRotation[] = [0, 90, 180, 270];

/** x + x' = 2 × centre of the room (module frame, metres). */
const SPAN = INTERIOR_MIN + INTERIOR_MAX;
/** Same bounds the renderers accept for a stored position. */
const POS_MIN = -0.5;
const POS_MAX = 3.5;

/** Clockwise from above (x east, z south): north → east → south → west. */
const CLOCKWISE: Facing[] = ["north", "east", "south", "west"];

/** Anything stored that is not a quarter turn counts as 0 (old projects). */
export function normalizeRotation(value: unknown): LayoutRotation {
  return LAYOUT_ROTATIONS.includes(value as LayoutRotation) ? (value as LayoutRotation) : 0;
}

export function addRotation(a: LayoutRotation, b: LayoutRotation): LayoutRotation {
  return ((a + b) % 360) as LayoutRotation;
}

export function rotateSide(side: Facing, rotation: LayoutRotation): Facing {
  return CLOCKWISE[(CLOCKWISE.indexOf(side) + rotation / 90) % 4];
}

const tidy = (n: number) => Math.round(n * 1e6) / 1e6;

interface Box { x: number; z: number; width: number; depth: number }

function rotateBox({ x, z, width, depth }: Box, rotation: LayoutRotation): Box {
  switch (rotation) {
    case 90: return { x: tidy(SPAN - z - depth), z: x, width: depth, depth: width };
    case 180: return { x: tidy(SPAN - x - width), z: tidy(SPAN - z - depth), width, depth };
    case 270: return { x: z, z: tidy(SPAN - x - width), width: depth, depth: width };
    default: return { x, z, width, depth };
  }
}

export function rotateItem(item: FurnitureItem, rotation: LayoutRotation): FurnitureItem {
  if (!rotation) return item;
  return { ...item, ...rotateBox(item, rotation), facing: rotateSide(item.facing ?? "south", rotation) };
}

/** The preset turned around the room centre. 0° returns the preset itself. */
export function rotatePreset(preset: LayoutPreset, rotation: LayoutRotation): LayoutPreset {
  if (!rotation) return preset;
  return {
    ...preset,
    furniture: preset.furniture.map((f) => rotateItem(f, rotation)),
    ...(preset.needsSolidWall
      ? { needsSolidWall: preset.needsSolidWall.map((d) => rotateSide(d, rotation)) }
      : {}),
    doorSide: rotateSide(preset.doorSide ?? "south", rotation),
  };
}

const validPos = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= POS_MIN && v <= POS_MAX;

/**
 * Turn a user move made on `item` (footprint before the move) by `rotation`.
 * Position is the footprint's NW corner, so it depends on the footprint size.
 * Colour and the extra spin (relative to `facing`) do not change.
 */
export function rotateOverride(
  override: FurnitureOverride,
  item: FurnitureItem,
  rotation: LayoutRotation,
): FurnitureOverride {
  if (!rotation) return override;
  const { x, z, ...rest } = override;
  if (!validPos(x) && !validPos(z)) return rest;
  const box = rotateBox(
    { x: validPos(x) ? x : item.x, z: validPos(z) ? z : item.z, width: item.width, depth: item.depth },
    rotation,
  );
  return { ...rest, x: box.x, z: box.z };
}

/** A move made in the rotated room → the preset frame it is stored in. */
export function toPresetFrame(
  override: FurnitureOverride,
  presetItem: FurnitureItem,
  rotation: LayoutRotation,
  stored?: FurnitureOverride,
): FurnitureOverride {
  if (!rotation) return override;
  const shown = rotateItem(presetItem, rotation);
  const moved = override.x !== undefined || override.z !== undefined;
  // A partial move (x only) keeps the other axis where the user sees it now
  const current = moved && stored ? rotateOverride(stored, presetItem, rotation) : {};
  const full = moved ? { x: current.x ?? shown.x, z: current.z ?? shown.z, ...override } : override;
  return rotateOverride(full, shown, ((360 - rotation) % 360) as LayoutRotation);
}

/** What getModuleLayout needs from a store ModuleConfig. */
export interface LayoutModule {
  moduleType: string;
  layoutPreset: string;
  layoutRotation?: LayoutRotation;
  furnitureOverrides?: Record<string, Record<string, FurnitureOverride>>;
}

export interface ModuleLayout {
  /** Active preset, rotated. Undefined only for a type without presets. */
  preset: LayoutPreset | undefined;
  furniture: FurnitureItem[];
  /** User moves / colours, rotated with the room. */
  overrides: Record<string, FurnitureOverride>;
  rotation: LayoutRotation;
}

/** The module's furniture as it stands in the room. */
export function getModuleLayout(mod: LayoutModule): ModuleLayout {
  const base = getPreset(mod.moduleType, mod.layoutPreset) ?? getPresetsForType(mod.moduleType)[0];
  const rotation = normalizeRotation(mod.layoutRotation);
  const stored = mod.furnitureOverrides?.[mod.layoutPreset] ?? {};
  const preset = base && rotatePreset(base, rotation);
  let overrides = stored;
  if (rotation && base) {
    overrides = Object.fromEntries(
      Object.entries(stored).map(([id, ov]) => {
        const item = base.furniture.find((f) => f.id === id);
        return [id, item ? rotateOverride(ov, item, rotation) : ov];
      }),
    );
  }
  return { preset, furniture: preset?.furniture ?? [], overrides, rotation };
}
