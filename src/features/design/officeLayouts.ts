/**
 * Office presets for a building with several office modules, so that each of
 * them can be a different room: reception, private office, meeting, break area.
 * Storage is never taller than a window sill (90 cm), so all but the reception fit rooms with windows
 * on every free side. Same frame as layouts.ts, door zone in the south left free.
 *
 * Measures (Neufert, Architects' Data, 4th ed., p. 235-236): desk 160 × 80,
 * 80 cm or more behind the desk for the chair, 1.5 m² free at the workstation.
 */
import type { LayoutPreset, PresetText } from "./layouts";

const preset = (id: string, name: PresetText, about: PresetText, furniture: LayoutPreset["furniture"], needsSolidWall?: LayoutPreset["needsSolidWall"]): LayoutPreset => ({
  id, label: name.en, description: about.en, name, about, tier: "free", furniture, ...(needsSolidWall ? { needsSolidWall } : {}),
});

const WOOD = "#C4A882";
const DARK = "#333333";

export const OFFICE_PRESETS: LayoutPreset[] = [
  preset("large-desk",
    { ro: "Birou mare și loc de oaspete", en: "Large Desk and Guest Chair", nl: "Groot bureau en gastenstoel" },
    {
      ro: "Birou de 160 × 80 cm, corp cu sertare și un scaun pentru oaspete",
      en: "160 × 80 cm desk, drawer unit and a chair for a guest",
      nl: "Bureau van 160 × 80 cm, ladeblok en een stoel voor een gast",
    },
    [
      { id: "desk", label: "Office Desk", x: 0.25, z: 0.25, width: 1.6, depth: 0.8, height: 0.74, color: WOOD },
      { id: "chair", label: "Office Chair", x: 0.725, z: 1.08, width: 0.65, depth: 0.65, height: 1.0, color: DARK, facing: "north" },
      { id: "drawers", label: "Drawer Unit", x: 2.0, z: 0.25, width: 0.42, depth: 0.55, height: 0.57, color: "#F0EDE5" },
      { id: "guest", label: "Chair", x: 2.3, z: 1.2, width: 0.45, depth: 0.45, height: 0.82, color: WOOD, facing: "west" },
    ]),
  preset("meeting-low",
    { ro: "Masă de ședințe, 4 locuri", en: "Meeting Table for Four", nl: "Vergadertafel voor vier" },
    {
      ro: "Masă rotundă cu 4 scaune și un bufet jos, fără mobilă înaltă",
      en: "Round table with 4 chairs and a low sideboard, no tall furniture",
      nl: "Ronde tafel met 4 stoelen en een laag dressoir, geen hoge meubels",
    },
    [
      { id: "table", label: "Round Table", x: 1.3, z: 0.65, width: 0.8, depth: 0.8, height: 0.75, color: WOOD },
      { id: "chair1", label: "Chair", x: 1.5, z: 0.25, width: 0.4, depth: 0.4, height: 0.8, color: "#555555" },
      { id: "chair2", label: "Chair", x: 2.1, z: 0.85, width: 0.4, depth: 0.4, height: 0.8, color: "#555555", facing: "west" },
      { id: "chair3", label: "Chair", x: 1.5, z: 1.45, width: 0.4, depth: 0.4, height: 0.8, color: "#555555", facing: "north" },
      { id: "chair4", label: "Chair", x: 0.9, z: 0.85, width: 0.4, depth: 0.4, height: 0.8, color: "#555555", facing: "east" },
      { id: "sideboard", label: "Sideboard", x: 0.25, z: 2.35, width: 0.7, depth: 0.4, height: 0.85, color: "#F0EDE5", facing: "north" },
    ]),
  preset("reception",
    { ro: "Recepție", en: "Reception", nl: "Receptie" },
    {
      ro: "Birou cu fața spre intrare și două scaune pentru vizitatori",
      en: "Desk facing the entrance and two chairs for visitors",
      nl: "Bureau naar de ingang gericht en twee stoelen voor bezoekers",
    },
    [
      { id: "desk", label: "Office Desk", x: 0.25, z: 1.1, width: 1.4, depth: 0.6, height: 0.74, color: WOOD, facing: "north" },
      { id: "chair", label: "Office Chair", x: 0.6, z: 0.4, width: 0.65, depth: 0.65, height: 1.0, color: DARK },
      { id: "visitor-1", label: "Chair", x: 2.3, z: 1.2, width: 0.45, depth: 0.45, height: 0.82, color: WOOD, facing: "west" },
      { id: "visitor-2", label: "Chair", x: 2.3, z: 1.75, width: 0.45, depth: 0.45, height: 0.82, color: WOOD, facing: "west" },
    ], ["north", "west"]), // the back of the office chair (1 m) stands close to both
  preset("break-area",
    { ro: "Colț de pauză", en: "Break Area", nl: "Pauzehoek" },
    {
      ro: "Canapea, masă de cafea și un bufet jos pentru cafea și ceai",
      en: "Sofa, coffee table and a low sideboard for coffee and tea",
      nl: "Bank, salontafel en een laag dressoir voor koffie en thee",
    },
    [
      { id: "sofa", label: "Sofa", x: 0.6, z: 0.25, width: 1.8, depth: 0.85, height: 0.8, color: "#7A8B8B" },
      { id: "coffee-table", label: "Coffee Table", x: 1.15, z: 1.45, width: 0.7, depth: 0.4, height: 0.4, color: WOOD },
      { id: "sideboard", label: "Sideboard", x: 0.25, z: 2.35, width: 0.7, depth: 0.4, height: 0.85, color: "#F0EDE5", facing: "north" },
    ]),
];
