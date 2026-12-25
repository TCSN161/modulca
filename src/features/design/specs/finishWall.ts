/**
 * Price level → wall type (Costin, 26 Dec 2026): each finish level has its own
 * wall. Basic = seasonal, Standard = all-year (25 cm), Premium = 30 cm.
 * Prices are not derived from the wall; they stay in FINISH_LEVELS.
 */
import type { FinishLevelId } from "../store";
import { tierBuildUp, type TierId } from "./tierBuildUps";

export const FINISH_WALL: Record<FinishLevelId, TierId> = { basic: "T2", standard: "T3", premium: "T4" };

/** Wall of a price level; an unknown level gets the Standard one. */
export const wallTierOf = (finish: string): TierId => FINISH_WALL[finish as FinishLevelId] ?? FINISH_WALL.standard;

/** Wall thickness of a tier in cm, to half a centimetre: 19.5 · 25 · 30. */
export const wallCm = (tier: TierId): number =>
  Math.round(tierBuildUp(tier).wall.reduce((s, l) => s + (l.mm ?? 0), 0) / 5) / 2;
