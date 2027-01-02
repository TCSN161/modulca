/**
 * Rooms for services (2 Jan 2027): barber shop, massage and yoga, photo and podcast studio, pet grooming, and the two
 * halves of a bicycle repair shop. Street door on the south, window on the east, like shopLayouts.ts.
 * `innerDoor`: the second room of a template, entered from the first one; a window where its street door would be.
 * Furniture on the back wall runs from corner to corner (Costin, 2 Jan 2027).
 */
import type { LayoutPreset, PresetText } from "./layouts";

const preset = (id: string, name: PresetText, about: PresetText, furniture: LayoutPreset["furniture"], more: Partial<LayoutPreset> = {}): LayoutPreset => ({
  id, label: name.en, description: about.en, name, about, tier: "free", furniture, needsSolidWall: ["north"], door: { swing: "out" }, ...more,
});

const WOOD = "#C4A882";
const DARK = "#333333";
const WHITE = "#F0EDE5";
const LEATHER = "#8A4B35";
const SAGE = "#8A9A7B";

export const SERVICE_PRESETS: LayoutPreset[] = [
  preset("barber-chairs",
    { ro: "Două scaune de frizerie", en: "Two Barber Chairs", nl: "Twee kappersstoelen" },
    {
      ro: "Două locuri de lucru cu oglinzi luminate și blat lung pentru instrumente",
      en: "Two work places with lit mirrors and a long worktop for tools",
      nl: "Twee werkplekken met verlichte spiegels en een lang werkblad",
    },
    [
      { id: "station-1", label: "Barber Station", x: 0.25, z: 0.25, width: 1.25, depth: 0.35, height: 0.9, color: WOOD },
      { id: "station-2", label: "Barber Station", x: 1.5, z: 0.25, width: 1.25, depth: 0.35, height: 0.9, color: WOOD },
      { id: "mirror-1", label: "Barber Mirror", x: 0.36, z: 0.25, width: 0.9, depth: 0.05, height: 0.9, color: WHITE, mountY: 1.0 },
      { id: "mirror-2", label: "Barber Mirror", x: 1.58, z: 0.25, width: 0.9, depth: 0.05, height: 0.9, color: WHITE, mountY: 1.0 },
      { id: "chair-1", label: "Barber Chair", x: 0.5, z: 0.9, width: 0.62, depth: 0.87, height: 1.1, color: LEATHER, facing: "north" },
      { id: "chair-2", label: "Barber Chair", x: 1.72, z: 0.9, width: 0.62, depth: 0.87, height: 1.1, color: LEATHER, facing: "north" },
    ], { needsSolidWall: ["north", "west"] }),
  preset("yoga-mats",
    { ro: "Două saltele de yoga", en: "Two Yoga Mats", nl: "Twee yogamatten" },
    {
      ro: "Loc liber pentru două saltele, rafturi joase cu accesorii și o oglindă rotundă",
      en: "Free floor for two mats, low shelves with accessories and a round mirror",
      nl: "Vrije vloer voor twee matten, lage planken met accessoires en een ronde spiegel",
    },
    [
      { id: "shelf-1", label: "Yoga Shelf", x: 0.25, z: 0.25, width: 1.25, depth: 0.35, height: 0.8, color: WOOD },
      { id: "shelf-2", label: "Yoga Shelf", x: 1.5, z: 0.25, width: 1.25, depth: 0.35, height: 0.8, color: WOOD },
      { id: "plants", label: "Potted Plants", x: 0.25, z: 0.25, width: 0.75, depth: 0.28, height: 0.32, color: "#5E8A4A", mountY: 0.8 },
      { id: "mirror", label: "Round Mirror", x: 1.05, z: 0.25, width: 0.9, depth: 0.04, height: 0.9, color: WHITE, mountY: 1.2 },
      { id: "mat-1", label: "Studio Mat", x: 0.8, z: 0.8, width: 0.6, depth: 1.75, height: 0.01, color: "#3F7F86" },
      { id: "mat-2", label: "Studio Mat", x: 1.8, z: 0.8, width: 0.6, depth: 1.75, height: 0.01, color: "#3F7F86" },
    ], { needsSolidWall: ["north", "west"] }),
  preset("photo-set",
    { ro: "Colț foto cu fundal", en: "Photo Corner with Backdrop", nl: "Fotohoek met achtergrond" },
    {
      ro: "Fundal de hârtie lat de 1,75 m, două lumini și loc pentru aparat",
      en: "A 1.75 m wide paper backdrop, two lights and room for the camera",
      nl: "Een papieren achtergrond van 1,75 m, twee lampen en ruimte voor de camera",
    },
    [
      { id: "backdrop", label: "Paper Backdrop", x: 0.625, z: 0.25, width: 1.75, depth: 0.25, height: 2.19, color: "#E9C9B4" },
      { id: "sweep", label: "Paper Sweep", x: 0.68, z: 0.38, width: 1.64, depth: 1.2, height: 0.01, color: "#E9C9B4" },
      { id: "light-1", label: "Studio Light", x: 0.28, z: 1.0, width: 0.41, depth: 0.52, height: 1.95, color: DARK, facing: "east" },
      { id: "light-2", label: "Studio Light", x: 2.31, z: 1.0, width: 0.41, depth: 0.52, height: 1.95, color: DARK, facing: "west" },
      { id: "stool", label: "Bar Stool", x: 1.325, z: 0.75, width: 0.35, depth: 0.35, height: 0.7, color: WOOD },
      { id: "camera", label: "Camera Tripod", x: 1.23, z: 1.88, width: 0.54, depth: 0.45, height: 1.48, color: DARK, facing: "north" },
    ], { needsSolidWall: ["north", "east", "west"], door: { position: "right", swing: "out" } }),
  preset("pet-grooming",
    { ro: "Salon pentru câini și pisici", en: "Pet Grooming", nl: "Trimsalon" },
    {
      ro: "Cadă ridicată cu treaptă, masă de tuns cu braț, rafturi pentru prosoape și șampoane",
      en: "Raised bath with a step, a grooming table with an arm, shelves for towels and shampoo",
      nl: "Verhoogd bad met opstap, een trimtafel met arm, planken voor handdoeken en shampoo",
    },
    [
      { id: "bath", label: "Pet Bath", x: 0.25, z: 0.25, width: 0.7, depth: 1.2, height: 1.25, color: WHITE, facing: "east" },
      { id: "step", label: "Pet Step", x: 0.25, z: 1.45, width: 0.5, depth: 0.4, height: 0.46, color: WOOD, facing: "south" },
      { id: "towels-1", label: "Towel Shelf", x: 0.95, z: 0.25, width: 0.9, depth: 0.35, height: 1.8, color: WOOD },
      { id: "towels-2", label: "Low Towel Shelf", x: 1.85, z: 0.25, width: 0.9, depth: 0.35, height: 0.9, color: WOOD },
      { id: "table", label: "Grooming Table", x: 1.55, z: 1.2, width: 0.6, depth: 1.0, height: 1.44, color: "#3F7F86", facing: "west" },
    ], { needsSolidWall: ["north", "west"], door: { position: "left", swing: "out" } }),
  preset("barber-wash",
    { ro: "Spălător și așteptare", en: "Wash Unit and Waiting", nl: "Wasunit en wachtruimte" },
    {
      ro: "Un spălător cu scaun, rafturi pentru prosoape și o canapea de așteptare",
      en: "A wash unit with a seat, shelves for towels and a waiting sofa",
      nl: "Een wasunit met stoel, planken voor handdoeken en een wachtbank",
    },
    [
      { id: "wash", label: "Wash Unit", x: 0.25, z: 0.25, width: 0.7, depth: 1.25, height: 1.0, color: LEATHER },
      { id: "towels-1", label: "Towel Shelf", x: 0.95, z: 0.25, width: 0.9, depth: 0.35, height: 1.8, color: WOOD },
      { id: "towels-2", label: "Towel Shelf", x: 1.85, z: 0.25, width: 0.9, depth: 0.35, height: 1.8, color: WOOD },
      { id: "sofa", label: "Waiting Sofa", x: 0.25, z: 2.0, width: 1.4, depth: 0.75, height: 0.78, color: SAGE, facing: "north" },
    ], { needsSolidWall: ["north", "east", "west"], onAsk: true, ownRoom: true, innerDoor: "east", door: {} }),
  preset("massage-room",
    { ro: "Masă de masaj", en: "Massage Table", nl: "Massagetafel" },
    {
      ro: "Masă de masaj cu loc liber de ambele părți și rafturi pentru prosoape",
      en: "A massage table with free space on both sides and shelves for towels",
      nl: "Een massagetafel met vrije ruimte aan beide kanten en planken voor handdoeken",
    },
    [
      { id: "towels-1", label: "Towel Shelf", x: 0.25, z: 0.25, width: 1.25, depth: 0.35, height: 1.8, color: WOOD },
      { id: "towels-2", label: "Towel Shelf", x: 1.5, z: 0.25, width: 1.25, depth: 0.35, height: 1.8, color: WOOD },
      { id: "table", label: "Massage Table", x: 1.1, z: 0.82, width: 0.7, depth: 1.9, height: 0.75, color: WHITE },
    ], { needsSolidWall: ["north", "east", "west"], onAsk: true, ownRoom: true, innerDoor: "east", door: {} }),
  preset("podcast-room",
    { ro: "Masă cu două microfoane", en: "Table with Two Microphones", nl: "Tafel met twee microfoons" },
    {
      ro: "Masă rotundă pentru două persoane, două microfoane și panouri moi pe perete",
      en: "A round table for two, two microphones and soft panels on the wall",
      nl: "Een ronde tafel voor twee, twee microfoons en zachte panelen aan de wand",
    },
    [
      { id: "panels-1", label: "Acoustic Panels", x: 0.25, z: 0.25, width: 1.25, depth: 0.05, height: 1.19, color: SAGE, mountY: 0.85 },
      { id: "panels-2", label: "Acoustic Panels", x: 1.5, z: 0.25, width: 1.25, depth: 0.05, height: 1.19, color: SAGE, mountY: 0.85 },
      { id: "table", label: "Podcast Table", x: 1.2, z: 0.75, width: 0.9, depth: 0.9, height: 1.09, color: WOOD },
      { id: "chair-1", label: "Chair", x: 0.77, z: 1.0, width: 0.41, depth: 0.41, height: 0.82, color: WOOD, facing: "east" },
      { id: "chair-2", label: "Chair", x: 2.12, z: 1.0, width: 0.41, depth: 0.41, height: 0.82, color: WOOD, facing: "west" },
    ], { onAsk: true, ownRoom: true, innerDoor: "west", door: {} }),
];

/** Small shops (room type "small-shop"): the closed half with the counter, and the covered workshop, open at the front. */
export const BIKE_PRESETS: LayoutPreset[] = [
  preset("bike-counter",
    { ro: "Tejghea și piese de bicicletă", en: "Counter and Bicycle Parts", nl: "Balie en fietsonderdelen" },
    {
      ro: "Tejghea cu casă, rafturi pentru piese și loc pentru bicicleta adusă",
      en: "A counter with a till, shelves for parts and room for the bike brought in",
      nl: "Een balie met kassa, planken voor onderdelen en ruimte voor de gebrachte fiets",
    },
    [
      { id: "parts-1", label: "Parts Shelf", x: 0.25, z: 0.25, width: 1.25, depth: 0.3, height: 1.74, color: WOOD },
      { id: "parts-2", label: "Parts Shelf", x: 1.5, z: 0.25, width: 1.25, depth: 0.3, height: 1.74, color: WOOD },
      { id: "till", label: "Till Counter", x: 0.25, z: 1.25, width: 1.2, depth: 0.5, height: 0.9, color: WOOD },
    ], { needsSolidWall: ["north", "east", "west"] }),
  preset("bike-workshop",
    { ro: "Atelier de biciclete, deschis", en: "Open Bicycle Workshop", nl: "Open fietsenwerkplaats" },
    {
      ro: "Banc de lucru de 2,20 m cu panou de scule și stand de reparații, deschis în față",
      en: "A 2.20 m workbench with a tool board and a repair stand, open at the front",
      nl: "Een werkbank van 2,20 m met gereedschapsbord en een reparatiestandaard, open aan de voorkant",
    },
    [
      { id: "bench", label: "Bike Workbench", x: 0.25, z: 0.25, width: 2.2, depth: 0.6, height: 1.04, color: WOOD },
      { id: "tools", label: "Tool Board", x: 0.25, z: 0.25, width: 2.2, depth: 0.04, height: 0.8, color: WHITE, mountY: 1.15 },
      { id: "compressor", label: "Air Compressor", x: 2.45, z: 0.25, width: 0.3, depth: 0.55, height: 0.65, color: DARK },
      { id: "stand", label: "Repair Stand", x: 0.95, z: 1.75, width: 1.7, depth: 0.58, height: 1.49, color: DARK },
    ], { needsSolidWall: ["north", "east", "west"], onAsk: true, ownRoom: true, openFront: true, innerDoor: "west", door: {} }),
];
