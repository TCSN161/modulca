/**
 * 5.06 — furniture labels that render as a clean, correctly sized primitive
 * (procedural box / fridge / stove / wardrobe in DetailedFurniture) instead of
 * a GLB. Used because the kit has no fitting model and the old mapping was
 * wrong (kitchen counters → bathroom sink, fridge → bedside drawer) or the kit
 * model would be stretched > 3× (shelves, tall cabinets).
 *
 * Each entry = one model to make in Blender (3.11+ / W50). Remove the label
 * here once its real-size GLB is in public/models and mapped in LABEL_TO_GLB.
 */
export const PLACEHOLDER_LABELS: Record<string, string> = {
  // Kitchen
  "back counter": "base cabinet + worktop, 60 cm deep, 90 cm high, modular 30/60 cm",
  "side counter": "same as back counter (corner run)",
  "corner cabinet": "blind corner base cabinet + worktop, 60 cm deep (5.10, L-shape)",
  "left counter": "same as back counter",
  "right counter": "same as back counter",
  "kitchen island": "island / bar block 90 cm high with overhang",
  fridge: "fridge 60×60×185 cm (procedural fridge until then)",
  stove: "freestanding cooker / hob unit 60×60×90 (kitchenStove.glb is missing)",
  // Storage & shelving (kit drawer would be stretched 5–8×)
  bookshelf: "open bookshelf 35–40 cm deep, 1.8 m",
  "shared shelf": "open shelf 35 cm deep, 1.5 m",
  "left shelves": "storage rack 50 cm deep, 2.2 m",
  "right shelves": "storage rack 50 cm deep, 2.2 m",
  "back shelves": "storage rack 50 cm deep, 2.2 m",
  "display shelf": "display shelf 30 cm deep, 1.8 m",
  "drying rack": "laundry drying rack / tall shelf",
  "storage cabinet": "tall metal cabinet 60×120×180",
  // Appliances
  washer: "washing machine 60×60×85",
  dryer: "tumble dryer 60×60×85",
  "water heater": "wall-hung water heater / boiler",
  // Wall-mounted
  mirror: "wall mirror (thin panel)",
  "wall tv": "wall TV 55\" (1.0 m wide)",
  "projector screen": "wall projector screen",
  whiteboard: "wall whiteboard",
  "tool wall": "pegboard with tools",
  "coat rack": "wall coat hook rail",
  "grab bar": "stainless grab bar",
  // Seating / outdoor
  bench: "outdoor bench (was matched to workbench → table.glb)",
  "hall bench": "hall bench",
  "shoe bench": "shoe bench with shelf",
  "sun lounger": "sun lounger",
  "bbq grill": "BBQ grill",
  // 5.12 annexes (B0 §1 sizes; 3.15 models them → tags in annex/annexTypes.ts ANNEX_LABEL_TAGS)
  "kitchen counter": "outdoor counter base unit 80 × 60 × 90 (kitchen-counter)",
  "sink cabinet": "sink base unit 80 × 60 × 90 (kitchen-counter)",
  "under-counter fridge": "under-counter fridge 55 × 58 × 85",
  "prep table": "prep table 120 × 60 × 90",
  "gas grill": "3-burner gas grill 126 × 61 × 116, outside the roof line (grill)",
  "sauna bench": "sauna bench module, 40 / 50 / 60 deep (sauna-bench)",
  "sauna heater": "electric sauna heater 6 kW, 48 × 31 × 54, wall-hung (sauna-heater)",
  "sauna partition": "sauna cabin wall, timber lining, 210 high",
  "changing bench": "changing-room bench 40 deep",
  workbench: "workbench with drawers 120 × 60 × 84 (workbench; was table.glb)",
  "steel shelving": "steel shelving unit 85 × 55 × 190 (shelving)",
  "wood shelving": "wood shelving unit 89 × 50 × 179 (shelving)",
  "tool cabinet": "tool cabinet on wheels 70 × 45 × 90",
  "lawn mower": "lawn mower storage bay 60 × 160 × 110",
  "drawer unit": "drawer unit 42 × 55 × 57",
  "garden bench": "garden bench, seat 45",
  // module-render presets
  "bathroom partition": "dressing / bathroom partition, 8 cm, 210 high",
  "partition door": "sliding door leaf on the partition, 80 cm",
  // half-module bathroom (halfBathLayouts.ts): plain boxes on purpose, they are walls
  "partition wall": "inner wall 10 cm, floor to ceiling",
  "inner door": "hinged door leaf 80 cm, 4 cm thick",
  // 5.16 small-space presets (R8 §4.1, smallSpaceLayouts.ts). 3.18: real GLBs now (furnitureVariantsE1.ts);
  // the renderer asks realGlbPath first, so these entries only catch a slot no 3.18 size fits.
  "headboard shelf": "headboard shelf 30 deep × 90 high, bed width 90 / 140 (R8 PT-03)",
  "fold-down table": "wall fold-down table 70 × 60 open, ~15 folded, top 75 (R8 PT-09; open state drawn)",
  "bunk bed": "bunk bed 2 × 90 × 200, upper mattress top ~150, ladder + guard rail to 175 (R8 PT-04)",
  "storage bench": "storage bench with lid, seat 45 high, 45 deep, length 100–180 (R8 PT-11)",
  "window seat": "window seat with storage, 60 deep, 45 high, up to 250 long, under the sill (R8 PT-12)",
  "wall shelf": "wall shelf 25 deep × 30 high, 120 / 160 long, hung at 140 (R8 PT-18)",
  armchair: "reading armchair 75 × 75 × 80 (R8 §4.1 #5)",
  // business templates (businessLayouts.ts): real models (furnitureVariantsBusiness.ts); these entries only catch another size
  "pastry case": "glass pastry case 90 × 60 × 90, open to the staff side",
  "espresso machine": "2-group espresso machine 54 × 50 × 45, stands on a 90 cm worktop",
  "scale model": "district scale model 100 × 100 on a stand, 90 high",
  "sample board": "wall board with finish samples 120 × 100",
  "plans board": "wall board with floor plans 140 × 100",
  griddle: "electric hob and griddle 80 × 60 × 90",
  fryer: "electric fryer with two baskets 40 × 60 × 90",
  "extractor hood": "wall extractor hood 120 × 70 × 35",
  "warm display": "warm display 80 × 40 × 40, stands on a 90 cm worktop",
  "produce shelf": "shelf with jars, bread and crates 120 × 30 × 180",
  "gift shelf": "shelf with gifts and mugs 120 × 30 × 180",
  "drink urns": "two hot drink urns 80 × 40 × 50, stand on a 90 cm worktop",
  "ticket terminal": "screen and ticket printer 50 × 30 × 35, stands on a desk",
  "waste corner": "corner base 60 × 60 × 90, round waste opening in the worktop",
  "storage corner": "corner base 60 × 60 × 90, lift-up lid in the worktop",
  "boiler corner": "corner base 60 × 60 × 90, lift-up lid, water heater inside",
  "booth cabinet": "drawer cabinet 65 × 60 × 75, as high as the desk",
  // public models (useLayouts.ts)
  "stage piano": "stage piano on a stand 135 × 42 × 82",
  speaker: "floor speaker 30 × 30 × 88",
  guitar: "guitar on a stand 40 × 30 × 110",
  "buffer tank": "hot water tank 60 × 60 × 170",
  "battery cabinet": "battery cabinet 60 × 25 × 100, on the floor",
  "electrical cabinet": "electrical panel 60 × 15 × 70, on the wall",
  car: "car 440 × 180 × 150, stands across two modules",
  // firms and two kiosks (firmLayouts.ts, businessLayouts.ts)
  "gelato display": "gelato display 100 × 50 × 35 on the worktop, twelve tubs",
  "lemonade jars": "two lemonade jars with a tap 55 × 30 × 45, on the worktop",
  "cone shelf": "shelf 90 × 30 × 180 for cones, cups and syrups",
  "beer tap": "beer tap with three handles 40 × 20 × 45, on the counter",
  "bottle shelf": "two wall boards for bottles 120 × 20",
  "beer kegs": "six slim kegs 75 × 50 × 60, on the floor",
  "key board": "key board 60 × 50, on the wall",
  "panel heater": "electric panel heater 80 × 10 × 45, against the wall",
  "coffee cabinet": "base cabinet with worktop 95 × 60 × 90, no cooking",
  "monitor pair": "two screens and a keyboard 100 × 25, on the desk",
  "plan table": "standing-height table 140 × 70 × 90 for drawings",
  "workwear rack": "rack 100 × 35 × 180 for helmets, vests and boots",
  "planning board": "planning board 120 × 90, on the wall",
  "wall screen": "screen 120 × 70, on the wall",
  "double desk": "desk 180 × 60 × 74 with two places",
  // small shops (shopLayouts.ts)
  "ceramics shelf": "shelf 125 × 20 × 180 with vases and bowls",
  "plant shelf": "shelf 125 × 30 × 180 with potted plants",
  "souvenir shelf": "shelf 125 × 20 × 180 with small houses, mugs and globes",
  "jar shelf": "shelf 125 × 30 × 180 with jars",
  "magazine wall": "magazine wall 200 × 20 × 190, five rows",
  "leaflet wall": "leaflet wall 125 × 20 × 190, five rows",
  "till counter": "shop counter 120 × 50 × 90, screen and card reader",
  "information counter": "information desk 120 × 50 × 90 with a screen",
  "display plinths": "two plinths 90 × 40, 85 and 55 high",
  "window bench": "display bench 90 × 40 × 45 at the window",
  "waiting bench": "bench 150 × 40 × 45 with a cushion",
  "flower stand": "three steps 140 × 45 × 90 with flower buckets",
  "bouquet bench": "work top 80 × 50 × 90 for bouquets",
  "postcard stand": "turning postcard stand 42 × 42 × 140",
  "dairy cooler": "glass-door fridge 65 × 65 × 195",
  "weighing table": "table 120 × 60 × 90 with scales and paper bags",
  "produce crates": "four tilted crates 125 × 80 × 115, two tiers",
  // 5.19 E1 annexes (artist studio)
  easel: "studio easel 70 × 60 footprint, canvas top 190 (needs the medium or tall module)",
};

export function isPlaceholderLabel(label: string): boolean {
  return label.toLowerCase() in PLACEHOLDER_LABELS;
}
