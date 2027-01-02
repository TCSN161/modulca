/**
 * Furniture of the public models that the room presets did not have (Costin, 2 Jan 2027): what the picture
 * shows is what opens in 3D. Same frame and rules as layouts.ts. Used only when a model asks for it
 * (`onAsk`): these never furnish another building by themselves.
 */
import type { LayoutPreset, PresetText } from "./layouts";

const preset = (id: string, name: PresetText, about: PresetText, furniture: LayoutPreset["furniture"], more: Partial<LayoutPreset> = {}): LayoutPreset => ({
  id, label: name.en, description: about.en, name, about, tier: "free", furniture, onAsk: true, ...more,
});

const WOOD = "#C4A882";
const METAL = "#555555";

const terrace = (id: string, name: PresetText, z: number, planter: boolean): LayoutPreset => preset(id, name,
  { ro: "Două scaune și o măsuță", en: "Two chairs and a side table", nl: "Twee stoelen en een bijzettafel" },
  [
    { id: "chair-w", label: "Outdoor Chair", x: 0.45, z, width: 0.6, depth: 0.55, height: 0.85, color: WOOD, facing: "east" },
    { id: "side", label: "Side Table", x: 1.2, z: z + 0.05, width: 0.45, depth: 0.45, height: 0.5, color: WOOD },
    { id: "chair-e", label: "Outdoor Chair", x: 1.8, z, width: 0.6, depth: 0.55, height: 0.85, color: WOOD, facing: "west" },
    ...(planter ? [{ id: "planter", label: "Planter", x: 1.8, z: 0.3, width: 0.8, depth: 0.3, height: 0.62, color: "#4F7942" }] : []),
  ]);

export const USE_PRESETS: Record<string, LayoutPreset[]> = {
  "garden-office": [
    preset("gym",
      { ro: "Sală de sport", en: "Home Gym", nl: "Fitnessruimte" },
      { ro: "Rack, gantere, bancă și saltea", en: "Rack, dumbbells, bench and mat", nl: "Rek, dumbbells, bank en mat" },
      [
        { id: "rack", label: "Gym Rack", x: 0.3, z: 0.3, width: 1.35, depth: 0.86, height: 2.1, color: METAL },
        { id: "dumbbells", label: "Dumbbell Rack", x: 1.72, z: 0.25, width: 1.0, depth: 0.5, height: 0.8, color: METAL },
        { id: "bench", label: "Gym Bench", x: 1.3, z: 1.17, width: 1.3, depth: 0.6, height: 0.45, color: METAL, facing: "east" },
        { id: "mat", label: "Floor Mat", x: 0.27, z: 1.72, width: 0.78, depth: 1.0, height: 0.05, color: "#333333" },
      ], { needsSolidWall: ["north", "west"] }),
  ],
  bedroom: [
    // beside a bathroom: the bed lies under the west window, so the east wall is free for the bathroom door
    preset("guest-suite",
      { ro: "Cameră de oaspeți cu baie alături", en: "Guest Room next to a Bathroom", nl: "Logeerkamer naast een badkamer" },
      { ro: "Pat 90 × 200 cu raft la cap, dulap și masă rabatabilă", en: "90 × 200 bed with a headboard shelf, wardrobe and fold-down table", nl: "Bed 90 × 200 met plank aan het hoofdeinde, kast en klaptafel" },
      [
        { id: "headboard", label: "Headboard Shelf", x: 0.25, z: 0.25, width: 0.9, depth: 0.3, height: 0.9, color: WOOD },
        { id: "bed", label: "Single Bed", x: 0.25, z: 0.55, width: 0.9, depth: 2.0, height: 0.45, color: "#8B7355" },
        { id: "table", label: "Fold-down Table", x: 1.2, z: 0.25, width: 0.7, depth: 0.6, height: 0.75, color: WOOD },
        { id: "chair", label: "Chair", x: 1.35, z: 0.9, width: 0.41, depth: 0.41, height: 0.82, color: METAL, facing: "north" },
        { id: "wardrobe", label: "Wardrobe", x: 1.95, z: 0.25, width: 0.8, depth: 0.51, height: 2.2, color: "#A0926B" },
      ], { needsSolidWall: ["north", "east"], door: { position: "right" } }),
  ],
  living: [
    preset("music",
      { ro: "Cameră de muzică", en: "Music Room", nl: "Muziekkamer" },
      { ro: "Pian digital, două boxe, chitară și canapea", en: "Stage piano, two speakers, a guitar and a sofa", nl: "Stagepiano, twee luidsprekers, een gitaar en een bank" },
      [
        { id: "speaker-w", label: "Speaker", x: 0.3, z: 0.27, width: 0.3, depth: 0.3, height: 0.88, color: "#262626" },
        { id: "piano", label: "Stage Piano", x: 0.75, z: 0.3, width: 1.35, depth: 0.42, height: 0.82, color: "#1C1C19" },
        { id: "speaker-e", label: "Speaker", x: 2.3, z: 0.27, width: 0.3, depth: 0.3, height: 0.88, color: "#262626" },
        { id: "stool", label: "Bar Stool", x: 1.25, z: 0.95, width: 0.35, depth: 0.35, height: 0.7, color: WOOD },
        { id: "guitar", label: "Guitar", x: 0.3, z: 1.2, width: 0.3, depth: 0.4, height: 1.1, color: "#9A5A24", facing: "east" },
        { id: "sofa", label: "Sofa", x: 1.95, z: 1.15, width: 0.8, depth: 1.4, height: 0.78, color: "#6E7E5A", facing: "west" },
      ], { needsSolidWall: ["west"] }),
  ],
  workshop: [
    preset("painting",
      { ro: "Atelier de pictură", en: "Painting Studio", nl: "Schilderatelier" },
      { ro: "Șevalet, masă de lucru și raft", en: "Easel, work table and shelving", nl: "Ezel, werktafel en stelling" },
      [
        { id: "easel", label: "Easel", x: 0.25, z: 1.65, width: 0.6, depth: 0.7, height: 1.65, color: WOOD, facing: "east" },
        { id: "table", label: "Desk", x: 0.25, z: 0.25, width: 1.2, depth: 0.6, height: 0.75, color: WOOD },
        { id: "shelf", label: "Wood Shelving", x: 1.65, z: 0.25, width: 0.89, depth: 0.5, height: 1.79, color: WOOD },
        { id: "stool", label: "Bar Stool", x: 0.68, z: 0.95, width: 0.35, depth: 0.35, height: 0.7, color: WOOD },
      ], { needsSolidWall: ["north", "east", "west"] }),
    preset("technical",
      { ro: "Spațiu tehnic", en: "Technical Room", nl: "Technische ruimte" },
      {
        ro: "Rezervor de apă caldă, baterie, tablou electric, chiuvetă, mașină de spălat și raft",
        en: "Hot water tank, battery, electrical panel, sink, washing machine and shelving",
        nl: "Warmwatervat, batterij, meterkast, spoelbak, wasmachine en stelling",
      },
      [
        { id: "tank", label: "Buffer Tank", x: 0.25, z: 0.25, width: 0.6, depth: 0.6, height: 1.7, color: "#E6E6E2" },
        { id: "battery", label: "Battery Cabinet", x: 1.1, z: 0.25, width: 0.6, depth: 0.25, height: 1.0, color: "#E6E6E2" },
        { id: "panel", label: "Electrical Cabinet", x: 1.1, z: 0.25, width: 0.6, depth: 0.15, height: 0.7, color: "#E6E6E2", mountY: 1.25 },
        { id: "sink", label: "Sink Cabinet", x: 2.15, z: 0.25, width: 0.6, depth: 0.8, height: 0.9, color: WOOD, facing: "west" },
        { id: "washer", label: "Washer", x: 2.15, z: 1.05, width: 0.6, depth: 0.6, height: 0.85, color: "#F0F0F0", facing: "west" },
        { id: "shelf", label: "Steel Shelving", x: 0.25, z: 0.95, width: 0.55, depth: 0.85, height: 1.9, color: "#9AA0A3", facing: "east" },
      ], { needsSolidWall: ["north", "west"] }),
  ],
  terrace: [
    terrace("two-chairs", { ro: "Două scaune", en: "Two Chairs", nl: "Twee stoelen" }, 1.25, true),
    terrace("two-chairs-front", { ro: "Două scaune în față", en: "Two Chairs in Front", nl: "Twee stoelen vooraan" }, 1.6, false),
  ],
  gazebo: [
    // "lounge" with the sofa at the side, so the way from the kitchen behind it stays open
    preset("lounge-side",
      { ro: "Colț de relaxare, canapeaua pe lateral", en: "Lounge with the Sofa at the Side", nl: "Loungehoek, bank aan de zijkant" },
      { ro: "Canapea de exterior, două fotolii și o măsuță joasă", en: "Outdoor sofa, two chairs and a low table", nl: "Buitenbank, twee stoelen en een lage tafel" },
      [
        { id: "sofa", label: "Outdoor Sofa", x: 0.25, z: 0.3, width: 0.8, depth: 1.8, height: 0.7, color: "#8B7355", facing: "east" },
        { id: "coffee-table", label: "Coffee Table", x: 1.4, z: 0.85, width: 0.5, depth: 0.8, height: 0.4, color: "#D4A76A", facing: "east" },
        { id: "chair-w", label: "Outdoor Chair", x: 1.15, z: 2.1, width: 0.55, depth: 0.6, height: 0.85, color: "#A0784C", facing: "north" },
        { id: "chair-e", label: "Outdoor Chair", x: 1.85, z: 2.1, width: 0.55, depth: 0.6, height: 0.85, color: "#A0784C", facing: "north" },
      ]),
    // the car is longer than a module: it stands in both, so it is drawn past the edge of this one (`outside`)
    preset("carport",
      { ro: "Adăpost auto", en: "Carport", nl: "Carport, voorste helft" },
      { ro: "Loc pentru o mașină de 4,40 m, deschis pe laturi", en: "Room for a 4.40 m car, open at the sides", nl: "Plaats voor een auto van 4,40 m, open aan de zijkanten" },
      [{ id: "car", label: "Car", x: 0.6, z: 0.6, width: 4.4, depth: 1.8, height: 1.5, color: "#3B4A50", facing: "west", outside: true }]),
    preset("carport-rear",
      { ro: "Adăpost auto, a doua jumătate", en: "Carport, second half", nl: "Carport, tweede helft" },
      { ro: "Liber: partea din spate a mașinii și intrarea", en: "Free: the rear of the car and the way in", nl: "Vrij: de achterkant van de auto en de inrit" },
      []),
  ],
};
