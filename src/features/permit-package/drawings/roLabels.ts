/**
 * Romanian labels for the legal drawing sheets. The reused app plan
 * (CombinedFloorPlanDrawing) writes English labels and mm dimensions; the
 * package translates them while converting to PDF, so the app itself is
 * unchanged. `translateRo` applies to every sheet; `planTranslateRo` only
 * inside the A-01 plan (furniture labels, mm → cm).
 */
import { MODULE_TYPES } from "@/shared/types";
import { ANNEX_TYPES } from "@/features/design/annex/annexTypes";

/** Furniture labels of the app layouts (layouts.ts, annexLayouts.ts, small-space / render presets). */
export const FURNITURE_RO: Record<string, string> = {
  "Area Rug": "Covor", "Armchair": "Fotoliu", "BBQ Grill": "Grătar", "Back Counter": "Blat spate",
  "Back Shelves": "Rafturi spate", "Bar Stool": "Taburet", "Bathroom Partition": "Perete baie", "Bed": "Pat",
  "Bench": "Bancă", "Bookshelf": "Bibliotecă", "Bunk Bed": "Pat supraetajat", "Chair": "Scaun",
  "Changing Bench": "Bancă vestiar", "Coat Rack": "Cuier", "Coffee Table": "Măsuță", "Console Table": "Consolă",
  "Corner Cabinet": "Dulap de colț", "Daybed": "Canapea-pat", "Desk 1": "Birou 1", "Desk 2": "Birou 2",
  "Desk": "Birou", "Dining Table": "Masă", "Display Shelf": "Raft expunere", "Double Bed": "Pat dublu",
  "Drawer Unit": "Comodă", "Dryer": "Uscător", "Drying Rack": "Uscător rufe", "File Cabinet": "Fișet",
  "Fold-down Table": "Masă rabatabilă", "Freestanding Tub": "Cadă", "Fridge": "Frigider",
  "Garden Bench": "Bancă de grădină", "Gas Grill": "Grătar pe gaz", "Grab Bar": "Bară de sprijin",
  "Guest Sofa": "Canapea oaspeți", "Hall Bench": "Bancă hol", "Hall Mirror": "Oglindă hol",
  "Hall Runner": "Covor hol", "Hall Wardrobe": "Dulap hol", "Headboard Shelf": "Raft tăblie",
  "Kitchen Counter": "Blat bucătărie", "Kitchen Island": "Insulă bucătărie", "Kitchen Sink": "Chiuvetă",
  "L-Desk": "Birou în L", "L-Sofa": "Canapea în L", "Large Planter": "Jardinieră mare",
  "Lawn Mower": "Mașină de tuns iarba", "Left Counter": "Blat stânga", "Left Shelves": "Rafturi stânga",
  "Lounge Chair": "Fotoliu de relaxare", "Low Vanity": "Lavoar jos", "Media Console": "Comodă TV",
  "Mirror": "Oglindă", "Nightstand": "Noptieră", "Office Chair": "Scaun birou", "Office Desk": "Birou",
  "Outdoor Chair": "Scaun exterior", "Outdoor Sofa": "Canapea exterior", "Partition Door": "Ușă interioară", "Partition Wall": "Perete interior", "Inner Door": "Ușă interioară",
  "Picnic Table": "Masă picnic", "Planter": "Jardinieră", "Prep Table": "Masă de lucru",
  "Projector Screen": "Ecran proiecție", "Rain Shower": "Duș", "Raised Toilet": "WC înălțat",
  "Recliner Sofa": "Canapea recliner", "Right Counter": "Blat dreapta", "Right Shelves": "Rafturi dreapta",
  "Roll-in Shower": "Duș fără prag", "Round Table": "Masă rotundă", "Sauna Bench": "Banchetă saună",
  "Sauna Heater": "Sobă saună", "Sauna Partition": "Perete saună", "Shared Shelf": "Raft comun",
  "Shoe Bench": "Bancă încălțăminte", "Shoe Cabinet": "Pantofar", "Shower": "Duș",
  "Side Counter": "Blat lateral", "Side Table": "Măsuță laterală", "Sideboard": "Bufet",
  "Single Bed": "Pat simplu", "Sofa": "Canapea", "Sink Cabinet": "Lavoar cu dulap", "Steel Shelving": "Rafturi metalice",
  "Storage Bench": "Bancă depozitare", "Storage Cabinet": "Dulap depozitare", "Stove": "Aragaz",
  "Sun Lounger": "Șezlong", "TV Unit": "Comodă TV", "Toilet": "WC", "Tool Cabinet": "Dulap scule",
  "Tool Wall": "Panou scule", "Under-counter Fridge": "Frigider sub blat", "Utility Sink": "Chiuvetă utilitară",
  "Vanity": "Lavoar", "Wall Shelf": "Raft de perete", "Wall TV": "TV pe perete", "Wardrobe": "Dulap haine",
  "Washer": "Mașină de spălat", "Water Heater": "Boiler", "Whiteboard": "Tablă", "Window Seat": "Bancă la fereastră",
  "Wood Shelving": "Rafturi lemn", "Work Stool": "Taburet de lucru", "Workbench": "Banc de lucru",
  "Potted Plants": "Plante", "Low Towel Shelf": "Raft prosoape", "Studio Mat": "Saltea yoga",
  // business templates (businessLayouts.ts)
  "Pastry Case": "Vitrină patiserie", "Espresso Machine": "Espressor", "Scale Model": "Machetă",
  "Sample Board": "Panou mostre", "Plans Board": "Panou planuri",
  "Griddle": "Plită", "Fryer": "Friteuză", "Extractor Hood": "Hotă", "Warm Display": "Vitrină caldă",
  "Produce Shelf": "Raft produse", "Gift Shelf": "Raft daruri", "Drink Urns": "Băuturi calde", "Ticket Terminal": "Ecran și imprimantă",
  "Waste Corner": "Colț cu coș", "Storage Corner": "Colț cu capac", "Boiler Corner": "Colț cu boiler", "Booth Cabinet": "Corp cu sertare",
  // public models (useLayouts.ts)
  "Stage Piano": "Pian digital", "Speaker": "Boxă", "Guitar": "Chitară", "Buffer Tank": "Rezervor apă caldă",
  "Battery Cabinet": "Baterie", "Electrical Cabinet": "Tablou electric", "Car": "Mașină",
  "Gym Rack": "Rack haltere", "Dumbbell Rack": "Suport gantere", "Gym Bench": "Bancă de exerciții", "Floor Mat": "Saltea",
  // firms and two kiosks (firmLayouts.ts)
  "Gelato Display": "Vitrină înghețată", "Lemonade Jars": "Limonadă", "Cone Shelf": "Raft cornete", "Beer Tap": "Dozator bere", "Bottle Shelf": "Raft sticle",
  "Beer Kegs": "Butoaie", "Key Board": "Panou chei", "Panel Heater": "Radiator", "Coffee Cabinet": "Dulap cafea", "Monitor Pair": "Două ecrane", "Plan Table": "Masă planuri",
  "Workwear Rack": "Echipament de lucru", "Planning Board": "Panou planificare", "Wall Screen": "Ecran pe perete", "Double Desk": "Birou dublu",
  // small shops (shopLayouts.ts)
  "Ceramics Shelf": "Raft ceramică", "Plant Shelf": "Raft plante", "Souvenir Shelf": "Raft suveniruri", "Jar Shelf": "Raft borcane", "Magazine Wall": "Perete reviste", "Leaflet Wall": "Pliante",
  "Till Counter": "Tejghea", "Information Counter": "Ghișeu informare", "Display Plinths": "Socluri", "Window Bench": "Bancă vitrină", "Waiting Bench": "Bancă", "Flower Stand": "Trepte flori",
  "Bouquet Bench": "Masă buchete", "Postcard Stand": "Vederi", "Dairy Cooler": "Frigider vitrină", "Weighing Table": "Masă cântar", "Produce Crates": "Lăzi legume",
  // rooms for services (serviceLayouts.ts)
  "Barber Station": "Blat frizerie", "Barber Mirror": "Oglindă", "Barber Chair": "Scaun frizerie", "Wash Unit": "Spălător", "Towel Shelf": "Raft prosoape", "Waiting Sofa": "Canapea", "Massage Table": "Masă masaj",
  "Yoga Shelf": "Raft yoga", "Yoga Mat": "Saltea yoga", "Round Mirror": "Oglindă", "Paper Backdrop": "Fundal foto", "Paper Sweep": "Hârtie", "Studio Light": "Lumină",
  "Camera Tripod": "Trepied", "Podcast Table": "Masă podcast", "Acoustic Panels": "Panouri moi", "Pet Bath": "Cadă", "Pet Step": "Treaptă", "Grooming Table": "Masă de tuns",
  "Parts Shelf": "Raft piese", "Bike Workbench": "Banc de lucru", "Tool Board": "Panou scule", "Air Compressor": "Compresor", "Repair Stand": "Stand reparații",
  // 5.19 E1 annex presets (annexLayoutsE1.ts)
  "Deck Box": "Ladă de depozitare", "Easel": "Șevalet", "Garden Table": "Masă de grădină",
};

/** English labels baked into the reused app drawing → Romanian on the legal sheet. */
const RO_WORDS: Record<string, string> = { LEGEND: "LEGENDĂ" };
for (const t of MODULE_TYPES) {
  const annex = ANNEX_TYPES.find((a) => a.roomType === t.id);
  if (annex) { RO_WORDS[t.label] = annex.label.ro; RO_WORDS[t.label.toUpperCase()] = annex.label.ro.toUpperCase(); }
}

export function translateRo(text: string): string {
  if (RO_WORDS[text]) return RO_WORDS[text];
  const typeCount = /^(.+) \((\d+)\)$/.exec(text);
  if (typeCount && RO_WORDS[typeCount[1]]) return `${RO_WORDS[typeCount[1]]} (${typeCount[2]})`;
  return text
    .replace(/^(\d+) modules?$/, (_, n) => `${n} ${n === "1" ? "modul" : "module"}`)
    .replace(/^(\d+) m² total$/, "$1 m² total")
    .replace(/^(\d+)\.(\d+) m²$/, "$1,$2 m²");
}

/**
 * Inside the A-01 plan only: furniture in Romanian and the app's mm
 * dimensions ("3000", "6000") in cm ("300", "600"), the Romanian convention.
 * A bare integer in the app plan is always a dimension.
 */
export function planTranslateRo(text: string): string {
  if (FURNITURE_RO[text]) return FURNITURE_RO[text];
  if (/^\d{3,}$/.test(text)) {
    const cm = Number(text) / 10;
    return Number.isInteger(cm) ? String(cm) : cm.toFixed(1).replace(".", ",");
  }
  return translateRo(text);
}
