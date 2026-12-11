/**
 * Traditional Romanian style — catalog set (3.19).
 *
 * Product types follow the style direction in `features/design/styles.ts`
 * (hand-scraped oak, lime plaster, ceramic tiled stove, wrought iron, woven
 * wool, carved wood). Same subcategories as the other styles so Express
 * (`pickProducts`) finds one product per subcategory and room.
 *
 * Prices: indicative RO retail / craftsman ranges for 2026, not supplier
 * quotes (`priceIsEstimate`). No brand: these are generic product types sold
 * by many Romanian makers and DIY chains; a supplier is attached when a real
 * offer is sourced.
 */
import type { ProductEntry } from "../types";
import { item } from "./build";

const TR = ["traditional-romanian"];

export const TRADITIONAL_ROMANIAN_PRODUCTS: ProductEntry[] = [
  // ── Finishing ──────────────────────────────────────────────
  item({
    id: "trd-01", name: "Hand-Scraped Solid Oak Planks",
    description: "Solid oak, 20 mm, hand-scraped and oiled, widths up to 18 cm",
    price: 68, unit: "per m²", category: "finishing", subcategory: "flooring",
    styles: TR, roomTypes: ["bedroom", "living", "office", "hallway"],
    color: "#8B6914", tags: ["oak", "solid-wood", "flooring", "hand-scraped", "oiled"],
    variants: [
      { label: "Natural Oil", color: "#A07A3A" },
      { label: "Smoked Oak", color: "#6B4E2A" },
    ],
  }),
  item({
    id: "trd-02", name: "Fir Floorboards",
    description: "Tongue-and-groove fir boards, 28 mm, sanded, ready to oil",
    price: 24, unit: "per m²", category: "finishing", subcategory: "flooring",
    styles: TR, roomTypes: ["bedroom", "living", "office"],
    color: "#C4A882", tags: ["fir", "softwood", "flooring", "tongue-and-groove"],
  }),
  item({
    id: "trd-03", name: "Lime Plaster Finish",
    description: "Natural lime finishing plaster, breathable, applied by hand, per m²",
    price: 14, unit: "per m²", category: "finishing", subcategory: "wall-finish",
    styles: TR, roomTypes: ["bedroom", "living", "office", "kitchen", "hallway"],
    color: "#F5F0E0", tags: ["lime", "plaster", "wall", "breathable"],
  }),
  item({
    id: "trd-04", name: "Handmade Terracotta Floor Tiles",
    description: "Fired clay tiles 30×30 cm, sealed, for kitchen, bath and porch",
    price: 38, unit: "per m²", category: "finishing", subcategory: "tile",
    styles: TR, roomTypes: ["kitchen", "bathroom", "hallway", "terrace"],
    color: "#C4703A", tags: ["terracotta", "clay", "tile", "floor", "handmade"],
  }),
  item({
    id: "trd-05", name: "Glazed Ceramic Wall Tiles",
    description: "Handmade glazed tiles 10×10 cm, folk green or ox-blood red",
    price: 55, unit: "per m²", category: "finishing", subcategory: "tile",
    styles: TR, roomTypes: ["kitchen", "bathroom"],
    color: "#4A6B3A", tags: ["ceramic", "glazed", "tile", "wall", "handmade"],
    variants: [
      { label: "Folk Green", color: "#4A6B3A" },
      { label: "Ox-Blood Red", color: "#A04030" },
    ],
  }),
  item({
    id: "trd-06", name: "Solid Oak Worktop",
    description: "Glued solid oak worktop, 40 mm, oiled, per linear metre (60 cm deep)",
    price: 140, unit: "per linear m", category: "finishing", subcategory: "countertop",
    styles: TR, roomTypes: ["kitchen"],
    color: "#8B6914", tags: ["oak", "worktop", "countertop", "kitchen"],
  }),
  item({
    id: "trd-07", name: "Carved Wood Wall Panel",
    description: "Fretwork panel in Maramureș style, lime wood, 60×90 cm",
    price: 180, unit: "per panel", category: "furniture", subcategory: "decor",
    styles: TR, roomTypes: ["living", "hallway", "terrace"],
    color: "#8B6914", tags: ["carved", "fretwork", "wood", "panel", "maramures"],
  }),
  // ── Heating ───────────────────────────────────────────────
  item({
    id: "trd-08", name: "Ceramic Tiled Stove",
    description: "Wood-fired stove clad in glazed tiles, built on site by a stove maker, ~6 kW",
    price: 3200, unit: "per unit", category: "plumbing", subcategory: "hvac",
    styles: TR, roomTypes: ["living", "bedroom"],
    color: "#4A6B3A", tags: ["stove", "soba", "tiled", "wood-fired", "heating"],
    variants: [
      { label: "Folk Green", color: "#4A6B3A" },
      { label: "Cream White", color: "#F0E8D0" },
    ],
  }),
  // ── Lighting ──────────────────────────────────────────────
  item({
    id: "trd-09", name: "Wrought Iron Chandelier",
    description: "Hand-forged iron, 6 candle-style arms, 70 cm diameter",
    price: 290, unit: "per unit", category: "furniture", subcategory: "lighting",
    styles: TR, roomTypes: ["living", "kitchen"],
    color: "#3A3A3A", tags: ["chandelier", "wrought-iron", "forged", "lighting"],
  }),
  item({
    id: "trd-10", name: "Wrought Iron Wall Sconce",
    description: "Hand-forged iron wall light with linen shade, IP44 version for the porch",
    price: 85, unit: "per unit", category: "furniture", subcategory: "lighting",
    styles: TR, roomTypes: ["bedroom", "hallway", "terrace"],
    color: "#3A3A3A", tags: ["sconce", "wall-light", "wrought-iron", "lighting"],
  }),
  // ── Textiles ──────────────────────────────────────────────
  item({
    id: "trd-11", name: "Hand-Woven Wool Rug",
    description: "Flat-woven wool rug on a traditional loom, 170×240 cm",
    price: 420, unit: "per unit", category: "furniture", subcategory: "textile",
    styles: TR, roomTypes: ["living", "bedroom"],
    color: "#A04030", tags: ["rug", "wool", "hand-woven", "kilim", "textile"],
  }),
  item({
    id: "trd-12", name: "Woven Cotton Table Runner",
    description: "Loom-woven cotton runner with red folk motifs, 40×180 cm",
    price: 35, unit: "per unit", category: "furniture", subcategory: "textile",
    styles: TR, roomTypes: ["kitchen", "living"],
    color: "#A04030", tags: ["runner", "cotton", "woven", "folk", "textile"],
  }),
  item({
    id: "trd-13", name: "Wool Blanket",
    description: "Thick woven wool blanket, natural dyes, 150×200 cm",
    price: 120, unit: "per unit", category: "furniture", subcategory: "textile",
    styles: TR, roomTypes: ["bedroom", "living"],
    color: "#7A3028", tags: ["blanket", "wool", "woven", "textile"],
  }),
  // ── Furniture ─────────────────────────────────────────────
  item({
    id: "trd-14", name: "Solid Oak Bed with Carved Headboard",
    description: "Solid oak frame and slats, carved headboard, for a 160×200 cm mattress",
    price: 1350, unit: "per unit", category: "furniture", subcategory: "bed",
    styles: TR, roomTypes: ["bedroom"],
    color: "#8B6914", tags: ["bed", "oak", "carved", "double"],
  }),
  item({
    id: "trd-15", name: "Painted Dowry Chest",
    description: "Solid fir chest, hand-painted floral motifs, 100×50×55 cm",
    price: 480, unit: "per unit", category: "furniture", subcategory: "storage",
    styles: TR, roomTypes: ["bedroom", "living"],
    color: "#4A6B3A", tags: ["chest", "dowry", "painted", "fir", "storage"],
  }),
  item({
    id: "trd-16", name: "Rustic Solid Wood Dining Table",
    description: "Solid oak or ash top on trestle legs, 180×90 cm, seats 6",
    price: 950, unit: "per unit", category: "furniture", subcategory: "table",
    styles: TR, roomTypes: ["kitchen", "living"],
    color: "#8B6914", tags: ["table", "dining", "oak", "rustic"],
  }),
  item({
    id: "trd-17", name: "Wooden Bench with Backrest",
    description: "Solid fir bench, carved backrest, 180 cm, for kitchen or porch",
    price: 320, unit: "per unit", category: "furniture", subcategory: "seating",
    styles: TR, roomTypes: ["kitchen", "living", "terrace"],
    color: "#C4A882", tags: ["bench", "lavita", "fir", "carved", "seating"],
  }),
  // ── Plumbing ──────────────────────────────────────────────
  item({
    id: "trd-18", name: "Hand-Painted Ceramic Basin",
    description: "Countertop wash basin, glazed ceramic with painted motif, Ø42 cm",
    price: 260, unit: "per unit", category: "plumbing", subcategory: "plumbing",
    styles: TR, roomTypes: ["bathroom"],
    color: "#F0E8D0", tags: ["basin", "sink", "ceramic", "hand-painted", "bathroom"],
  }),
];
