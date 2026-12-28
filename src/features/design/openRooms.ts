/**
 * Bathrooms and bedrooms with an open side (no wall toward another room or
 * outside). Advice only, never a block: a bathroom gets a clear warning, a
 * bedroom a gentle note (a studio is a legitimate choice).
 *
 * Silent for a one-module house and for a side open only to a room of the same
 * type (two bathroom modules = one larger bathroom).
 */
import { isFrontHall } from "./halfBathLayouts";
import { cellKey, isOpenWall } from "./houseWalls";
import { getModuleLayout } from "./layoutRotation";
import { deriveWalls } from "./sharedWalls";
import type { LocalText } from "./rules/types";
import type { ModuleConfig, WallSide } from "./store";

export interface OpenSide {
  side: WallSide;
  /** The room on the other side; undefined = outside (or a terrace). */
  to?: ModuleConfig;
}
export interface OpenRoom {
  module: ModuleConfig;
  level: "warn" | "note";
  sides: OpenSide[];
}

const LEVEL: Record<string, OpenRoom["level"]> = { bathroom: "warn", bedroom: "note" };
const SIDES: WallSide[] = ["north", "east", "south", "west"];

/** The bathroom lies behind a hall across its whole front: that side may be open. */
const isHallSide = (m: ModuleConfig, side: WallSide) =>
  m.moduleType === "bathroom" && isFrontHall(m.layoutPreset) && (getModuleLayout(m).preset?.doorSide ?? "south") === side;

export function openRooms(modules: ModuleConfig[]): OpenRoom[] {
  if (modules.length < 2) return [];
  const byKey = new Map(modules.map((m) => [cellKey(m.row, m.col), m]));
  const walls = deriveWalls(modules);
  const found = modules.flatMap((module): OpenRoom[] => {
    const level = LEVEL[module.moduleType];
    if (!level) return [];
    const own = walls.get(cellKey(module.row, module.col))!;
    const sides = SIDES.flatMap((side): OpenSide[] => {
      const w = own[side];
      // toward a room both sides must be open; toward outside only this module decides
      if (w.role === "shared" || !isOpenWall(w.type) || isHallSide(module, side)) return [];
      const to = w.role === "open" && w.neighbour ? byKey.get(cellKey(w.neighbour.row, w.neighbour.col)) : undefined;
      return to?.moduleType === module.moduleType ? [] : [{ side, ...(to ? { to } : {}) }];
    });
    return sides.length ? [{ module, level, sides }] : [];
  });
  return found.sort((a, b) => Number(a.level === "note") - Number(b.level === "note"));
}

/** `{room}` = the room, `{to}` = what it is open to, e.g. "HOL (est)". */
export const OPEN_ROOM_UI = {
  warn: {
    ro: "{room}: deschis spre {to}. Pune acolo un perete plin sau un perete cu ușă. Dacă așa vrei, poți continua.",
    en: "{room}: open to {to}. Put a full wall or a wall with a door there. If this is what you want, you can continue.",
    nl: "{room}: open naar {to}. Zet daar een volle muur of een muur met deur. Wil je het zo, dan kun je doorgaan.",
  },
  note: {
    ro: "{room}: deschis spre {to}. E bine pentru o garsonieră. Dacă vrei liniște, pune un perete sau un perete cu ușă.",
    en: "{room}: open to {to}. That is fine for a studio. If you want it quiet, put a wall or a wall with a door.",
    nl: "{room}: open naar {to}. Dat is prima voor een studio. Wil je rust, zet dan een muur of een muur met deur.",
  },
  outside: { ro: "exterior", en: "outside", nl: "buiten" },
  and: { ro: "și", en: "and", nl: "en" },
  change: { ro: "Schimbă pereții", en: "Change the walls", nl: "Muren wijzigen" },
} satisfies Record<string, LocalText>;
