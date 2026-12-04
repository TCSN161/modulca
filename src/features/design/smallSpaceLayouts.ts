/**
 * 5.16 — small-space presets from R8 (`docs/research/2026-12-03-R8-tiny-houses.md`
 * §3 patterns PT-xx, §4 proposals P1–P6), for ONE module (2.5 × 2.5 m interior).
 *
 * Same frame as layouts.ts: metres on the 3 × 3 m module, interior 0.25–2.75,
 * X west → east, Z north → south, door centred south (DOOR_ZONE kept free).
 * Comments give the room frame in cm (origin = north-west inner corner), as in R8.
 * layouts.ts appends these presets to the room type of the same name.
 *
 * Every preset passes the rule checker with its `needsSolidWall` sides solid
 * (rules/check.small.test.ts). Changes against R8, rules unchanged:
 *  - P1 uses a single 90 bed: a 140 double facing a centred door in one module is
 *    always ≤ 110 cm from the door wall (GEN-04 warn, like bedroom/rest).
 *  - P2/P3: bookshelves would stand on the garden office's east/west windows
 *    (GEN-07) → wall shelf above the desk on the solid north wall; P2 desk 120
 *    (160 left 65 cm in front of the desk, OFF-02).
 *  - P5/P6: bookshelf / mirror only on a solid wall (GEN-13).
 * No sleeping loft (PT-06 needs 294 cm, B0/R8). Bunk upper mattress ~150 cm:
 * ≥ 90 cm left above even at 240 cm clear; bedroom has no low variant.
 *
 * Labels with a real GLB (exact size, model frame ±5 %): Single Bed 0.9 / 0.8 × 2.0,
 * Wardrobe 0.8 × 0.51, Nightstand 0.4 × 0.35, Chair 0.41, Dining Table 1.2 × 0.75,
 * Office Desk 1.2 × 0.6 / 1.6 × 0.8, Office Chair 0.66 × 0.63, Drawer Unit 0.42 × 0.55,
 * Bookshelf 1.0 × 0.35, Yoga Mat 0.61 × 1.83, Mirror 0.6 × 0.03.
 * Placeholders for Chat 3 (furniturePlaceholders.ts): Headboard Shelf, Fold-down
 * Table, Bunk Bed, Storage Bench, Window Seat, Wall Shelf, Armchair (+ the older
 * Side Table, Sideboard, Coat Rack kit/primitive paths).
 */
import type { RoomLayouts } from "./layouts";

export const SMALL_SPACE_LAYOUTS: RoomLayouts[] = [
  {
    moduleType: "bedroom",
    presets: [
      {
        // R8 P1 (PT-02 alcove bed, PT-03 headboard storage, PT-09 fold-down table)
        id: "alcove-guest",
        label: "Alcove Guest Room",
        description: "Bed from wall to wall with a headboard shelf, wardrobe, fold-down table",
        name: { ro: "Cameră de oaspeți cu pat în nișă", en: "Alcove guest room", nl: "Logeerkamer met bedalkoof" },
        about: {
          ro: "Pat 90 × 200 de la perete la perete, raft la capul patului, dulap, masă rabatabilă",
          en: "90 × 200 bed from wall to wall, headboard shelf, wardrobe, fold-down table",
          nl: "Bed 90 × 200 van muur tot muur, plank aan het hoofdeinde, kast, klaptafel",
        },
        tier: "free",
        needsSolidWall: ["east", "south"],
        furniture: [
          // shelf 0–30 × 0–90, bed 30–230 × 0–90 (long side south free)
          { id: "headboard", label: "Headboard Shelf", x: 0.25, z: 0.25, width: 0.3, depth: 0.9, height: 0.9, color: "#C4A882", facing: "east" },
          { id: "bed", label: "Single Bed", x: 0.55, z: 0.25, width: 2.0, depth: 0.9, height: 0.45, color: "#8B7355", facing: "east" },
          // wardrobe 170–250 × 199–250, right of the door
          { id: "wardrobe", label: "Wardrobe", x: 1.95, z: 2.24, width: 0.8, depth: 0.51, height: 2.2, color: "#A0926B", facing: "north" },
          // open state 70 × 60 (worst case), left of the door
          { id: "table", label: "Fold-down Table", x: 0.25, z: 2.15, width: 0.7, depth: 0.6, height: 0.75, color: "#C4A882", facing: "north" },
          { id: "chair", label: "Chair", x: 0.4, z: 1.65, width: 0.41, depth: 0.41, height: 0.82, color: "#555555" },
        ],
      },
      {
        // R8 P4 (PT-04 bunk, PT-11 storage bench)
        id: "bunk",
        label: "Bunk Room",
        description: "Bunk bed for two on the solid north wall, wardrobe, storage bench",
        name: { ro: "Cameră cu pat supraetajat", en: "Bunk room", nl: "Kamer met stapelbed" },
        about: {
          ro: "Pat supraetajat 2 × 90 × 200 cu scară și balustradă, dulap, bancă cu ladă; nu în modulul jos",
          en: "Bunk bed 2 × 90 × 200 with ladder and guard rail, wardrobe, storage bench; not for the low module",
          nl: "Stapelbed 2 × 90 × 200 met ladder en valrand, kast, bergbank; niet in de lage module",
        },
        tier: "free",
        needsSolidWall: ["east", "north"],
        furniture: [
          // 45–245 × 0–90 (40 off the west window, head on the solid east wall), upper mattress top ~150, guard to 175
          { id: "bunk", label: "Bunk Bed", x: 0.7, z: 0.25, width: 2.0, depth: 0.9, height: 1.75, color: "#8B7355", facing: "west" },
          { id: "nightstand", label: "Nightstand", x: 0.25, z: 0.25, width: 0.4, depth: 0.35, height: 0.45, color: "#8B7355" },
          // 199–250 × 95–175, front 60 free to x 139
          { id: "wardrobe", label: "Wardrobe", x: 2.24, z: 1.2, width: 0.51, depth: 0.8, height: 2.2, color: "#A0926B", facing: "west" },
          // 0–45 × 100–220 under the west window
          { id: "bench", label: "Storage Bench", x: 0.25, z: 1.25, width: 0.45, depth: 1.2, height: 0.45, color: "#C4A882", facing: "east" },
        ],
      },
      {
        // two single beds, PT-21 (free middle); all real models
        id: "twin-guest",
        label: "Twin Guest Room",
        description: "Two single beds along the side walls, nightstand between, coat hooks by the door",
        name: { ro: "Cameră de oaspeți cu două paturi", en: "Twin guest room", nl: "Logeerkamer met twee bedden" },
        about: {
          ro: "Două paturi 80 × 200 pe pereții laterali, noptieră între ele, cuier lângă ușă",
          en: "Two 80 × 200 beds on the side walls, nightstand between them, coat hooks by the door",
          nl: "Twee bedden 80 × 200 langs de zijmuren, nachtkastje ertussen, kapstok bij de deur",
        },
        tier: "free",
        needsSolidWall: ["south"],
        furniture: [
          // 0–80 and 170–250 × 0–200: the 90 cm aisle is the door corridor
          { id: "bed-w", label: "Single Bed", x: 0.25, z: 0.25, width: 0.8, depth: 2.0, height: 0.45, color: "#8B7355" },
          { id: "nightstand", label: "Nightstand", x: 1.3, z: 0.25, width: 0.4, depth: 0.35, height: 0.45, color: "#8B7355" },
          { id: "bed-e", label: "Single Bed", x: 1.95, z: 0.25, width: 0.8, depth: 2.0, height: 0.45, color: "#8B7355" },
          { id: "coat-rack", label: "Coat Rack", x: 0.3, z: 2.67, width: 0.7, depth: 0.08, height: 0.25, color: "#8B7355", facing: "north", mountY: 1.6 },
        ],
      },
    ],
  },
  {
    moduleType: "garden-office",
    presets: [
      {
        // R8 P2: work by day, guest bed at night (PT-10 daybed, PT-18 wall shelf)
        id: "desk-daybed",
        label: "Office + Guest Bed",
        description: "Desk with wall shelf on the solid north wall, drawer unit, single bed under the east window",
        name: { ro: "Birou de grădină cu pat de oaspeți", en: "Garden office with guest bed", nl: "Tuinkantoor met logeerbed" },
        about: {
          ro: "Birou 120 cu raft pe perete, corp cu sertare, pat 80 × 200 sub fereastra de est",
          en: "120 desk with a wall shelf, drawer unit, 80 × 200 bed under the east window",
          nl: "Bureau 120 met wandplank, ladeblok, bed 80 × 200 onder het oostraam",
        },
        tier: "free",
        needsSolidWall: ["north"],
        furniture: [
          { id: "desk", label: "Office Desk", x: 0.68, z: 0.25, width: 1.2, depth: 0.6, height: 0.74, color: "#C8A165" },
          { id: "shelf", label: "Wall Shelf", x: 0.68, z: 0.25, width: 1.2, depth: 0.25, height: 0.3, color: "#F0EDE5", mountY: 1.4 },
          { id: "drawers", label: "Drawer Unit", x: 0.25, z: 0.25, width: 0.42, depth: 0.55, height: 0.57, color: "#F0EDE5" },
          { id: "chair", label: "Office Chair", x: 0.69, z: 0.95, width: 0.66, depth: 0.63, height: 1.0, color: "#333333", facing: "north" },
          // 170–250 × 0–200, beside the door corridor
          { id: "bed", label: "Single Bed", x: 1.95, z: 0.25, width: 0.8, depth: 2.0, height: 0.45, color: "#7A8088" },
        ],
      },
      {
        // R8 P3 (E12–E14 writer's sheds: big desk, shelf above, seat under a window)
        id: "writer",
        label: "Writer's Corner",
        description: "Large desk with a wall shelf, drawer unit, storage bench under the east window",
        name: { ro: "Colțul scriitorului", en: "Writer's corner", nl: "Schrijfhoek" },
        about: {
          ro: "Birou mare 160 × 80 cu raft deasupra, corp cu sertare, bancă cu ladă sub fereastra de est",
          en: "Large 160 × 80 desk with a shelf above, drawer unit, storage bench under the east window",
          nl: "Groot bureau 160 × 80 met plank erboven, ladeblok, bergbank onder het oostraam",
        },
        tier: "free",
        needsSolidWall: ["north"],
        furniture: [
          { id: "desk", label: "Office Desk", x: 0.65, z: 0.25, width: 1.6, depth: 0.8, height: 0.74, color: "#C8A165" },
          { id: "shelf", label: "Wall Shelf", x: 0.65, z: 0.25, width: 1.6, depth: 0.25, height: 0.3, color: "#F0EDE5", mountY: 1.4 },
          { id: "drawers", label: "Drawer Unit", x: 2.27, z: 0.25, width: 0.42, depth: 0.55, height: 0.57, color: "#F0EDE5" },
          { id: "chair", label: "Office Chair", x: 1.12, z: 1.17, width: 0.66, depth: 0.63, height: 1.0, color: "#333333", facing: "north" },
          { id: "bench", label: "Storage Bench", x: 2.3, z: 1.25, width: 0.45, depth: 1.0, height: 0.45, color: "#C4A882", facing: "west" },
        ],
      },
      {
        // R8 P6 (wellness / studio annex)
        id: "yoga",
        label: "Yoga Studio",
        description: "Two yoga mats, storage bench for blocks and straps, mirror on the solid wall",
        name: { ro: "Studio de yoga / mișcare", en: "Yoga / movement studio", nl: "Yoga- / bewegingsstudio" },
        about: {
          ro: "Două saltele de yoga cu 24 cm între ele (confortabil pentru o persoană), bancă cu ladă, oglindă",
          en: "Two yoga mats 24 cm apart (comfortable for one person), storage bench, mirror",
          nl: "Twee yogamatten op 24 cm afstand (ruim voor één persoon), bergbank, spiegel",
        },
        tier: "free",
        needsSolidWall: ["north"],
        furniture: [
          { id: "mat-1", label: "Yoga Mat", x: 0.35, z: 0.35, width: 1.83, depth: 0.61, height: 0.1, color: "#6B8E6B", facing: "east" },
          { id: "mat-2", label: "Yoga Mat", x: 0.35, z: 1.2, width: 1.83, depth: 0.61, height: 0.1, color: "#6B8E6B", facing: "east" },
          { id: "bench", label: "Storage Bench", x: 2.3, z: 0.25, width: 0.45, depth: 1.2, height: 0.45, color: "#C4A882", facing: "west" },
          { id: "mirror", label: "Mirror", x: 1.35, z: 0.25, width: 0.6, depth: 0.03, height: 0.8, color: "#B8D4E3", mountY: 1.05 },
        ],
      },
    ],
  },
  {
    moduleType: "living",
    presets: [
      {
        // R8 P5 (PT-12 window seat, PT-18 shelf on the solid wall)
        id: "window-seat",
        label: "Reading Room",
        description: "Window seat along the north window, armchair, side table, bookshelf",
        name: { ro: "Cameră de lectură cu banchetă la fereastră", en: "Reading room with window seat", nl: "Leeskamer met vensterbank" },
        about: {
          ro: "Banchetă cu ladă sub fereastra de nord, fotoliu, măsuță, bibliotecă pe peretele plin",
          en: "Storage window seat under the north window, armchair, side table, bookshelf on the solid wall",
          nl: "Vensterbank met opbergruimte onder het noordraam, fauteuil, bijzettafel, boekenkast aan de dichte muur",
        },
        tier: "free",
        needsSolidWall: ["east"],
        furniture: [
          { id: "seat", label: "Window Seat", x: 0.25, z: 0.25, width: 2.5, depth: 0.6, height: 0.45, color: "#C4A882" },
          { id: "armchair", label: "Armchair", x: 0.25, z: 1.05, width: 0.75, depth: 0.75, height: 0.8, color: "#6B8E6B", facing: "east" },
          { id: "side-table", label: "Side Table", x: 0.25, z: 1.85, width: 0.45, depth: 0.45, height: 0.5, color: "#C4A882" },
          { id: "bookshelf", label: "Bookshelf", x: 2.4, z: 1.0, width: 0.35, depth: 1.0, height: 1.8, color: "#F0EDE5", facing: "west" },
        ],
      },
      {
        // PT-13 built-in dining booth (bench on the wall needs no pull-out space)
        id: "dining-nook",
        label: "Dining Nook",
        description: "Storage bench along the west window, table for four, two chairs, low sideboard",
        name: { ro: "Colț de masă cu banchetă", en: "Dining nook with bench", nl: "Eethoek met bank" },
        about: {
          ro: "Banchetă cu ladă de 180 pe perete, masă 120 × 75 pentru patru, două scaune, comodă joasă",
          en: "180 storage bench on the wall, 120 × 75 table for four, two chairs, low sideboard",
          nl: "Bergbank van 180 tegen de muur, tafel 120 × 75 voor vier, twee stoelen, laag dressoir",
        },
        tier: "free",
        furniture: [
          { id: "bench", label: "Storage Bench", x: 0.25, z: 0.35, width: 0.45, depth: 1.8, height: 0.45, color: "#C4A882", facing: "east" },
          { id: "table", label: "Dining Table", x: 0.8, z: 0.65, width: 0.75, depth: 1.2, height: 0.75, color: "#8B7355", facing: "east" },
          { id: "chair-1", label: "Chair", x: 1.65, z: 0.8, width: 0.41, depth: 0.41, height: 0.82, color: "#555555", facing: "west" },
          { id: "chair-2", label: "Chair", x: 1.65, z: 1.29, width: 0.41, depth: 0.41, height: 0.82, color: "#555555", facing: "west" },
          { id: "sideboard", label: "Sideboard", x: 1.75, z: 0.25, width: 0.8, depth: 0.4, height: 0.8, color: "#A0926B" },
        ],
      },
    ],
  },
];
