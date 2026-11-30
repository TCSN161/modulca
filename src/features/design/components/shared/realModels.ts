import * as THREE from "three";
import { LABEL_DEFAULT, variantsForLabel } from "./furnitureVariants";

/**
 * 3.11: real-size PBR furniture rebuilt in Blender (docs/research/blender-3d/3.11/).
 * These GLBs are modelled in metres at the bedroom/rest slot sizes, so they render at
 * uniform scale 1 instead of being stretched per axis like the ~½-size kit models.
 *
 * On by default since Costin OKed the before/after (28 Nov). `?real3d=0` turns it off
 * (remembered in localStorage), `?real3d=1` turns it back on. Exact labels only, so e.g. "Hall Wardrobe"
 * keeps its old path.
 * 3.11b: + fridge, washer, bookshelf (two widths). A label can have several sizes;
 * the one whose footprint fits the slot (±5 %) wins, else the old path / primitive.
 * 3.12: the models now live in the variant registry (furnitureVariants.ts, label → type →
 * variants): + beds 90/160, nightstands 40/55, dining tables for 2/4/6, chair, bar stool.
 */

const near = (a: number, b: number, tol = 0.05) => b > 0 && Math.abs(a - b) <= tol * b;

const STORAGE_KEY = "mca-real3d";

export function realModelsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const q = new URLSearchParams(window.location.search).get("real3d");
    if (q === "0") localStorage.setItem(STORAGE_KEY, "0");
    if (q === "1") localStorage.removeItem(STORAGE_KEY);
    return localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

/**
 * Real-size GLB for this label that fits a modelW × modelD slot, or null (opted
 * out / no real model / no size fits). Without a size: LABEL_DEFAULT (3.12).
 */
export function realGlbPath(label: string, w?: number, d?: number): string | null {
  const list = variantsForLabel(label);
  if (!list.length || !realModelsEnabled()) return null;
  if (w == null || d == null) {
    const def = LABEL_DEFAULT[label.toLowerCase()];
    return (list.find((m) => m.id === def) ?? list[0]).glb;
  }
  return list.find((m) => near(m.w, w) && near(m.d, d))?.glb ?? null;
}

/**
 * Scale for a model of bbox `size` placed in a w × h × d slot (model frame).
 * When the footprint is within ±tol of the slot the model is real size: keep
 * uniform scale 1 (its own height, e.g. a headboard above the mattress slot).
 * Otherwise the old per-axis fit.
 */
export function fitScale(size: THREE.Vector3, w: number, h: number, d: number, tol = 0.05): [number, number, number] {
  if (near(size.x, w, tol) && near(size.z, d, tol)) return [1, 1, 1];
  return [size.x > 0.001 ? w / size.x : 1, size.y > 0.001 ? h / size.y : 1, size.z > 0.001 ? d / size.z : 1];
}

/** Real models carry their own PBR materials: no preset colour tint. */
export function isRealModelPath(path: string): boolean {
  return path.startsWith("/models/real/");
}
