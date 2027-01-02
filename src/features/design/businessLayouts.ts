/**
 * Furniture for the business templates (Costin, 1 Jan 2027). Same frame and rules as layouts.ts.
 *
 * "kiosk" = a module where the staff work inside and the customers stay outside, at the hatch.
 * It is not the "shop" of the Neufert rules (customers inside, 4 m wide). The hatch is drawn as
 * the south window (sill 90 cm), the staff door is in the north wall.
 *
 * The office presets are used only when a template asks for them (`onAsk`).
 */
import type { LayoutPreset, PresetText } from "./layouts";

const preset = (id: string, name: PresetText, about: PresetText, furniture: LayoutPreset["furniture"], more: Partial<LayoutPreset> = {}): LayoutPreset => ({
  id, label: name.en, description: about.en, name, about, tier: "free", furniture, ...more,
});

const WOOD = "#C4A882";
const STEEL = "#B9BDBF";
const GLASS = "#DCE6E6";

export const KIOSK_PRESETS: LayoutPreset[] = [
  preset("takeaway-coffee",
    { ro: "Cafenea la pachet", en: "Takeaway Coffee", nl: "Koffie om mee te nemen" },
    {
      ro: "Blat și vitrină la trapă, espressor, chiuvetă, frigider și raft",
      en: "Counter and pastry case at the hatch, espresso machine, sink, fridge and shelving",
      nl: "Werkblad en gebakvitrine aan het luik, espressomachine, spoelbak, koelkast en stelling",
    },
    [
      { id: "corner", label: "Corner Cabinet", x: 0.25, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-front", label: "Kitchen Counter", x: 0.85, z: 2.15, width: 0.8, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "pastry", label: "Pastry Case", x: 1.65, z: 2.15, width: 0.9, depth: 0.6, height: 0.9, color: GLASS, facing: "north" },
      { id: "sink", label: "Sink Cabinet", x: 0.25, z: 1.35, width: 0.6, depth: 0.8, height: 0.9, color: WOOD, facing: "east" },
      { id: "counter-side", label: "Kitchen Counter", x: 0.25, z: 0.75, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "east" },
      { id: "espresso", label: "Espresso Machine", x: 0.3, z: 0.78, width: 0.5, depth: 0.54, height: 0.45, color: STEEL, facing: "east", mountY: 0.9 },
      { id: "fridge", label: "Under-counter Fridge", x: 2.17, z: 0.32, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "west" },
      { id: "shelf", label: "Wood Shelving", x: 2.25, z: 1.0, width: 0.5, depth: 0.89, height: 1.79, color: WOOD, facing: "west" },
    ], { needsSolidWall: ["east", "west"], doorSide: "north" }),
];

export const SALES_OFFICE_PRESETS: LayoutPreset[] = [
  preset("scale-model",
    { ro: "Machetă și mostre", en: "Scale Model and Samples", nl: "Maquette en stalen" },
    {
      ro: "Macheta cartierului pe soclu, panou cu mostre și o bancă",
      en: "The scale model on its stand, a sample board and a bench",
      nl: "De maquette op een sokkel, een stalenwand en een bank",
    },
    [
      { id: "model", label: "Scale Model", x: 1.1, z: 0.55, width: 1.0, depth: 1.0, height: 0.9, color: WOOD },
      { id: "samples", label: "Sample Board", x: 0.25, z: 0.45, width: 0.04, depth: 1.2, height: 1.0, color: WOOD, facing: "east", mountY: 0.9 },
      { id: "bench", label: "Storage Bench", x: 0.25, z: 1.75, width: 0.45, depth: 1.0, height: 0.45, color: WOOD, facing: "east" },
    ], { needsSolidWall: ["west"], onAsk: true }),
  preset("client-table",
    { ro: "Masă de discuții", en: "Client Table", nl: "Gesprekstafel" },
    {
      ro: "Masă pentru un consilier și doi clienți, cu planurile pe perete",
      en: "Table for one adviser and two clients, with the floor plans on the wall",
      nl: "Tafel voor één adviseur en twee klanten, met de plattegronden aan de wand",
    },
    [
      { id: "table", label: "Dining Table", x: 0.9, z: 0.68, width: 1.2, depth: 0.75, height: 0.75, color: WOOD },
      { id: "adviser", label: "Chair", x: 1.3, z: 0.26, width: 0.41, depth: 0.41, height: 0.82, color: WOOD },
      { id: "client-1", label: "Chair", x: 1.0, z: 1.44, width: 0.41, depth: 0.41, height: 0.82, color: WOOD, facing: "north" },
      { id: "client-2", label: "Chair", x: 1.6, z: 1.44, width: 0.41, depth: 0.41, height: 0.82, color: WOOD, facing: "north" },
      { id: "plans", label: "Plans Board", x: 2.71, z: 0.45, width: 0.04, depth: 1.4, height: 1.0, color: "#F0EDE5", facing: "west", mountY: 0.9 },
    ], { needsSolidWall: ["east"], onAsk: true }),
];
