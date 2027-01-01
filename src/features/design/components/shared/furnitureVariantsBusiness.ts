/**
 * Furniture of the business templates (businessLayouts.ts), real size, generic shapes without brands or text.
 * Source: scripts/blender/business_pieces.py. Same pattern as furnitureVariantsE1.ts.
 */
import type { FurnitureVariant } from "./furnitureVariants";

export type BusinessType = "pastry-case" | "espresso-machine" | "scale-model" | "sample-board" | "plans-board"
  | "griddle" | "fryer" | "extractor-hood" | "warm-display" | "produce-shelf" | "gift-shelf" | "drink-urns" | "ticket-terminal" | "waste-corner" | "storage-corner" | "booth-cabinet";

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
};
