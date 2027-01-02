/**
 * Furniture for the business templates (Costin, 1 Jan 2027). Same frame and rules as layouts.ts.
 *
 * "kiosk" = a module where the staff work inside and the customers stay outside, at the hatch.
 * It is not the "shop" of the Neufert rules (customers inside, 4 m wide). The hatch is drawn as
 * the south window (sill 90 cm), the staff door is in the north wall.
 *
 * The furniture runs without gaps along the hatch wall (Costin, 2 Jan 2027). A corner that two runs close off is
 * reached from above: a lift-up lid (storage, or the water heater next to the sink) or a waste opening.
 *
 * The office presets, and the kiosks of 2 Jan, are used only when a template asks for them (`onAsk`).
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
      { id: "corner-west", label: "Boiler Corner", x: 0.25, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-front", label: "Kitchen Counter", x: 0.85, z: 2.15, width: 0.4, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "pastry", label: "Pastry Case", x: 1.25, z: 2.15, width: 0.9, depth: 0.6, height: 0.9, color: GLASS, facing: "north" },
      { id: "corner-east", label: "Waste Corner", x: 2.15, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "sink", label: "Sink Cabinet", x: 0.25, z: 1.35, width: 0.6, depth: 0.8, height: 0.9, color: WOOD, facing: "east" },
      { id: "counter-side", label: "Kitchen Counter", x: 0.25, z: 0.75, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "east" },
      { id: "espresso", label: "Espresso Machine", x: 0.3, z: 0.78, width: 0.5, depth: 0.54, height: 0.45, color: STEEL, facing: "east", mountY: 0.9 },
      { id: "fridge", label: "Under-counter Fridge", x: 2.17, z: 1.6, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "west" },
      { id: "shelf", label: "Wood Shelving", x: 2.25, z: 0.71, width: 0.5, depth: 0.89, height: 1.79, color: WOOD, facing: "west" },
    ], { needsSolidWall: ["east", "west"], doorSide: "north" }),
  preset("street-food",
    { ro: "Fast-food", en: "Street Food", nl: "Eetkraam" },
    {
      ro: "Plită și friteuză sub hotă, vitrină caldă la trapă, chiuvetă și frigider",
      en: "Griddle and fryer under a hood, a warm display at the hatch, sink and fridge",
      nl: "Bakplaat en friteuse onder de afzuigkap, warmhoudvitrine aan het luik, spoelbak en koelkast",
    },
    [
      { id: "corner-west", label: "Boiler Corner", x: 0.25, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-front", label: "Kitchen Counter", x: 0.85, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-end", label: "Kitchen Counter", x: 1.5, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "corner-east", label: "Waste Corner", x: 2.15, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "warm", label: "Warm Display", x: 0.95, z: 2.33, width: 0.8, depth: 0.4, height: 0.4, color: GLASS, facing: "north", mountY: 0.9 },
      { id: "sink", label: "Sink Cabinet", x: 0.25, z: 1.35, width: 0.6, depth: 0.8, height: 0.9, color: WOOD, facing: "east" },
      { id: "fridge", label: "Under-counter Fridge", x: 0.25, z: 0.8, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "east" },
      { id: "griddle", label: "Griddle", x: 2.15, z: 1.35, width: 0.6, depth: 0.8, height: 0.9, color: STEEL, facing: "west" },
      { id: "fryer", label: "Fryer", x: 2.15, z: 0.95, width: 0.6, depth: 0.4, height: 0.9, color: STEEL, facing: "west" },
      { id: "hood", label: "Extractor Hood", x: 2.05, z: 0.95, width: 0.7, depth: 1.2, height: 0.35, color: STEEL, facing: "west", mountY: 1.75 },
    ], { needsSolidWall: ["east"], doorSide: "north" }),
  preset("local-products",
    { ro: "Produse locale", en: "Local Products", nl: "Streekproducten" },
    {
      ro: "Blat la trapă, două rafturi pentru borcane și pâine, frigider pentru brânză",
      en: "Counter at the hatch, two shelves for jars and bread, a fridge for cheese",
      nl: "Werkblad aan het luik, twee rekken voor potten en brood, een koelkast voor kaas",
    },
    [
      { id: "corner-west", label: "Storage Corner", x: 0.25, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-front", label: "Kitchen Counter", x: 0.85, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-end", label: "Kitchen Counter", x: 1.5, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "corner-east", label: "Storage Corner", x: 2.15, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "shelf-west", label: "Produce Shelf", x: 0.25, z: 0.95, width: 0.3, depth: 1.2, height: 1.8, color: WOOD, facing: "east" },
      { id: "fridge", label: "Under-counter Fridge", x: 2.17, z: 0.4, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "west" },
      { id: "shelf-east", label: "Produce Shelf", x: 2.45, z: 0.95, width: 0.3, depth: 1.2, height: 1.8, color: WOOD, facing: "west" },
    ], { needsSolidWall: ["east", "west"], doorSide: "north" }),
  preset("christmas-chalet",
    { ro: "Târg de Crăciun", en: "Christmas Market", nl: "Kerstmarkt" },
    {
      ro: "Două recipiente pentru băuturi calde la trapă, raft pentru daruri și căni, chiuvetă și frigider",
      en: "Two hot drink urns at the hatch, a shelf for gifts and mugs, sink and fridge",
      nl: "Twee ketels voor warme dranken aan het luik, een rek voor cadeaus en mokken, spoelbak en koelkast",
    },
    [
      { id: "corner-west", label: "Waste Corner", x: 0.25, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-front", label: "Kitchen Counter", x: 0.85, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-end", label: "Kitchen Counter", x: 1.5, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "corner-east", label: "Boiler Corner", x: 2.15, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "urns", label: "Drink Urns", x: 0.95, z: 2.3, width: 0.8, depth: 0.4, height: 0.5, color: STEEL, facing: "north", mountY: 0.9 },
      { id: "gifts", label: "Gift Shelf", x: 0.25, z: 0.95, width: 0.3, depth: 1.2, height: 1.8, color: WOOD, facing: "east" },
      { id: "sink", label: "Sink Cabinet", x: 2.15, z: 1.35, width: 0.6, depth: 0.8, height: 0.9, color: WOOD, facing: "west" },
      { id: "fridge", label: "Under-counter Fridge", x: 2.17, z: 0.8, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "west" },
    ], { needsSolidWall: ["west"], doorSide: "north" }),
  preset("ticket-booth",
    { ro: "Casă de bilete", en: "Ticket Booth", nl: "Kassa" },
    {
      ro: "Birou cu două posturi la geam, ecrane și imprimante de bilete, rafturi pentru pliante",
      en: "Desk with two positions at the window, screens and ticket printers, shelves for leaflets",
      nl: "Bureau met twee plekken aan het raam, schermen en ticketprinters, rekken voor folders",
    },
    [
      { id: "desk", label: "Desk", x: 0.9, z: 2.15, width: 1.2, depth: 0.6, height: 0.75, color: WOOD, facing: "north" },
      { id: "terminal-1", label: "Ticket Terminal", x: 0.97, z: 2.4, width: 0.5, depth: 0.3, height: 0.35, color: STEEL, facing: "north", mountY: 0.75 },
      { id: "terminal-2", label: "Ticket Terminal", x: 1.53, z: 2.4, width: 0.5, depth: 0.3, height: 0.35, color: STEEL, facing: "north", mountY: 0.75 },
      { id: "chair-1", label: "Office Chair", x: 0.84, z: 1.48, width: 0.65, depth: 0.65, height: 1.0, color: "#333333", facing: "south" },
      { id: "chair-2", label: "Office Chair", x: 1.51, z: 1.48, width: 0.65, depth: 0.65, height: 1.0, color: "#333333", facing: "south" },
      { id: "cabinet-west", label: "Booth Cabinet", x: 0.25, z: 2.15, width: 0.65, depth: 0.6, height: 0.75, color: WOOD, facing: "north" },
      { id: "cabinet-east", label: "Booth Cabinet", x: 2.1, z: 2.15, width: 0.65, depth: 0.6, height: 0.75, color: WOOD, facing: "north" },
      { id: "leaflets", label: "Bookshelf", x: 0.25, z: 0.65, width: 0.35, depth: 1.0, height: 1.8, color: WOOD, facing: "east" },
      { id: "supplies", label: "Wood Shelving", x: 2.25, z: 0.65, width: 0.5, depth: 0.89, height: 1.79, color: WOOD, facing: "west" },
    ], { needsSolidWall: ["east", "west"], doorSide: "north" }),
  preset("ice-cream",
    { ro: "Înghețată și limonadă", en: "Ice Cream and Lemonade", nl: "IJs en limonade" },
    {
      ro: "Vitrină cu douăsprezece sortimente la trapă, limonadă, chiuvetă, congelator și raft pentru cornete",
      en: "Display with twelve flavours at the hatch, lemonade, sink, freezer and a shelf for cones",
      nl: "Vitrine met twaalf smaken aan het luik, limonade, spoelbak, vriezer en een rek voor hoorntjes",
    },
    [
      { id: "corner-west", label: "Waste Corner", x: 0.25, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-front", label: "Kitchen Counter", x: 0.85, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-end", label: "Kitchen Counter", x: 1.5, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "corner-east", label: "Boiler Corner", x: 2.15, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "gelato", label: "Gelato Display", x: 1.0, z: 2.23, width: 1.0, depth: 0.5, height: 0.35, color: GLASS, facing: "north", mountY: 0.9 },
      { id: "counter-side", label: "Kitchen Counter", x: 0.25, z: 1.55, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "east" },
      { id: "cones", label: "Cone Shelf", x: 0.25, z: 0.65, width: 0.3, depth: 0.9, height: 1.8, color: WOOD, facing: "east" },
      { id: "lemonade", label: "Lemonade Jars", x: 0.3, z: 1.58, width: 0.3, depth: 0.55, height: 0.45, color: "#F0D964", facing: "east", mountY: 0.9 },
      { id: "sink", label: "Sink Cabinet", x: 2.15, z: 1.35, width: 0.6, depth: 0.8, height: 0.9, color: WOOD, facing: "west" },
      { id: "freezer", label: "Under-counter Fridge", x: 2.17, z: 0.8, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "west" },
    ], { needsSolidWall: ["west"], doorSide: "north", onAsk: true }),
  // open on two sides: the counter runs round the corner
  preset("festival-bar",
    { ro: "Bar de festival", en: "Festival Bar", nl: "Festivalbar" },
    {
      ro: "Blat în L cu două dozatoare, chiuvetă, frigider, raft de sticle și loc pentru șase butoaie",
      en: "L-shaped counter with two beer taps, sink, fridge, bottle shelf and room for six kegs",
      nl: "L-vormige bar met twee taps, spoelbak, koelkast, flessenplank en plaats voor zes fusten",
    },
    [
      { id: "corner-west", label: "Waste Corner", x: 0.25, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-front", label: "Kitchen Counter", x: 0.85, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-end", label: "Kitchen Counter", x: 1.5, z: 2.15, width: 0.65, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "corner-east", label: "Storage Corner", x: 2.15, z: 2.15, width: 0.6, depth: 0.6, height: 0.9, color: WOOD, facing: "north" },
      { id: "counter-side-1", label: "Kitchen Counter", x: 2.15, z: 1.5, width: 0.6, depth: 0.65, height: 0.9, color: WOOD, facing: "west" },
      { id: "counter-side-2", label: "Kitchen Counter", x: 2.15, z: 0.85, width: 0.6, depth: 0.65, height: 0.9, color: WOOD, facing: "west" },
      { id: "tap-front", label: "Beer Tap", x: 1.0, z: 2.4, width: 0.4, depth: 0.2, height: 0.45, color: STEEL, facing: "north", mountY: 0.9 },
      { id: "tap-side", label: "Beer Tap", x: 2.4, z: 1.3, width: 0.2, depth: 0.4, height: 0.45, color: STEEL, facing: "west", mountY: 0.9 },
      { id: "sink", label: "Sink Cabinet", x: 0.25, z: 1.35, width: 0.6, depth: 0.8, height: 0.9, color: WOOD, facing: "east" },
      { id: "fridge", label: "Under-counter Fridge", x: 0.25, z: 0.8, width: 0.58, depth: 0.55, height: 0.85, color: "#F5F5F5", facing: "east" },
      { id: "bottles", label: "Bottle Shelf", x: 0.25, z: 0.85, width: 0.2, depth: 1.2, height: 0.74, color: WOOD, facing: "east", mountY: 1.35 },
      { id: "kegs", label: "Beer Kegs", x: 0.25, z: 0.27, width: 0.75, depth: 0.5, height: 0.6, color: STEEL },
    ], { needsSolidWall: ["west"], doorSide: "north", opensTo: ["east"], onAsk: true }),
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
