/**
 * Which quarter turn suits this module's walls best, according to the layout
 * rules (tall pieces on solid walls, door zone free, clear paths). A
 * suggestion only: nothing here writes to the store.
 */
import { checkLayout } from "./check";
import { moduleCheckInput, type ModuleLike } from "./adapt";
import { LAYOUT_ROTATIONS, addRotation, normalizeRotation, type LayoutRotation } from "../layoutRotation";
import type { Severity } from "./types";

const WEIGHT: Record<Severity, number> = { block: 100, warn: 10, recommend: 1 };

/** Weighted rule findings; one per rule + items (two windows count once). 0 = clean. */
export function layoutPenalty(mod: ModuleLike): number {
  const { room, items } = moduleCheckInput(mod);
  const worst = new Map<string, number>();
  for (const v of checkLayout(room, items)) {
    const key = `${v.ruleId}|${v.items.join(",")}`;
    worst.set(key, Math.max(worst.get(key) ?? 0, WEIGHT[v.severity]));
  }
  return [...worst.values()].reduce((sum, w) => sum + w, 0);
}

/**
 * The rotation that scores strictly better than the current one, or null.
 * Ties go to the first one reached by turning clockwise.
 */
export function suggestRotation(mod: ModuleLike): LayoutRotation | null {
  const current = normalizeRotation(mod.layoutRotation);
  let best: LayoutRotation | null = null;
  let bestPenalty = layoutPenalty(mod);
  for (const step of LAYOUT_ROTATIONS.slice(1)) {
    const rotation = addRotation(current, step);
    const penalty = layoutPenalty({ ...mod, layoutRotation: rotation });
    if (penalty < bestPenalty) {
      best = rotation;
      bestPenalty = penalty;
    }
  }
  return best;
}
