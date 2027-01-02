/**
 * Small shops (2 Jan 2027): one module where the customers step in. Door to the street (south), window on the east
 * side, shelves on the solid walls (annexTypes.ts). Room type "small-shop", not the 4 m wide shop of Neufert (SHP-01).
 * The seller stands behind the counter, 70 cm or more from the shelves, facing the door. Same frame and rules as layouts.ts.
 */
import type { LayoutPreset, PresetText } from "./layouts";

const preset = (id: string, name: PresetText, about: PresetText, furniture: LayoutPreset["furniture"], more: Partial<LayoutPreset> = {}): LayoutPreset => ({
  id, label: name.en, description: about.en, name, about, tier: "free", furniture, needsSolidWall: ["north"], door: { swing: "out" }, ...more,
});

const WOOD = "#C4A882";
const DARK = "#333333";
const WHITE = "#F0EDE5";

export const SHOP_PRESETS: LayoutPreset[] = [
  preset("pop-up-shop",
    { ro: "Magazin pop-up", en: "Pop-up Shop", nl: "Pop-upwinkel" },
    {
      ro: "Rafturi pe peretele din spate, tejghea, socluri și bancă de vitrină",
      en: "Shelves on the back wall, a counter, plinths and a window bench",
      nl: "Schappen aan de achterwand, een toonbank, sokkels en een etalagebank",
    },
    [
      { id: "shelf-1", label: "Ceramics Shelf", x: 0.25, z: 0.25, width: 1.25, depth: 0.2, height: 1.8, color: WOOD },
      { id: "shelf-2", label: "Ceramics Shelf", x: 1.5, z: 0.25, width: 1.25, depth: 0.2, height: 1.8, color: WOOD },
      { id: "till", label: "Till Counter", x: 1.55, z: 1.25, width: 1.2, depth: 0.5, height: 0.9, color: WOOD },
      { id: "bench", label: "Window Bench", x: 2.35, z: 1.75, width: 0.4, depth: 0.9, height: 0.45, color: DARK, facing: "west" },
      { id: "plinths", label: "Display Plinths", x: 0.25, z: 0.85, width: 0.4, depth: 0.9, height: 0.9, color: WHITE, facing: "east" },
    ]),
  preset("flower-shop",
    { ro: "Florărie", en: "Flower Shop", nl: "Bloemenwinkel" },
    {
      ro: "Masă pentru buchete, flori pe trepte, raft pentru ghivece și chiuvetă",
      en: "Bouquet bench, flowers on steps, a shelf for pots and a sink",
      nl: "Werktafel voor boeketten, bloemen op treden, een plantenrek en een spoelbak",
    },
    [
      { id: "shelf", label: "Plant Shelf", x: 0.25, z: 0.25, width: 1.25, depth: 0.3, height: 1.8, color: WOOD },
      { id: "drawers", label: "Booth Cabinet", x: 1.5, z: 0.25, width: 0.65, depth: 0.6, height: 0.75, color: WOOD },
      { id: "sink", label: "Utility Sink", x: 2.15, z: 0.25, width: 0.6, depth: 0.6, height: 0.85, color: "#E8E0D0" },
      { id: "bench", label: "Bouquet Bench", x: 1.95, z: 1.55, width: 0.8, depth: 0.5, height: 0.9, color: WOOD },
      { id: "flowers", label: "Flower Stand", x: 0.25, z: 1.2, width: 0.45, depth: 1.4, height: 0.9, color: WOOD, facing: "east" },
    ], { needsSolidWall: ["north", "west"] }),
  preset("souvenir-press",
    { ro: "Suveniruri și presă", en: "Souvenirs and Press", nl: "Souvenirs en tijdschriften" },
    {
      ro: "Perete de reviste, rafturi pentru suveniruri, tejghea, iar afară două suporturi pentru vederi",
      en: "Magazine wall, souvenir shelves, a counter, and two postcard stands outside",
      nl: "Tijdschriftenwand, souvenirschappen, een toonbank en buiten twee kaartenmolens",
    },
    [
      { id: "shelf-1", label: "Souvenir Shelf", x: 0.25, z: 0.25, width: 1.25, depth: 0.2, height: 1.8, color: WOOD },
      { id: "shelf-2", label: "Souvenir Shelf", x: 1.5, z: 0.25, width: 1.25, depth: 0.2, height: 1.8, color: WOOD },
      { id: "till", label: "Till Counter", x: 1.55, z: 1.25, width: 1.2, depth: 0.5, height: 0.9, color: WOOD },
      { id: "magazines", label: "Magazine Wall", x: 0.25, z: 0.55, width: 0.2, depth: 2.0, height: 1.9, color: WOOD, facing: "east" },
      { id: "bench", label: "Window Bench", x: 2.35, z: 1.75, width: 0.4, depth: 0.9, height: 0.45, color: DARK, facing: "west" },
      { id: "cards-1", label: "Postcard Stand", x: 0.15, z: 3.15, width: 0.42, depth: 0.42, height: 1.4, color: DARK, outside: true },
      { id: "cards-2", label: "Postcard Stand", x: 0.62, z: 3.15, width: 0.42, depth: 0.42, height: 1.4, color: DARK, outside: true },
    ], { needsSolidWall: ["north", "west"] }),
  preset("farm-fridge",
    { ro: "Frigider, borcane și cântar", en: "Fridge, Jars and Scales", nl: "Koelkast, potten en weegschaal" },
    {
      ro: "Frigider cu ușă de sticlă, raft cu borcane și masă cu cântar, cu autoservire",
      en: "Glass-door fridge, a shelf of jars and a table with scales, self-service",
      nl: "Koelkast met glazen deur, een rek met potten en een tafel met weegschaal, zelfbediening",
    },
    [
      { id: "cooler", label: "Dairy Cooler", x: 0.25, z: 0.25, width: 0.65, depth: 0.65, height: 1.95, color: DARK },
      { id: "jars", label: "Jar Shelf", x: 0.9, z: 0.25, width: 1.25, depth: 0.3, height: 1.8, color: WOOD },
      { id: "corner", label: "Storage Corner", x: 2.15, z: 0.25, width: 0.6, depth: 0.6, height: 0.9, color: WOOD },
      { id: "scales", label: "Weighing Table", x: 2.15, z: 0.85, width: 0.6, depth: 1.2, height: 0.9, color: WOOD, facing: "west" },
    ], { needsSolidWall: ["north", "west"] }),
  preset("farm-crates",
    { ro: "Lăzi sub acoperiș", en: "Crates under the Roof", nl: "Kisten onder het dak" },
    {
      ro: "Opt lăzi înclinate pentru legume și fructe, deschis în față",
      en: "Eight tilted crates for vegetables and fruit, open at the front",
      nl: "Acht schuine kisten voor groente en fruit, open aan de voorkant",
    },
    [
      { id: "crates-1", label: "Produce Crates", x: 0.25, z: 0.25, width: 1.25, depth: 0.8, height: 1.15, color: WOOD },
      { id: "crates-2", label: "Produce Crates", x: 1.5, z: 0.25, width: 1.25, depth: 0.8, height: 1.15, color: WOOD },
    ], { needsSolidWall: ["north", "east", "west"], onAsk: true, ownRoom: true, openFront: true }),
];

/** An office for the template builder, but visitors come in: only on request, like firmLayouts.ts. */
export const INFO_PRESETS: LayoutPreset[] = [
  preset("tourist-info",
    { ro: "Punct de informare", en: "Information Point", nl: "Informatiepunt" },
    {
      ro: "Ghișeu pentru un consilier, perete cu pliante și bancă la fereastră",
      en: "Desk for one adviser, a wall of leaflets and a bench at the window",
      nl: "Balie voor één adviseur, een folderwand en een bank bij het raam",
    },
    [
      { id: "leaflets-1", label: "Leaflet Wall", x: 0.25, z: 0.25, width: 1.25, depth: 0.2, height: 1.9, color: WOOD },
      { id: "leaflets-2", label: "Leaflet Wall", x: 1.5, z: 0.25, width: 1.25, depth: 0.2, height: 1.9, color: WOOD },
      { id: "desk", label: "Information Counter", x: 1.55, z: 1.25, width: 1.2, depth: 0.5, height: 0.9, color: WOOD },
      { id: "chair", label: "Office Chair", x: 1.85, z: 0.52, width: 0.65, depth: 0.65, height: 1.0, color: DARK },
      { id: "bench", label: "Waiting Bench", x: 0.25, z: 1.0, width: 0.4, depth: 1.5, height: 0.45, color: WOOD, facing: "east" },
    ], { needsSolidWall: ["north", "east"], onAsk: true }),
];
