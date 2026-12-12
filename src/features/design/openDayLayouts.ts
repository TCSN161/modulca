/**
 * 8.05: living presets for an open day zone (two or more living modules joined
 * with the kitchen). Such a module often has one free wall only: a door on one
 * side, the neighbour room on the other, a window. Everything stands against
 * the north wall and stays out of a centred door on any of the other three, so
 * a 90 cm passage is left along the room. Same frame as layouts.ts.
 */
import type { LayoutPreset, PresetText } from "./layouts";

const preset = (id: string, name: PresetText, about: PresetText, furniture: LayoutPreset["furniture"]): LayoutPreset => ({
  id, label: name.en, description: about.en, name, about, tier: "free", furniture,
});

const WOOD = "#C4A882";

export const OPEN_DAY_LAYOUTS: Record<string, LayoutPreset[]> = {
  living: [
    preset("lounge-open",
      { ro: "Canapea, trecere liberă", en: "Sofa, Open Passage", nl: "Bank, vrije doorgang" },
      {
        ro: "Canapea de 2 m pe singurul perete plin, masă de cafea; trecerea spre camera alăturată rămâne liberă",
        en: "2 m sofa on the only full wall, coffee table; the way to the next room stays free",
        nl: "Bank van 2 m tegen de enige dichte wand, salontafel; de doorgang naar de volgende kamer blijft vrij",
      },
      [
        { id: "sofa", label: "Sofa", x: 0.5, z: 0.25, width: 2.0, depth: 0.8, height: 0.8, color: "#7A8B8B" },
        { id: "coffee-table", label: "Coffee Table", x: 1.15, z: 1.4, width: 0.7, depth: 0.4, height: 0.4, color: WOOD },
      ]),
    preset("dining-open",
      { ro: "Masă de 4 la perete", en: "Table for 4 by the Wall", nl: "Tafel voor 4 aan de wand" },
      {
        ro: "Masă 140 × 80 cu latura lungă la perete, patru scaune; trecerea rămâne liberă",
        en: "140 × 80 table with its long side on the wall, four chairs; the passage stays free",
        nl: "Tafel van 140 × 80 met de lange kant tegen de wand, vier stoelen; de doorgang blijft vrij",
      },
      [
        { id: "table", label: "Dining Table", x: 0.8, z: 0.25, width: 1.4, depth: 0.8, height: 0.75, color: WOOD },
        { id: "chair-s1", label: "Chair", x: 1.15, z: 1.05, width: 0.35, depth: 0.4, height: 0.82, color: WOOD, facing: "north" },
        { id: "chair-s2", label: "Chair", x: 1.5, z: 1.05, width: 0.35, depth: 0.4, height: 0.82, color: WOOD, facing: "north" },
        { id: "chair-w", label: "Chair", x: 0.38, z: 0.45, width: 0.4, depth: 0.4, height: 0.82, color: WOOD, facing: "east" },
        { id: "chair-e", label: "Chair", x: 2.22, z: 0.45, width: 0.4, depth: 0.4, height: 0.82, color: WOOD, facing: "west" },
      ]),
  ],
};
