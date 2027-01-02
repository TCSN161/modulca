/**
 * Furniture of the business templates (businessLayouts.ts), real size, generic shapes without brands or text.
 * Source: scripts/blender/business_pieces.py; then useLayouts.ts (room_pieces.py), firmLayouts.ts and two kiosks (firm_pieces.py). Same pattern as furnitureVariantsE1.ts.
 */
import type { FurnitureVariant } from "./furnitureVariants";

export type BusinessType = "pastry-case" | "espresso-machine" | "scale-model" | "sample-board" | "plans-board"
  | "griddle" | "fryer" | "extractor-hood" | "warm-display" | "produce-shelf" | "gift-shelf" | "drink-urns" | "ticket-terminal" | "waste-corner" | "storage-corner" | "booth-cabinet"
  | "stage-piano" | "speaker" | "guitar" | "easel" | "buffer-tank" | "battery-cabinet" | "electrical-cabinet" | "car"
  | "gelato-display" | "lemonade-jars" | "cone-shelf" | "beer-tap" | "bottle-shelf" | "beer-kegs" | "key-board" | "panel-heater" | "monitor-pair" | "plan-table" | "workwear-rack" | "planning-board" | "wall-screen" | "double-desk" | "coffee-cabinet";

const v = (id: string, type: BusinessType, ro: string, en: string, nl: string, w: number, d: number, h: number): FurnitureVariant =>
  ({ id, type, label: { ro, en, nl }, w, d, h, glb: `/models/real/${id}.glb` });

export const BUSINESS_VARIANTS: Record<BusinessType, FurnitureVariant[]> = {
  "pastry-case": [v("pastry-case-90", "pastry-case", "Vitrină pentru patiserie 90", "Pastry case 90", "Gebakvitrine 90", 0.9, 0.6, 0.9)],
  "espresso-machine": [v("espresso-machine-54", "espresso-machine", "Espressor cu două grupuri", "Two-group espresso machine", "Espressomachine met twee groepen", 0.54, 0.5, 0.45)],
  "scale-model": [v("scale-model-100", "scale-model", "Machetă pe soclu 100×100", "Scale model on a stand 100×100", "Maquette op sokkel 100×100", 1.0, 1.0, 0.9)],
  "sample-board": [v("sample-board-120", "sample-board", "Panou cu mostre 120", "Sample board 120", "Stalenbord 120", 1.2, 0.04, 1.0)],
  "plans-board": [v("plans-board-140", "plans-board", "Panou cu planuri 140", "Plans board 140", "Plattegrondenbord 140", 1.4, 0.04, 1.0)],
  griddle: [v("griddle-80", "griddle", "Plită electrică 80", "Electric hob and griddle 80", "Elektrische kook- en bakplaat 80", 0.8, 0.6, 0.9)],
  fryer: [v("fryer-40", "fryer", "Friteuză electrică 40", "Electric fryer 40", "Elektrische friteuse 40", 0.4, 0.6, 0.9)],
  "extractor-hood": [v("hood-120", "extractor-hood", "Hotă 120", "Extractor hood 120", "Afzuigkap 120", 1.2, 0.7, 0.35)],
  "warm-display": [v("warm-display-80", "warm-display", "Vitrină caldă 80", "Warm display 80", "Warmhoudvitrine 80", 0.8, 0.4, 0.4)],
  "produce-shelf": [v("produce-shelf-120", "produce-shelf", "Raft cu produse 120", "Produce shelf 120", "Rek met streekproducten 120", 1.2, 0.3, 1.8)],
  "gift-shelf": [v("gift-shelf-120", "gift-shelf", "Raft cu daruri 120", "Gift shelf 120", "Cadeaurek 120", 1.2, 0.3, 1.8)],
  "drink-urns": [v("drink-urns-80", "drink-urns", "Două recipiente pentru băuturi calde", "Two hot drink urns", "Twee ketels voor warme dranken", 0.8, 0.4, 0.5)],
  "ticket-terminal": [v("ticket-terminal-50", "ticket-terminal", "Ecran și imprimantă de bilete", "Screen and ticket printer", "Scherm en ticketprinter", 0.5, 0.3, 0.35)],
  "waste-corner": [v("corner-waste-60", "waste-corner", "Colț cu coș sub blat", "Corner with waste bin under the top", "Hoek met afvalbak onder het blad", 0.6, 0.6, 0.9)],
  "storage-corner": [v("corner-lid-60", "storage-corner", "Colț cu capac rabatabil", "Corner with lift-up lid", "Hoek met opklapbaar deksel", 0.6, 0.6, 0.9)],
  "booth-cabinet": [v("booth-cabinet-65", "booth-cabinet", "Corp cu sertare 65", "Drawer cabinet 65", "Ladekast 65", 0.65, 0.6, 0.75)],
  "stage-piano": [v("stage-piano-135", "stage-piano", "Pian digital 135", "Stage piano 135", "Stagepiano 135", 1.35, 0.42, 0.82)],
  speaker: [v("speaker-30", "speaker", "Boxă de podea 88", "Floor speaker 88", "Vloerluidspreker 88", 0.3, 0.3, 0.88)],
  guitar: [v("guitar-40", "guitar", "Chitară pe suport", "Guitar on a stand", "Gitaar op standaard", 0.4, 0.3, 1.1)],
  easel: [v("easel-70", "easel", "Șevalet 70", "Easel 70", "Ezel 70", 0.7, 0.6, 1.65)],
  "buffer-tank": [v("buffer-tank-60", "buffer-tank", "Rezervor de apă caldă 60", "Hot water tank 60", "Warmwatervat 60", 0.6, 0.6, 1.7)],
  "battery-cabinet": [v("battery-60", "battery-cabinet", "Baterie 60", "Battery 60", "Batterij 60", 0.6, 0.25, 1.0)],
  "electrical-cabinet": [v("electrical-panel-60", "electrical-cabinet", "Tablou electric 60", "Electrical panel 60", "Meterkast 60", 0.6, 0.15, 0.7)],
  car: [v("car-440", "car", "Mașină 440×180", "Car 440×180", "Auto 440×180", 1.8, 4.4, 1.5)],
  "gelato-display": [v("gelato-display-100", "gelato-display", "Vitrină de înghețată 100", "Gelato display 100", "IJsvitrine 100", 1, 0.5, 0.35)],
  "lemonade-jars": [v("lemonade-jars-55", "lemonade-jars", "Două vase cu limonadă", "Two lemonade jars", "Twee limonadekannen", 0.55, 0.3, 0.45)],
  "cone-shelf": [v("cone-shelf-90", "cone-shelf", "Raft pentru cornete și pahare 90", "Shelf for cones and cups 90", "Rek voor hoorntjes en bekers 90", 0.9, 0.3, 1.8)],
  "beer-tap": [v("beer-tap-40", "beer-tap", "Dozator de bere", "Beer tap", "Biertap", 0.4, 0.2, 0.45)],
  "bottle-shelf": [v("bottle-shelf-120", "bottle-shelf", "Raft de sticle 120", "Bottle shelf 120", "Flessenplank 120", 1.2, 0.2, 0.74)],
  "beer-kegs": [v("kegs-75", "beer-kegs", "Șase butoaie de bere", "Six beer kegs", "Zes bierfusten", 0.75, 0.5, 0.6)],
  "key-board": [v("key-board-60", "key-board", "Panou pentru chei 60", "Key board 60", "Sleutelbord 60", 0.6, 0.04, 0.5)],
  "panel-heater": [v("panel-heater-80", "panel-heater", "Radiator electric 80", "Electric panel heater 80", "Elektrische kachel 80", 0.8, 0.1, 0.45)],
  "monitor-pair": [v("monitor-pair-100", "monitor-pair", "Două ecrane și tastatură", "Two screens and a keyboard", "Twee schermen en een toetsenbord", 1, 0.25, 0.42)],
  "plan-table": [v("plan-table-140", "plan-table", "Masă înaltă pentru planuri 140", "High table for drawings 140", "Hoge tekentafel 140", 1.4, 0.7, 0.9)],
  "workwear-rack": [v("workwear-rack-100", "workwear-rack", "Raft cu căști, veste și cizme 100", "Rack for helmets, vests and boots 100", "Rek voor helmen, hesjes en laarzen 100", 1, 0.35, 1.8)],
  "planning-board": [v("planning-board-120", "planning-board", "Panou de planificare 120", "Planning board 120", "Planbord 120", 1.2, 0.04, 0.9)],
  "wall-screen": [v("wall-screen-120", "wall-screen", "Ecran de perete 120", "Wall screen 120", "Wandscherm 120", 1.2, 0.06, 0.7)],
  "coffee-cabinet": [v("coffee-cabinet-95", "coffee-cabinet", "Dulap cu blat pentru cafea 95", "Coffee cabinet with worktop 95", "Kastje met koffieblad 95", 0.95, 0.6, 0.9)],
  "double-desk": [v("double-desk-180", "double-desk", "Birou lung 180 cu două locuri", "Long desk 180 for two", "Lang bureau 180 voor twee", 1.8, 0.6, 0.74)],
};

export const BUSINESS_LABELS: Record<string, BusinessType> = {
  "pastry case": "pastry-case",
  "espresso machine": "espresso-machine",
  "scale model": "scale-model",
  "sample board": "sample-board",
  "plans board": "plans-board",
  griddle: "griddle",
  fryer: "fryer",
  "extractor hood": "extractor-hood",
  "warm display": "warm-display",
  "produce shelf": "produce-shelf",
  "gift shelf": "gift-shelf",
  "drink urns": "drink-urns",
  "ticket terminal": "ticket-terminal",
  "waste corner": "waste-corner",
  "storage corner": "storage-corner",
  "boiler corner": "storage-corner",
  "booth cabinet": "booth-cabinet",
  "stage piano": "stage-piano",
  speaker: "speaker",
  guitar: "guitar",
  easel: "easel",
  "buffer tank": "buffer-tank",
  "battery cabinet": "battery-cabinet",
  "electrical cabinet": "electrical-cabinet",
  car: "car",
  "gelato display": "gelato-display",
  "lemonade jars": "lemonade-jars",
  "cone shelf": "cone-shelf",
  "beer tap": "beer-tap",
  "bottle shelf": "bottle-shelf",
  "beer kegs": "beer-kegs",
  "key board": "key-board",
  "panel heater": "panel-heater",
  "monitor pair": "monitor-pair",
  "plan table": "plan-table",
  "workwear rack": "workwear-rack",
  "planning board": "planning-board",
  "wall screen": "wall-screen",
  "coffee cabinet": "coffee-cabinet",
  "double desk": "double-desk",
};
