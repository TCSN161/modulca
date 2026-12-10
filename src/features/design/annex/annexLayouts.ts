/**
 * 5.12 — presets for the annex room types (first product "Anexă < 20 m²").
 *
 * Same frame as layouts.ts: metres on the 3 × 3 m module, real interior
 * 0.25–2.75 m, X west → east, Z north → south, default door centred south
 * (DOOR_ZONE x 1.05–1.95, z 1.85–2.75 kept free). Type-only import from
 * layouts.ts (layouts.ts spreads ANNEX_ROOM_LAYOUTS into ROOM_LAYOUTS).
 *
 * Sizes from B0 §1 (`docs/research/2026-12-02-B0-real-furniture-sources.md`):
 *  - gazebo: picnic table 183 × 76 × 74, bench 51–61 deep (45 used), lounger 70 × 195;
 *  - summer kitchen: counter / sink 80 × 60 × 90, under-counter fridge 55 × 58 × 85,
 *    prep table 120 × 60 × 90, 3-burner gas grill 126 × 61 × 116 kept 61 cm from
 *    combustibles on all sides and above → drawn OUTSIDE the module (`outside`),
 *    61 cm off the east wall, never under the timber roof (B0 §0 #2);
 *  - sauna: partitioned cabin 250 × 150 × 210 ≈ 7.9 m³ for a 6 kW wall heater
 *    rated 5–8 m³ (B0 §0 #3), heater 48 × 31 × 54 at 20 cm above the floor,
 *    benches 50 / 40 / 60 deep, upper seat 100 (≥ 110 to the 210 cabin ceiling);
 *  - workshop: workbench 120 × 60 × 84, steel shelving 85 × 55 × 190, wood shelving
 *    89 × 50 × 179, tool wall 120 × 5 × 80 at 100, mower bay 60 × 160 × 110;
 *  - garden office: desk 120 × 60–70 × 74 (B0 minimum; 160 × 80 does not leave the
 *    chair zone in 2.5 m with a bookshelf), office chair 65 × 65 × 100, sofa 160 × 85 × 80.
 * Labels map to the B0 / 3.15 model types in annexTypes.ts ANNEX_LABEL_TAGS.
 */
import type { RoomLayouts } from "../layouts";
import { E1_ROOM_LAYOUTS } from "./annexLayoutsE1";

const LOT1_LAYOUTS: RoomLayouts[] = [
  // ─── Gazebo / covered terrace (open sides: no DOOR_ZONE) ─────────
  {
    moduleType: "gazebo",
    presets: [
      {
        id: "picnic",
        label: "Picnic Table",
        description: "6-seat table with two benches under the roof",
        tier: "free",
        name: { ro: "Masă de picnic", en: "Picnic table", nl: "Picknicktafel" },
        about: { ro: "Masă de 6 locuri cu două bănci sub acoperiș", en: "6-seat table with two benches under the roof", nl: "Tafel voor 6 met twee banken onder het dak" },
        furniture: [
          { id: "bench-n", label: "Garden Bench", x: 0.585, z: 0.25, width: 1.83, depth: 0.45, height: 0.45, color: "#A0784C" },
          { id: "table", label: "Picnic Table", x: 0.585, z: 0.7, width: 1.83, depth: 0.76, height: 0.74, color: "#8B6B47" },
          { id: "bench-s", label: "Garden Bench", x: 0.585, z: 1.46, width: 1.83, depth: 0.45, height: 0.45, color: "#A0784C", facing: "north" },
        ],
      },
      {
        id: "lounge",
        label: "Gazebo Lounge",
        description: "Outdoor sofa, two chairs and a low table",
        tier: "free",
        name: { ro: "Colț de relaxare", en: "Gazebo lounge", nl: "Loungehoek" },
        about: { ro: "Canapea de exterior, două fotolii și o măsuță joasă", en: "Outdoor sofa, two chairs and a low table", nl: "Buitenbank, twee stoelen en een lage tafel" },
        furniture: [
          { id: "sofa", label: "Outdoor Sofa", x: 0.6, z: 0.25, width: 1.8, depth: 0.8, height: 0.7, color: "#8B7355" },
          { id: "chair-w", label: "Outdoor Chair", x: 0.3, z: 1.4, width: 0.6, depth: 0.55, height: 0.85, color: "#A0784C", facing: "east" },
          { id: "coffee-table", label: "Coffee Table", x: 1.1, z: 1.4, width: 0.8, depth: 0.5, height: 0.4, color: "#D4A76A" },
          { id: "chair-e", label: "Outdoor Chair", x: 2.1, z: 1.4, width: 0.6, depth: 0.55, height: 0.85, color: "#A0784C", facing: "west" },
        ],
      },
      {
        id: "loungers",
        label: "Sun Loungers",
        description: "Two loungers and a side table in the shade",
        tier: "free",
        name: { ro: "Șezlonguri", en: "Sun loungers", nl: "Ligbedden" },
        about: { ro: "Două șezlonguri și o măsuță la umbră", en: "Two loungers and a side table in the shade", nl: "Twee ligbedden en een bijzettafel in de schaduw" },
        furniture: [
          { id: "lounger-1", label: "Sun Lounger", x: 0.4, z: 0.4, width: 0.7, depth: 1.95, height: 0.35, color: "#F5F3EF" },
          { id: "side-table", label: "Side Table", x: 1.25, z: 0.6, width: 0.5, depth: 0.5, height: 0.45, color: "#D4A76A" },
          { id: "lounger-2", label: "Sun Lounger", x: 1.9, z: 0.4, width: 0.7, depth: 1.95, height: 0.35, color: "#F5F3EF" },
        ],
      },
    ],
  },
  // ─── Summer kitchen (open south front, grill outside the roof) ────
  {
    moduleType: "summer-kitchen",
    presets: [
      {
        id: "line",
        label: "Counter Line + Table",
        description: "Counters, sink and fridge on the back wall; table for two to four, entry on the east side; grill outside",
        tier: "free",
        name: { ro: "Blat pe perete + masă", en: "Counter line + table", nl: "Aanrecht + tafel" },
        about: { ro: "Blat, chiuvetă și frigider pe peretele din spate; masă pentru 2–4, intrare pe latura de est; grătarul afară", en: "Counters, sink and fridge on the back wall; table for two to four, entry on the east side; grill outside", nl: "Aanrecht, spoelbak en koelkast tegen de achterwand; tafel voor 2–4, ingang aan de oostkant; barbecue buiten" },
        furniture: [
          { id: "counter-l", label: "Kitchen Counter", x: 0.25, z: 0.25, width: 0.8, depth: 0.6, height: 0.9, color: "#E8E4DC" },
          { id: "sink", label: "Sink Cabinet", x: 1.05, z: 0.25, width: 0.8, depth: 0.6, height: 0.9, color: "#E8E4DC" },
          { id: "fridge", label: "Under-counter Fridge", x: 1.85, z: 0.25, width: 0.55, depth: 0.58, height: 0.85, color: "#F5F5F5" },
          { id: "counter-r", label: "Kitchen Counter", x: 2.4, z: 0.25, width: 0.35, depth: 0.6, height: 0.9, color: "#E8E4DC" },
          { id: "table", label: "Dining Table", x: 0.7, z: 1.85, width: 1.0, depth: 0.8, height: 0.75, color: "#8B6B47" },
          { id: "chair-w", label: "Chair", x: 0.25, z: 2.0, width: 0.45, depth: 0.45, height: 0.85, color: "#A0784C", facing: "east" },
          { id: "chair-e", label: "Chair", x: 1.7, z: 2.0, width: 0.45, depth: 0.45, height: 0.85, color: "#A0784C", facing: "west" },
          { id: "grill", label: "Gas Grill", x: 3.61, z: 0.87, width: 0.61, depth: 1.26, height: 1.16, color: "#333333", facing: "east", outside: true },
        ],
      },
      {
        id: "galley",
        label: "Galley + Prep Table",
        description: "Counter run on the west wall facing a prep table; grill outside",
        tier: "free",
        name: { ro: "Blat + masă de lucru", en: "Galley + prep table", nl: "Kombuis + werktafel" },
        about: { ro: "Blat pe peretele de vest, față în față cu o masă de lucru; grătarul afară", en: "Counter run on the west wall facing a prep table; grill outside", nl: "Aanrecht tegen de westwand tegenover een werktafel; barbecue buiten" },
        furniture: [
          { id: "counter-n", label: "Kitchen Counter", x: 0.25, z: 0.25, width: 0.6, depth: 0.8, height: 0.9, color: "#E8E4DC", facing: "east" },
          { id: "sink", label: "Sink Cabinet", x: 0.25, z: 1.05, width: 0.6, depth: 0.8, height: 0.9, color: "#E8E4DC", facing: "east" },
          { id: "counter-s", label: "Kitchen Counter", x: 0.25, z: 1.85, width: 0.6, depth: 0.6, height: 0.9, color: "#E8E4DC", facing: "east" },
          { id: "prep", label: "Prep Table", x: 1.85, z: 0.25, width: 0.6, depth: 1.2, height: 0.9, color: "#C8B89A", facing: "west" },
          { id: "grill", label: "Gas Grill", x: 3.61, z: 0.87, width: 0.61, depth: 1.26, height: 1.16, color: "#333333", facing: "east", outside: true },
        ],
      },
    ],
  },
  // ─── Sauna (partitioned cabin + changing area) ────────────────────
  {
    moduleType: "sauna",
    presets: [
      {
        id: "cabin",
        label: "Sauna Cabin",
        description: "Cabin 2.5 × 1.5 × 2.1 m (≈ 7.9 m³), two-level bench set 180, 6 kW wall heater, changing bench",
        tier: "free",
        name: { ro: "Cabină de saună", en: "Sauna cabin", nl: "Saunacabine" },
        about: { ro: "Cabină 2,5 × 1,5 × 2,1 m (≈ 7,9 m³), bănci pe două niveluri, încălzitor de perete 6 kW, bancă de schimb", en: "Cabin 2.5 × 1.5 × 2.1 m (≈ 7.9 m³), two-level bench set 180, 6 kW wall heater, changing bench", nl: "Cabine 2,5 × 1,5 × 2,1 m (≈ 7,9 m³), banken op twee niveaus, wandkachel 6 kW, omkleedbank" },
        needsSolidWall: ["east", "north", "west"],
        furniture: [
          // 3.15 real model sauna-bench-set-180 (1.80 × 1.10 × 1.35, upper seat ~0.95)
          { id: "bench-set", label: "Sauna Bench", x: 0.25, z: 0.25, width: 1.8, depth: 1.1, height: 1.35, color: "#E3C9A0" },
          { id: "heater", label: "Sauna Heater", x: 2.44, z: 0.45, width: 0.31, depth: 0.48, height: 0.54, color: "#555555", facing: "west", mountY: 0.2 },
          { id: "partition", label: "Sauna Partition", x: 0.25, z: 1.75, width: 1.75, depth: 0.08, height: 2.1, color: "#D9B98C" },
          { id: "changing", label: "Changing Bench", x: 0.25, z: 1.95, width: 0.4, depth: 0.8, height: 0.45, color: "#D4A76A", facing: "east" },
        ],
      },
      {
        id: "lying",
        label: "Sauna with Lying Bench",
        description: "Same cabin with a 1.95 m lying bench on top, step below, coat hooks outside",
        tier: "free",
        name: { ro: "Saună cu bancă de întins", en: "Sauna with lying bench", nl: "Sauna met ligbank" },
        about: { ro: "Aceeași cabină cu bancă de 1,95 m pentru întins, treaptă dedesubt, cuiere afară", en: "Same cabin with a 1.95 m lying bench on top, step below, coat hooks outside", nl: "Dezelfde cabine met een ligbank van 1,95 m, opstap eronder, kapstok buiten" },
        needsSolidWall: ["east", "north", "west"],
        furniture: [
          { id: "bench-up", label: "Sauna Bench", x: 0.25, z: 0.25, width: 1.95, depth: 0.6, height: 1.0, color: "#E3C9A0" },
          { id: "bench-low", label: "Sauna Bench", x: 0.25, z: 0.85, width: 1.95, depth: 0.3, height: 0.45, color: "#E3C9A0" },
          { id: "heater", label: "Sauna Heater", x: 2.44, z: 0.45, width: 0.31, depth: 0.48, height: 0.54, color: "#555555", facing: "west", mountY: 0.2 },
          { id: "partition", label: "Sauna Partition", x: 0.25, z: 1.75, width: 1.75, depth: 0.08, height: 2.1, color: "#D9B98C" },
          { id: "changing", label: "Changing Bench", x: 0.25, z: 1.95, width: 0.4, depth: 0.8, height: 0.45, color: "#D4A76A", facing: "east" },
          { id: "coat-rack", label: "Coat Rack", x: 0.25, z: 1.95, width: 0.08, depth: 0.8, height: 0.25, color: "#8B7355", facing: "east", mountY: 1.6 },
        ],
      },
    ],
  },
  // ─── Shed / workshop ───────────────────────────────────────────────
  {
    moduleType: "workshop",
    presets: [
      {
        id: "workbench",
        label: "Workbench",
        description: "Workbench with tool wall, two steel shelving units, tool cabinet",
        tier: "free",
        name: { ro: "Banc de lucru", en: "Workbench", nl: "Werkbank" },
        about: { ro: "Banc de lucru cu panou de scule, două rafturi metalice, dulap de scule", en: "Workbench with tool wall, two steel shelving units, tool cabinet", nl: "Werkbank met gereedschapswand, twee stalen stellingen, gereedschapskast" },
        needsSolidWall: ["east", "north"],
        furniture: [
          { id: "workbench", label: "Workbench", x: 0.25, z: 0.25, width: 1.2, depth: 0.6, height: 0.84, color: "#B08D57" },
          { id: "tool-wall", label: "Tool Wall", x: 0.25, z: 0.25, width: 1.2, depth: 0.05, height: 0.8, color: "#C8A165", mountY: 1.0 },
          { id: "shelf-1", label: "Steel Shelving", x: 2.2, z: 0.25, width: 0.55, depth: 0.85, height: 1.9, color: "#8E99A4", facing: "west" },
          { id: "shelf-2", label: "Steel Shelving", x: 2.2, z: 1.1, width: 0.55, depth: 0.85, height: 1.9, color: "#8E99A4", facing: "west" },
          // 5.13: was z 1.2 = 35 cm in front of the workbench (WSH-01 needs 90, R1b §4.2)
          { id: "cabinet", label: "Tool Cabinet", x: 0.25, z: 1.75, width: 0.45, depth: 0.7, height: 0.9, color: "#B22222", facing: "east" },
        ],
      },
      {
        id: "garden-shed",
        label: "Garden Shed",
        description: "Mower bay with a straight run to the door, shelving on two walls",
        tier: "free",
        name: { ro: "Magazie de grădină", en: "Garden shed", nl: "Tuinschuur" },
        about: { ro: "Loc pentru mașina de tuns, drum drept spre ușă, rafturi pe doi pereți", en: "Mower bay with a straight run to the door, shelving on two walls", nl: "Plek voor de grasmaaier met een rechte weg naar de deur, stellingen aan twee wanden" },
        needsSolidWall: ["east", "north", "west"],
        furniture: [
          { id: "mower", label: "Lawn Mower", x: 0.25, z: 0.25, width: 0.6, depth: 1.6, height: 1.1, color: "#4F7942" },
          { id: "shelf-n", label: "Wood Shelving", x: 0.95, z: 0.25, width: 0.89, depth: 0.5, height: 1.79, color: "#C8A165" },
          { id: "shelf-e1", label: "Steel Shelving", x: 2.2, z: 0.25, width: 0.55, depth: 0.85, height: 1.9, color: "#8E99A4", facing: "west" },
          { id: "shelf-e2", label: "Steel Shelving", x: 2.2, z: 1.1, width: 0.55, depth: 0.85, height: 1.9, color: "#8E99A4", facing: "west" },
        ],
      },
    ],
  },
  // ─── Garden office ─────────────────────────────────────────────────
  {
    moduleType: "garden-office",
    presets: [
      {
        id: "desk-shelf",
        label: "Desk + Bookshelf",
        description: "Desk and bookshelf on the solid north wall, windows on both sides",
        tier: "free",
        name: { ro: "Birou + bibliotecă", en: "Desk + bookshelf", nl: "Bureau + boekenkast" },
        about: { ro: "Birou și bibliotecă pe peretele plin de nord, ferestre pe ambele laturi", en: "Desk and bookshelf on the solid north wall, windows on both sides", nl: "Bureau en boekenkast tegen de dichte noordwand, ramen aan beide kanten" },
        needsSolidWall: ["north"],
        furniture: [
          { id: "desk", label: "Office Desk", x: 0.25, z: 0.25, width: 1.2, depth: 0.7, height: 0.74, color: "#C8A165" },
          { id: "chair", label: "Office Chair", x: 0.7, z: 1.0, width: 0.65, depth: 0.65, height: 1.0, color: "#333333", facing: "north" },
          { id: "bookshelf", label: "Bookshelf", x: 1.5, z: 0.25, width: 0.8, depth: 0.35, height: 1.8, color: "#F0EDE5" },
        ],
      },
      {
        id: "desk-sofa",
        label: "Desk + Guest Sofa",
        description: "Compact desk, drawer unit and a low sofa under the east window",
        tier: "free",
        name: { ro: "Birou + canapea pentru oaspeți", en: "Desk + guest sofa", nl: "Bureau + logeerbank" },
        about: { ro: "Birou compact, comodă cu sertare și o canapea joasă sub fereastra de est", en: "Compact desk, drawer unit and a low sofa under the east window", nl: "Compact bureau, ladeblok en een lage bank onder het oostraam" },
        furniture: [
          { id: "desk", label: "Office Desk", x: 0.25, z: 0.25, width: 1.2, depth: 0.6, height: 0.74, color: "#C8A165" },
          { id: "drawers", label: "Drawer Unit", x: 1.45, z: 0.25, width: 0.42, depth: 0.55, height: 0.57, color: "#F0EDE5" },
          { id: "chair", label: "Office Chair", x: 0.7, z: 0.9, width: 0.65, depth: 0.65, height: 1.0, color: "#333333", facing: "north" },
          { id: "sofa", label: "Guest Sofa", x: 1.9, z: 0.25, width: 0.85, depth: 1.6, height: 0.8, color: "#7A8088", facing: "west" },
        ],
      },
      {
        // 5.27 (architect feedback A8): door at the south-west corner, so a 160 × 80
        // desk fits on the north wall; a low sideboard (≤ 90 cm, GEN-07 next to the
        // east window) beside the door. 5.29: the door is data (door.ts; left = west
        // seen from outside); the centred DOOR_ZONE stays free too, so the user
        // can move the door back to the middle.
        id: "desk-wide",
        label: "Large Desk, Corner Door",
        description: "160 cm desk on the north wall, door moved to the corner, low sideboard by the door",
        tier: "free",
        name: { ro: "Birou mare, ușa la colț", en: "Large desk, corner door", nl: "Groot bureau, deur in de hoek" },
        about: { ro: "Birou de 160 cm pe peretele de nord, ușa mutată spre colț, bufet jos lângă ușă", en: "160 cm desk on the north wall, door moved to the corner, low sideboard by the door", nl: "Bureau van 160 cm tegen de noordwand, deur naar de hoek verplaatst, laag dressoir bij de deur" },
        door: { position: "left", hinge: "left" },
        furniture: [
          { id: "desk", label: "Office Desk", x: 0.25, z: 0.25, width: 1.6, depth: 0.8, height: 0.74, color: "#C8A165" },
          { id: "drawers", label: "Drawer Unit", x: 2.0, z: 0.25, width: 0.42, depth: 0.55, height: 0.57, color: "#F0EDE5" },
          { id: "chair", label: "Office Chair", x: 0.725, z: 1.08, width: 0.65, depth: 0.65, height: 1.0, color: "#333333", facing: "north" },
          { id: "sideboard", label: "Sideboard", x: 1.95, z: 2.35, width: 0.7, depth: 0.4, height: 0.85, color: "#F0EDE5", facing: "north" },
        ],
      },
    ],
  },
];

/** Lot 1 (5.12) + E1 (5.19, annexLayoutsE1.ts), merged per module type: lot 1 presets first. */
export const ANNEX_ROOM_LAYOUTS: RoomLayouts[] = [
  ...LOT1_LAYOUTS.map((r) => ({
    ...r,
    presets: [...r.presets, ...E1_ROOM_LAYOUTS.filter((e) => e.moduleType === r.moduleType).flatMap((e) => e.presets)],
  })),
  ...E1_ROOM_LAYOUTS.filter((e) => !LOT1_LAYOUTS.some((r) => r.moduleType === e.moduleType)),
];
