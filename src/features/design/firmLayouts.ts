/**
 * Furniture for the business templates made of office modules (2 Jan 2027): site office, meeting and coworking,
 * security cabin. Same frame and rules as layouts.ts; used only when a template asks for them (`onAsk`).
 * `ownRoom`: a wall with a door to the office next to it, not one open space.
 * Worktops and desks run without gaps; a corner closed off by two runs has a lift-up lid (Costin, 2 Jan 2027).
 */
import type { LayoutPreset, PresetText } from "./layouts";

const preset = (id: string, name: PresetText, about: PresetText, furniture: LayoutPreset["furniture"], more: Partial<LayoutPreset> = {}): LayoutPreset => ({
  id, label: name.en, description: about.en, name, about, tier: "free", furniture, onAsk: true, ...more,
});

const WOOD = "#C4A882";
const DARK = "#333333";
const WHITE = "#F0EDE5";

export const FIRM_PRESETS: LayoutPreset[] = [
  preset("security-post",
    { ro: "Post de pază", en: "Security Post", nl: "Portiersloge" },
    {
      ro: "Birou cu două ecrane spre barieră, blat pentru cafea, panou pentru chei și radiator",
      en: "Desk with two screens facing the barrier, coffee worktop, key board and a heater",
      nl: "Bureau met twee schermen naar de slagboom, koffieblad, sleutelbord en een kachel",
    },
    [
      { id: "counter-1", label: "Coffee Cabinet", x: 0.25, z: 0.25, width: 0.95, depth: 0.6, height: 0.9, color: WOOD },
      { id: "counter-2", label: "Coffee Cabinet", x: 1.2, z: 0.25, width: 0.95, depth: 0.6, height: 0.9, color: WOOD },
      { id: "corner", label: "Storage Corner", x: 2.15, z: 0.25, width: 0.6, depth: 0.6, height: 0.9, color: WOOD },
      { id: "keys", label: "Key Board", x: 1.0, z: 0.25, width: 0.6, depth: 0.04, height: 0.5, color: WHITE, mountY: 1.3 },
      { id: "desk", label: "Office Desk", x: 1.95, z: 0.85, width: 0.8, depth: 1.6, height: 0.74, color: WOOD, facing: "west" },
      { id: "screens", label: "Monitor Pair", x: 2.45, z: 1.15, width: 0.25, depth: 1.0, height: 0.42, color: DARK, facing: "west", mountY: 0.74 },
      { id: "chair", label: "Office Chair", x: 1.28, z: 1.33, width: 0.65, depth: 0.65, height: 1.0, color: DARK, facing: "east" },
      { id: "heater", label: "Panel Heater", x: 0.25, z: 1.1, width: 0.1, depth: 0.8, height: 0.45, color: WHITE, facing: "east" },
    ], { needsSolidWall: ["north"], door: { position: "left" } }),
  preset("site-desks",
    { ro: "Două birouri la fereastră", en: "Two Desks at the Window", nl: "Twee bureaus aan het raam" },
    {
      ro: "Două birouri cu ecrane și un raft lung pentru dosare",
      en: "Two desks with screens and a long shelf for files",
      nl: "Twee bureaus met schermen en een lange kast voor mappen",
    },
    [
      { id: "desk-1", label: "Desk", x: 0.25, z: 2.15, width: 1.25, depth: 0.6, height: 0.74, color: WOOD, facing: "north" },
      { id: "desk-2", label: "Desk", x: 1.5, z: 2.15, width: 1.25, depth: 0.6, height: 0.74, color: WOOD, facing: "north" },
      { id: "screens-1", label: "Monitor Pair", x: 0.38, z: 2.45, width: 1.0, depth: 0.25, height: 0.42, color: DARK, facing: "north", mountY: 0.74 },
      { id: "screens-2", label: "Monitor Pair", x: 1.62, z: 2.45, width: 1.0, depth: 0.25, height: 0.42, color: DARK, facing: "north", mountY: 0.74 },
      { id: "chair-1", label: "Office Chair", x: 0.66, z: 1.48, width: 0.65, depth: 0.65, height: 1.0, color: DARK, facing: "south" },
      { id: "chair-2", label: "Office Chair", x: 1.69, z: 1.48, width: 0.65, depth: 0.65, height: 1.0, color: DARK, facing: "south" },
      { id: "files", label: "Bookshelf", x: 0.25, z: 0.25, width: 1.6, depth: 0.4, height: 1.8, color: WOOD },
    ], { needsSolidWall: ["north", "west"], doorSide: "east", door: { position: "right" }, ownRoom: true }),
  preset("plan-table",
    { ro: "Masă de planuri și echipament", en: "Plan Table and Workwear", nl: "Tekentafel en werkkleding" },
    {
      ro: "Masă înaltă pentru planuri, raft cu căști, veste și cizme, panou de planificare",
      en: "High table for drawings, a rack with helmets, vests and boots, a planning board",
      nl: "Hoge tafel voor tekeningen, een rek met helmen, hesjes en laarzen, een planbord",
    },
    [
      { id: "workwear", label: "Workwear Rack", x: 1.05, z: 0.25, width: 1.0, depth: 0.35, height: 1.8, color: WOOD },
      { id: "plans", label: "Plan Table", x: 2.05, z: 0.25, width: 0.7, depth: 1.4, height: 0.9, color: WOOD, facing: "west" },
      { id: "board", label: "Planning Board", x: 0.25, z: 1.4, width: 0.04, depth: 1.2, height: 0.9, color: WHITE, facing: "east", mountY: 0.95 },
    ], { needsSolidWall: ["north", "west"] }),
  preset("meeting-four",
    { ro: "Masă de ședințe cu ecran", en: "Meeting Table with Screen", nl: "Vergadertafel met scherm" },
    {
      ro: "Masă pentru patru persoane și un ecran pe perete",
      en: "Table for four and a screen on the wall",
      nl: "Tafel voor vier en een scherm aan de wand",
    },
    [
      { id: "table", label: "Dining Table", x: 0.6, z: 1.12, width: 1.2, depth: 0.75, height: 0.75, color: WOOD },
      { id: "chair-1", label: "Chair", x: 0.73, z: 0.68, width: 0.41, depth: 0.41, height: 0.82, color: WOOD },
      { id: "chair-2", label: "Chair", x: 1.27, z: 0.68, width: 0.41, depth: 0.41, height: 0.82, color: WOOD },
      { id: "chair-3", label: "Chair", x: 0.73, z: 1.9, width: 0.41, depth: 0.41, height: 0.82, color: WOOD, facing: "north" },
      { id: "chair-4", label: "Chair", x: 1.27, z: 1.9, width: 0.41, depth: 0.41, height: 0.82, color: WOOD, facing: "north" },
      { id: "screen", label: "Wall Screen", x: 0.25, z: 0.9, width: 0.06, depth: 1.2, height: 0.7, color: DARK, facing: "east", mountY: 1.0 },
    ], { needsSolidWall: ["west"], doorSide: "east", door: { position: "center", swing: "in" }, ownRoom: true }),
  preset("cowork-two",
    { ro: "Birou lung cu două locuri", en: "Long Desk for Two", nl: "Lang bureau voor twee" },
    {
      ro: "Birou de 180 cm cu două locuri la fereastră și un blat pentru cafea",
      en: "180 cm desk with two places at the window and a coffee worktop",
      nl: "Bureau van 180 cm met twee plekken aan het raam en een koffieblad",
    },
    [
      { id: "counter-1", label: "Coffee Cabinet", x: 0.25, z: 0.25, width: 0.95, depth: 0.6, height: 0.9, color: WOOD },
      { id: "counter-2", label: "Coffee Cabinet", x: 1.2, z: 0.25, width: 0.95, depth: 0.6, height: 0.9, color: WOOD },
      { id: "corner", label: "Storage Corner", x: 2.15, z: 0.25, width: 0.6, depth: 0.6, height: 0.9, color: WOOD },
      { id: "coffee", label: "Espresso Machine", x: 0.95, z: 0.28, width: 0.54, depth: 0.5, height: 0.45, color: "#B9BDBF", mountY: 0.9 },
      { id: "desk", label: "Double Desk", x: 2.15, z: 0.85, width: 0.6, depth: 1.8, height: 0.74, color: WOOD, facing: "west" },
      { id: "chair-1", label: "Office Chair", x: 1.48, z: 0.95, width: 0.65, depth: 0.65, height: 1.0, color: DARK, facing: "east" },
      { id: "chair-2", label: "Office Chair", x: 1.48, z: 1.7, width: 0.65, depth: 0.65, height: 1.0, color: DARK, facing: "east" },
    ], { needsSolidWall: ["north"], door: { position: "left" } }),
];
