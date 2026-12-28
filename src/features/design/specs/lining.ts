/**
 * Inside lining of the walls (Costin, 26 Dec 2026): gypsum fibre board, painted,
 * or timber panelling on the same battens, chosen per room as its wall finish.
 * Only the inner board changes, so insulation and thickness stay the same;
 * ceilings stay gypsum fibre. Orientative: the engineer confirms where timber
 * is allowed (fire, wet areas).
 */
import type { ModuleConfig } from "../store";
import type { LocalText } from "../rules/types";
import { isOutdoor } from "../houseWalls";
import { tierBuildUp, type Layer, type TierId } from "./tierBuildUps";

export const TIMBER_LINING_ID = "timber-panelling";
export const LINING_MM = 12.5;

const TIMBER_LINING: Layer = {
  mm: LINING_MM, kind: "cladding",
  name: { ro: "Lambriu interior din lemn (EN 14915)", en: "Timber panelling inside (EN 14915)", nl: "Houten binnenbekleding (EN 14915)" },
};

export const LINING_NOTE: LocalText = {
  ro: "Nu în zona de duș și nici lângă plită sau sobă. De confirmat de inginer.",
  en: "Not in the shower area, nor next to a hob or stove. To be confirmed by the engineer.",
  nl: "Niet in de douchezone en niet naast een kookplaat of kachel. Te bevestigen door de constructeur.",
};

export const isTimberLined = (m: Pick<ModuleConfig, "wallColor" | "moduleType">): boolean =>
  m.wallColor === TIMBER_LINING_ID && !isOutdoor(m.moduleType);

/**
 * Wall layers of a tier, inside → outside, with the room's lining. Two boards
 * (T4) become one board behind the timber; the summer wall (T1) has no board.
 */
export function wallLayers(tier: TierId, timber = false): Layer[] {
  const wall = tierBuildUp(tier).wall, board = wall[0];
  if (!timber || board.kind !== "board") return wall;
  const behind = (board.mm ?? 0) - LINING_MM;
  const gypsum = tierBuildUp("T3").wall[0];
  return [TIMBER_LINING, ...(behind > 0 ? [{ ...gypsum, mm: behind }] : []), ...wall.slice(1)];
}
