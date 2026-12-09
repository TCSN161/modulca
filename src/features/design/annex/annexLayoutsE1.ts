/**
 * 5.19 — E1 presets (W50): artist studio, garden lounge and the "creative"
 * variant of the workshop (Costin's 4 Dec backlog §1: "atelier creativ = alt mobilier").
 *
 * Same frame as annexLayouts.ts: metres on the 3 × 3 m module, interior
 * 0.25–2.75 (2.50 × 2.50, 25 cm walls), X west → east, Z north → south,
 * door centred south (DOOR_ZONE x 1.05–1.95, z 1.85–2.75 kept free).
 * annexLayouts.ts merges these by module type.
 *
 * Walls (annexTypes.ts ANNEX_DEFAULT_WALLS): artist studio = door south, window
 * north (north light), east / west solid; garden lounge = open south front, N/E/W solid.
 *
 * Sizes are the real-size models of 3.15 / 3.17 where one exists (desk 120 × 60,
 * office chair 66 × 63, bar stool 35, drawer unit 42 × 55, wood shelving 89 × 50,
 * workbench 120 × 60, pegboard 120, deck box 120 × 55, garden table 120 × 80,
 * garden armchair 55 × 60, planter 50) and placeholders otherwise
 * (easel 70 × 60, prep table 120 × 60, outdoor sofa = old kit sofa).
 * Missing models are listed for Chat 3 in the 5.19 hand-over.
 */
import type { RoomLayouts } from "../layouts";

export const E1_ROOM_LAYOUTS: RoomLayouts[] = [
  // ─── Artist studio (north light, door south) ──────────────────────
  {
    moduleType: "artist-studio",
    presets: [
      {
        id: "easel",
        label: "Easel + Work Table",
        description: "Easel and shelving on the west wall, side light from the north window, standing work table and flat-file drawers on the east wall",
        tier: "free",
        name: { ro: "Șevalet + masă de lucru", en: "Easel + work table", nl: "Ezel + werktafel" },
        about: {
          ro: "Șevalet și raft pe peretele de vest, cu lumină laterală de la fereastra de nord; masă de lucru în picioare și sertare pentru planșe pe peretele de est",
          en: "Easel and shelving on the west wall, side light from the north window, standing work table and flat-file drawers on the east wall",
          nl: "Ezel en stelling tegen de westwand, zijlicht van het noordraam; sta-werktafel en ladeblok voor tekeningen tegen de oostwand",
        },
        needsSolidWall: ["south", "west"],
        furniture: [
          // tall items stay ≥ 40 cm from the north window (GEN-07); the easel backs the west wall (GEN-13)
          { id: "easel", label: "Easel", x: 0.25, z: 0.7, width: 0.6, depth: 0.7, height: 1.9, color: "#8B6B47", facing: "east" },
          { id: "shelf", label: "Wood Shelving", x: 0.25, z: 1.6, width: 0.5, depth: 0.89, height: 1.79, color: "#C8A165", facing: "east" },
          { id: "stool", label: "Bar Stool", x: 1.15, z: 0.9, width: 0.35, depth: 0.35, height: 0.7, color: "#333333", facing: "west" },
          { id: "table", label: "Prep Table", x: 2.15, z: 0.25, width: 0.6, depth: 1.2, height: 0.9, color: "#C8B89A", facing: "west" },
          { id: "drawers", label: "Drawer Unit", x: 2.2, z: 1.55, width: 0.55, depth: 0.42, height: 0.57, color: "#F0EDE5", facing: "west" },
        ],
      },
      {
        id: "drawing",
        label: "Drawing Desk + Easel",
        description: "Desk on the solid east wall, easel and shelving on the west wall, window to the side of both",
        tier: "free",
        name: { ro: "Birou de desen + șevalet", en: "Drawing desk + easel", nl: "Tekentafel + ezel" },
        about: {
          ro: "Birou pe peretele plin de est, șevalet și raft pe peretele de vest, fereastra în lateral pentru amândouă",
          en: "Desk on the solid east wall, easel and shelving on the west wall, window to the side of both",
          nl: "Bureau tegen de dichte oostwand, ezel en stelling tegen de westwand, het raam opzij van beide",
        },
        needsSolidWall: ["south", "west"],
        furniture: [
          { id: "desk", label: "Office Desk", x: 2.15, z: 0.25, width: 0.6, depth: 1.2, height: 0.74, color: "#C8A165", facing: "west" },
          { id: "chair", label: "Office Chair", x: 1.4, z: 0.7, width: 0.63, depth: 0.66, height: 1.0, color: "#333333", facing: "east" },
          { id: "easel", label: "Easel", x: 0.25, z: 0.7, width: 0.6, depth: 0.7, height: 1.9, color: "#8B6B47", facing: "east" },
          { id: "shelf", label: "Wood Shelving", x: 0.25, z: 1.6, width: 0.5, depth: 0.89, height: 1.79, color: "#C8A165", facing: "east" },
        ],
      },
    ],
  },
  // ─── Garden lounge (open south front, base for a later pool house) ─
  {
    moduleType: "garden-lounge",
    presets: [
      {
        id: "sofa",
        label: "Sofa Lounge",
        description: "Outdoor sofa on the back wall, armchair, low table, cushion box and a planter",
        tier: "free",
        name: { ro: "Canapea + fotoliu", en: "Sofa lounge", nl: "Bank + fauteuil" },
        about: {
          ro: "Canapea de exterior pe peretele din spate, fotoliu, măsuță joasă, ladă pentru perne și o jardinieră",
          en: "Outdoor sofa on the back wall, armchair, low table, cushion box and a planter",
          nl: "Buitenbank tegen de achterwand, fauteuil, lage tafel, kussenbox en een plantenbak",
        },
        needsSolidWall: ["north", "east"],
        furniture: [
          { id: "sofa", label: "Outdoor Sofa", x: 0.25, z: 0.25, width: 1.8, depth: 0.8, height: 0.7, color: "#8B7355" },
          { id: "planter", label: "Planter", x: 2.25, z: 0.25, width: 0.5, depth: 0.5, height: 0.97, color: "#9E9A90" },
          { id: "deck-box", label: "Deck Box", x: 0.25, z: 1.45, width: 0.55, depth: 1.2, height: 0.6, color: "#6B6B6B", facing: "east" },
          { id: "coffee-table", label: "Coffee Table", x: 1.1, z: 1.5, width: 0.8, depth: 0.5, height: 0.4, color: "#D4A76A" },
          { id: "chair", label: "Outdoor Chair", x: 2.15, z: 1.45, width: 0.6, depth: 0.55, height: 0.85, color: "#A0784C", facing: "west" },
        ],
      },
      {
        id: "dining",
        label: "Garden Table for Four",
        description: "Table for four under the roof, cushion box on the east wall; open front to the garden",
        tier: "free",
        name: { ro: "Masă pentru patru", en: "Garden table for four", nl: "Tuintafel voor vier" },
        about: {
          ro: "Masă pentru patru sub acoperiș, ladă pentru perne pe peretele de est; fața deschisă spre grădină",
          en: "Table for four under the roof, cushion box on the east wall; open front to the garden",
          nl: "Tafel voor vier onder het dak, kussenbox tegen de oostwand; open voorkant naar de tuin",
        },
        furniture: [
          { id: "table", label: "Garden Table", x: 0.55, z: 0.95, width: 1.2, depth: 0.8, height: 0.74, color: "#8B6B47" },
          { id: "chair-nw", label: "Outdoor Chair", x: 0.6, z: 0.3, width: 0.55, depth: 0.6, height: 0.85, color: "#A0784C" },
          { id: "chair-ne", label: "Outdoor Chair", x: 1.2, z: 0.3, width: 0.55, depth: 0.6, height: 0.85, color: "#A0784C" },
          { id: "chair-sw", label: "Outdoor Chair", x: 0.6, z: 1.8, width: 0.55, depth: 0.6, height: 0.85, color: "#A0784C", facing: "north" },
          { id: "chair-se", label: "Outdoor Chair", x: 1.2, z: 1.8, width: 0.55, depth: 0.6, height: 0.85, color: "#A0784C", facing: "north" },
          { id: "deck-box", label: "Deck Box", x: 2.2, z: 0.25, width: 0.55, depth: 1.2, height: 0.6, color: "#6B6B6B", facing: "west" },
        ],
      },
    ],
  },
  // ─── Workshop: "creative" variant (craft room) ─────────────────────
  {
    moduleType: "workshop",
    presets: [
      {
        id: "creative",
        label: "Creative Workshop",
        description: "Craft bench with a tool wall and stool, drawer unit, wood shelving on the east wall",
        tier: "free",
        name: { ro: "Atelier creativ", en: "Creative workshop", nl: "Creatieve werkplaats" },
        about: {
          ro: "Banc pentru lucru manual cu panou de scule și taburet, corp cu sertare, rafturi din lemn pe peretele de est",
          en: "Craft bench with a tool wall and stool, drawer unit, wood shelving on the east wall",
          nl: "Hobbywerkbank met gereedschapswand en kruk, ladeblok, houten stellingen tegen de oostwand",
        },
        needsSolidWall: ["north", "east"],
        furniture: [
          { id: "workbench", label: "Workbench", x: 0.25, z: 0.25, width: 1.2, depth: 0.6, height: 0.84, color: "#B08D57" },
          { id: "tool-wall", label: "Tool Wall", x: 0.25, z: 0.25, width: 1.2, depth: 0.05, height: 0.8, color: "#C8A165", mountY: 1.0 },
          { id: "drawers", label: "Drawer Unit", x: 1.5, z: 0.25, width: 0.42, depth: 0.55, height: 0.57, color: "#F0EDE5" },
          { id: "stool", label: "Bar Stool", x: 0.65, z: 0.95, width: 0.35, depth: 0.35, height: 0.7, color: "#333333", facing: "north" },
          { id: "shelf-1", label: "Wood Shelving", x: 2.25, z: 0.25, width: 0.5, depth: 0.89, height: 1.79, color: "#C8A165", facing: "west" },
          { id: "shelf-2", label: "Wood Shelving", x: 2.25, z: 1.14, width: 0.5, depth: 0.89, height: 1.79, color: "#C8A165", facing: "west" },
        ],
      },
    ],
  },
];
