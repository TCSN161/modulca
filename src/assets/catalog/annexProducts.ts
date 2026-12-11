/**
 * Annex (E1) catalog set — 3.19.
 *
 * One product for each piece the 5.19 presets place (`design/annex/annexLayouts*.ts`)
 * in sauna, summer kitchen, workshop, artist studio, garden lounge and gazebo.
 * `roomTypes` are the annex module type ids, so these never mix into the
 * main-house picks of Express. Where 3.18 built a real-size GLB
 * (`public/models/real`), it is linked; sizes are the preset sizes
 * (width × height × depth, m).
 *
 * No style: annex equipment is style-neutral. Prices are indicative RO retail
 * ranges for 2026 (`priceIsEstimate`), no brand.
 */
import type { ProductEntry } from "../types";
import { item } from "./build";

export const ANNEX_PRODUCTS: ProductEntry[] = [
  // ── Sauna ─────────────────────────────────────────────────
  item({
    id: "anx-01", name: "Electric Sauna Heater 6 kW",
    description: "Wall-mounted heater with built-in controls, 400 V, for 5–9 m³ cabins",
    price: 520, unit: "per unit", category: "plumbing", subcategory: "hvac",
    roomTypes: ["sauna"], color: "#555555",
    tags: ["sauna", "heater", "electric", "6kw"],
    realModel: { file: "sauna-heater-48.glb", size: [0.31, 0.54, 0.48] },
  }),
  item({
    id: "anx-02", name: "Sauna Heater Stones",
    description: "Olivine-diabase stones, 5–10 cm, 20 kg box",
    price: 35, unit: "per pack", category: "plumbing", subcategory: "hvac",
    roomTypes: ["sauna"], color: "#4A4A4A",
    tags: ["sauna", "stones", "heater"],
  }),
  item({
    id: "anx-03", name: "Two-Level Sauna Bench Set",
    description: "Aspen or abachi slats on a hidden frame, upper and lower bench, 180 cm",
    price: 650, unit: "per set", category: "furniture", subcategory: "seating",
    roomTypes: ["sauna"], color: "#E3C9A0",
    tags: ["sauna", "bench", "aspen", "abachi"],
    realModel: { file: "sauna-bench-set-180.glb", size: [1.8, 1.35, 1.1] },
  }),
  item({
    id: "anx-04", name: "Sauna Backrest",
    description: "Aspen slatted backrest, wall-fixed, 120 cm",
    price: 75, unit: "per unit", category: "furniture", subcategory: "seating",
    roomTypes: ["sauna"], color: "#E3C9A0",
    tags: ["sauna", "backrest", "aspen"],
    realModel: { file: "sauna-backrest-120.glb", size: [1.2, 0.4, 0.05] },
  }),
  item({
    id: "anx-05", name: "Sauna Glass Door",
    description: "8 mm tempered bronze glass, wooden frame, 70×190 cm",
    price: 390, unit: "per unit", category: "finishing", subcategory: "door",
    roomTypes: ["sauna"], color: "#8B6B47",
    tags: ["sauna", "door", "glass", "tempered"],
    realModel: { file: "sauna-door-70.glb", size: [0.7, 1.9, 0.08] },
  }),
  item({
    id: "anx-06", name: "Sauna Wall Panelling",
    description: "Spruce tongue-and-groove boards 15×90 mm, kiln-dried, per m²",
    price: 32, unit: "per m²", category: "finishing", subcategory: "wall-finish",
    roomTypes: ["sauna"], color: "#D9B98C",
    tags: ["sauna", "panelling", "spruce", "wall"],
  }),
  item({
    id: "anx-07", name: "Sauna Accessory Set",
    description: "Wooden bucket and ladle, thermo-hygrometer, sand timer",
    price: 65, unit: "per set", category: "furniture", subcategory: "decor",
    roomTypes: ["sauna"], color: "#8B6B47",
    tags: ["sauna", "bucket", "ladle", "thermometer"],
  }),
  item({
    id: "anx-08", name: "Changing Room Bench",
    description: "Solid wood bench, 80 cm, with coat hooks above",
    price: 110, unit: "per unit", category: "furniture", subcategory: "seating",
    roomTypes: ["sauna"], color: "#D4A76A",
    tags: ["bench", "changing", "wood"],
  }),
  // ── Summer kitchen ────────────────────────────────────────
  item({
    id: "anx-09", name: "Gas Grill, 3 Burners",
    description: "Stainless burners, side shelves, lid thermometer, propane",
    price: 480, unit: "per unit", category: "furniture", subcategory: "outdoor",
    roomTypes: ["summer-kitchen", "gazebo"], color: "#333333",
    tags: ["grill", "gas", "bbq", "outdoor"],
    realModel: { file: "grill-gas-126.glb", size: [0.61, 1.16, 1.26] },
  }),
  item({
    id: "anx-10", name: "Outdoor Sink Cabinet 80 cm",
    description: "Stainless steel sink on a weather-resistant cabinet, cold-water tap",
    price: 420, unit: "per unit", category: "plumbing", subcategory: "plumbing",
    roomTypes: ["summer-kitchen"], color: "#C0C0C0",
    tags: ["sink", "outdoor", "stainless", "summer-kitchen"],
    realModel: { file: "kitchen-sink-80.glb", size: [0.8, 0.9, 0.6] },
  }),
  item({
    id: "anx-11", name: "Outdoor Counter Module 80 cm",
    description: "Stainless frame, HPL or stone top, doors, for covered outdoor kitchens",
    price: 360, unit: "per unit", category: "furniture", subcategory: "outdoor",
    roomTypes: ["summer-kitchen"], color: "#E8E4DC",
    tags: ["counter", "outdoor", "kitchen", "stainless"],
    realModel: { file: "kitchen-counter-80.glb", size: [0.8, 0.9, 0.6] },
  }),
  item({
    id: "anx-12", name: "Under-Counter Fridge 55 cm",
    description: "Built-under fridge, ~130 L, for a covered space protected from frost",
    price: 280, unit: "per unit", category: "plumbing", subcategory: "electrical",
    roomTypes: ["summer-kitchen"], color: "#F5F5F5",
    tags: ["fridge", "under-counter", "appliance"],
    realModel: { file: "fridge-55-uc.glb", size: [0.55, 0.85, 0.58] },
  }),
  item({
    id: "anx-13", name: "Picnic Table with Benches",
    description: "Pressure-treated pine, table and two benches, 183 cm",
    price: 340, unit: "per set", category: "furniture", subcategory: "outdoor",
    roomTypes: ["gazebo", "summer-kitchen"], color: "#8B6B47",
    tags: ["picnic", "table", "bench", "outdoor", "pine"],
    realModel: { file: "picnic-set-183.glb", size: [1.83, 0.74, 1.52] },
  }),
  // ── Workshop ──────────────────────────────────────────────
  item({
    id: "anx-14", name: "Workbench with Beech Top",
    description: "Solid beech top 40 mm, steel or timber frame, drawer, 170×60 cm",
    price: 390, unit: "per unit", category: "furniture", subcategory: "table",
    roomTypes: ["workshop"], color: "#B08D57",
    tags: ["workbench", "beech", "workshop"],
    realModel: { file: "workbench-170.glb", size: [1.7, 0.84, 0.6] },
  }),
  item({
    id: "anx-15", name: "Pegboard Tool Wall",
    description: "Steel pegboard 120×80 cm with hook set",
    price: 60, unit: "per unit", category: "furniture", subcategory: "storage",
    roomTypes: ["workshop"], color: "#C8A165",
    tags: ["pegboard", "tool-wall", "workshop"],
    realModel: { file: "pegboard-120.glb", size: [1.2, 0.8, 0.05] },
  }),
  item({
    id: "anx-16", name: "Steel Shelving Unit",
    description: "Galvanised boltless shelving, 5 shelves, 180×85×55 cm",
    price: 85, unit: "per unit", category: "furniture", subcategory: "storage",
    roomTypes: ["workshop"], color: "#8E99A4",
    tags: ["shelving", "steel", "storage", "workshop"],
    realModel: { file: "shelving-steel-85.glb", size: [0.85, 1.9, 0.55] },
  }),
  item({
    id: "anx-17", name: "Rolling Tool Cabinet",
    description: "Steel cabinet, 5 drawers on ball-bearing runners, lockable castors",
    price: 320, unit: "per unit", category: "furniture", subcategory: "storage",
    roomTypes: ["workshop"], color: "#B22222",
    tags: ["tool-cabinet", "drawers", "workshop"],
    realModel: { file: "tool-cabinet-70.glb", size: [0.7, 0.9, 0.45] },
  }),
  item({
    id: "anx-18", name: "LED Batten 120 cm IP65",
    description: "Sealed LED batten, ~36 W, 4000 K, for workshops and damp rooms",
    price: 28, unit: "per unit", category: "furniture", subcategory: "lighting",
    roomTypes: ["workshop", "summer-kitchen"], color: "#F5F5F5",
    tags: ["led", "batten", "ip65", "lighting"],
  }),
  // ── Artist studio ─────────────────────────────────────────
  item({
    id: "anx-19", name: "H-Frame Studio Easel",
    description: "Beech H-frame easel, adjustable tilt, holds canvases up to ~190 cm",
    price: 210, unit: "per unit", category: "furniture", subcategory: "decor",
    roomTypes: ["artist-studio"], color: "#8B6B47",
    tags: ["easel", "studio", "beech", "painting"],
  }),
  item({
    id: "anx-20", name: "Flat-File Drawer Chest",
    description: "5 shallow drawers for A1 paper, ~100×70×60 cm",
    price: 650, unit: "per unit", category: "furniture", subcategory: "storage",
    roomTypes: ["artist-studio"], color: "#F0EDE5",
    tags: ["flat-file", "plan-chest", "drawers", "studio"],
  }),
  item({
    id: "anx-21", name: "Tilting Drawing Table",
    description: "Drawing table with tilting top 120×80 cm, adjustable height",
    price: 280, unit: "per unit", category: "furniture", subcategory: "table",
    roomTypes: ["artist-studio"], color: "#C8A165",
    tags: ["drawing-table", "drafting", "studio"],
  }),
  item({
    id: "anx-22", name: "Daylight LED Panel",
    description: "60×60 cm LED panel, 5000 K, high colour rendering (CRI ≥ 90)",
    price: 70, unit: "per unit", category: "furniture", subcategory: "lighting",
    roomTypes: ["artist-studio", "garden-office"], color: "#F8FAFC",
    tags: ["led", "panel", "daylight", "cri", "lighting"],
  }),
  item({
    id: "anx-23", name: "Height-Adjustable Work Stool",
    description: "Gas-lift stool, seat 60–80 cm, foot ring",
    price: 95, unit: "per unit", category: "furniture", subcategory: "seating",
    roomTypes: ["artist-studio", "workshop"], color: "#333333",
    tags: ["stool", "work", "adjustable", "studio"],
    realModel: { file: "stool-bar-35.glb", size: [0.35, 0.7, 0.35] },
  }),
  // ── Garden lounge / gazebo ────────────────────────────────
  item({
    id: "anx-24", name: "Outdoor Sofa, 3 Seats",
    description: "Aluminium frame, weatherproof cushions, 180 cm",
    price: 850, unit: "per unit", category: "furniture", subcategory: "outdoor",
    roomTypes: ["garden-lounge", "gazebo"], color: "#8B7355",
    tags: ["sofa", "outdoor", "aluminium", "lounge"],
    realModel: { file: "outdoor-sofa-180.glb", size: [1.8, 0.7, 0.8] },
  }),
  item({
    id: "anx-25", name: "Outdoor Armchair",
    description: "Acacia or aluminium armchair with weatherproof cushion",
    price: 190, unit: "per unit", category: "furniture", subcategory: "outdoor",
    roomTypes: ["garden-lounge", "gazebo"], color: "#A0784C",
    tags: ["armchair", "outdoor", "lounge"],
    realModel: { file: "outdoor-chair-55.glb", size: [0.55, 0.85, 0.6] },
  }),
  item({
    id: "anx-26", name: "Outdoor Coffee Table",
    description: "Acacia slatted top, 80×50 cm, oiled",
    price: 160, unit: "per unit", category: "furniture", subcategory: "outdoor",
    roomTypes: ["garden-lounge", "gazebo"], color: "#D4A76A",
    tags: ["coffee-table", "outdoor", "acacia"],
    realModel: { file: "outdoor-coffee-80.glb", size: [0.8, 0.4, 0.5] },
  }),
  item({
    id: "anx-27", name: "Adjustable Sun Lounger",
    description: "Aluminium frame, textilene sling, 5-position backrest, 195 cm",
    price: 240, unit: "per unit", category: "furniture", subcategory: "outdoor",
    roomTypes: ["garden-lounge", "gazebo"], color: "#F5F3EF",
    tags: ["lounger", "sun", "outdoor"],
    realModel: { file: "lounger-195.glb", size: [0.7, 0.35, 1.95] },
  }),
  item({
    id: "anx-28", name: "Deck Storage Box",
    description: "Weatherproof cushion box, ~400 L, 120 cm",
    price: 140, unit: "per unit", category: "furniture", subcategory: "outdoor",
    roomTypes: ["garden-lounge", "gazebo"], color: "#6B6B6B",
    tags: ["deck-box", "storage", "outdoor"],
    realModel: { file: "deck-box-120.glb", size: [1.2, 0.6, 0.55] },
  }),
  item({
    id: "anx-29", name: "Outdoor Wall Light IP44",
    description: "Aluminium wall light, IP44, warm white LED",
    price: 55, unit: "per unit", category: "furniture", subcategory: "lighting",
    roomTypes: ["garden-lounge", "gazebo", "summer-kitchen"], color: "#3A3A3A",
    tags: ["wall-light", "outdoor", "ip44", "lighting"],
  }),
];
