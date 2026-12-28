#!/usr/bin/env node
/**
 * ModulCA — Concepts Seeder for `public.featured_projects`
 *
 * ModulCA has no built project, client or review yet (Dec 2026), and rows in
 * this table are public. So this script can only write layout CONCEPTS: no
 * place, cost, build time, photo, certification or other claim. The texts match
 * FALLBACK_PROJECTS in src/features/portfolio/service.ts. `conceptProblems`
 * refuses anything else before the first write.
 *
 * The slugs are those of the earlier, invented showcase, so a run overwrites
 * those rows with concepts (upsert by slug).
 *
 * Usage:
 *   node scripts/seed-demo-projects.mjs           prints what would be written
 *   node scripts/seed-demo-projects.mjs --write   writes to Supabase
 *
 * --write needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * (environment or .env.local).
 */

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const CONCEPT_LABEL = "Concept (not built)";

/** Create a module config with sensible defaults for seed data */
function mkModule(row, col, moduleType, label, layoutPreset, opts = {}) {
  return {
    row,
    col,
    moduleType,
    label,
    layoutPreset,
    floorFinish: opts.floor || "oak-natural",
    wallColor: opts.wall || "pure-white",
    furnitureOverrides: {},
    wallConfigs: opts.walls || {
      north: row === 0 ? "solid" : "none",
      south: "solid",
      east: "solid",
      west: col === 0 ? "solid" : "none",
    },
  };
}

/** A layout concept: area and module count come from the modules (9 m² each). */
function concept(slug, title, description, styleDirection, finishLevel, displayOrder, modules) {
  return {
    slug,
    title,
    subtitle: CONCEPT_LABEL,
    description,
    location: "",
    area_sqm: modules.length * 9,
    module_count: modules.length,
    estimated_cost_eur: 0,
    assembly_duration_days: 0,
    tags: ["Concept"],
    hero_image_url: "",
    gallery_image_urls: [],
    highlights: [],
    design_data: { modules, styleDirection, finishLevel },
    display_order: displayOrder,
  };
}

export const CONCEPTS = [
  concept("riverside-cabin", "Riverside Cabin",
    "An L-shaped layout of six modules: living and kitchen in the long wing, two bedrooms in the short wing.",
    "scandinavian", "mid", 10, [
      mkModule(0, 0, "living", "Living & Kitchen", "open-loft"),
      mkModule(0, 1, "living", "Dining", "dining-zone"),
      mkModule(0, 2, "living", "Lounge", "lounge-zone"),
      mkModule(1, 0, "bedroom", "Master Bedroom", "queen-centered"),
      mkModule(1, 1, "bedroom", "Second Bedroom", "twin-beds"),
      mkModule(1, 2, "bathroom", "Bathroom", "full-bath"),
    ]),
  concept("urban-studio", "Urban Studio Loft",
    "Three modules in a row: kitchen, bathroom and sleeping area.",
    "industrial", "mid", 20, [
      mkModule(0, 0, "living", "Living + Kitchen", "kitchen-compact"),
      mkModule(0, 1, "bedroom", "Bedroom", "queen-centered"),
      mkModule(0, 2, "bathroom", "Bathroom", "compact-bath"),
    ]),
  concept("family-courtyard", "Family Courtyard House",
    "Twelve modules in a U-shape around a central garden, with day and night zones apart.",
    "warm-contemporary", "high", 30, [
      // North wing — day zone
      mkModule(0, 0, "living", "Living Room", "lounge-zone"),
      mkModule(0, 1, "living", "Dining", "dining-zone"),
      mkModule(0, 2, "living", "Kitchen", "kitchen-compact"),
      mkModule(0, 3, "utility", "Entry", "hallway"),
      // West wing — parents
      mkModule(1, 0, "bedroom", "Master Bedroom", "queen-centered"),
      mkModule(2, 0, "bathroom", "Master Bath", "full-bath"),
      // East wing — kids
      mkModule(1, 3, "bedroom", "Child Bedroom 1", "twin-beds"),
      mkModule(2, 3, "bedroom", "Child Bedroom 2", "twin-beds"),
      mkModule(3, 3, "bathroom", "Kids Bath", "compact-bath"),
      // South wing — utility
      mkModule(3, 0, "utility", "Laundry", "utility-compact"),
      mkModule(3, 1, "utility", "Storage", "utility-compact"),
      mkModule(3, 2, "utility", "Mudroom", "hallway"),
    ]),
  concept("eco-lodge", "Eco-Lodge Retreat",
    "Five modules with timber finishes, designed as a small lodge.",
    "biophilic", "high", 40, [
      mkModule(0, 0, "living", "Great Room", "open-loft"),
      mkModule(0, 1, "living", "Dining", "dining-zone"),
      mkModule(1, 0, "bedroom", "Master Bedroom", "queen-centered"),
      mkModule(1, 1, "bathroom", "Bathroom", "full-bath"),
      mkModule(0, 2, "utility", "Kitchen", "kitchen-compact"),
    ]),
  concept("office-pod", "Garden Office Pod",
    "Two modules in the garden, used as a home office.",
    "industrial", "mid", 50, [
      mkModule(0, 0, "office", "Main Desk", "desk-double"),
      mkModule(0, 1, "office", "Meeting Nook", "meeting-nook"),
    ]),
  concept("duplex-rental", "Modular Duplex",
    "Eight modules split into two mirrored apartments of four modules.",
    "scandinavian", "mid", 60, [
      // Unit A
      mkModule(0, 0, "living", "Unit A — Living", "kitchen-compact"),
      mkModule(0, 1, "bedroom", "Unit A — Bedroom", "queen-centered"),
      mkModule(1, 0, "bathroom", "Unit A — Bath", "compact-bath"),
      mkModule(1, 1, "utility", "Unit A — Utility", "utility-compact"),
      // Unit B (mirrored)
      mkModule(0, 2, "living", "Unit B — Living", "kitchen-compact"),
      mkModule(0, 3, "bedroom", "Unit B — Bedroom", "queen-centered"),
      mkModule(1, 2, "utility", "Unit B — Utility", "utility-compact"),
      mkModule(1, 3, "bathroom", "Unit B — Bath", "compact-bath"),
    ]),
  concept("tiny-house", "Four-Module House",
    "Four modules in a square: living and kitchen, dining, bedroom and bathroom.",
    "japanese-wabi-sabi", "mid", 70, [
      mkModule(0, 0, "living", "Living / Kitchen", "kitchen-compact"),
      mkModule(0, 1, "living", "Dining Nook", "dining-zone"),
      mkModule(1, 0, "bedroom", "Loft Bedroom", "queen-centered"),
      mkModule(1, 1, "bathroom", "Bathroom", "compact-bath"),
    ]),
  concept("accessible-bungalow", "Single-Level House",
    "Seven modules on one level: living, dining and kitchen in the middle row, bedrooms on both sides.",
    "warm-contemporary", "mid", 80, [
      mkModule(1, 0, "living", "Living Room", "lounge-zone"),
      mkModule(1, 1, "living", "Dining", "dining-zone"),
      mkModule(1, 2, "living", "Kitchen", "kitchen-compact"),
      mkModule(0, 1, "bedroom", "Master Bedroom", "queen-accessible"),
      mkModule(2, 1, "bedroom", "Guest Bedroom", "queen-centered"),
      mkModule(0, 2, "bathroom", "Master Bath", "accessible-bath"),
      mkModule(2, 2, "utility", "Laundry", "utility-compact"),
    ]),
  concept("vineyard-guesthouse", "Two-Module Guest House",
    "Two modules: a living room with a kitchenette, and a bedroom.",
    "mediterranean", "high", 90, [
      mkModule(0, 0, "living", "Living / Kitchenette", "kitchen-compact"),
      mkModule(0, 1, "bedroom", "Bedroom + Ensuite", "queen-ensuite"),
    ]),
  concept("eco-village", "Three Small Units",
    "Nine modules as three identical units, each with a living room, a bedroom and a bathroom.",
    "biophilic", "mid", 100, [
      // Unit 1
      mkModule(0, 0, "living", "Unit 1 Living", "kitchen-compact"),
      mkModule(0, 1, "bedroom", "Unit 1 Bed", "queen-centered"),
      mkModule(0, 2, "bathroom", "Unit 1 Bath", "compact-bath"),
      // Unit 2
      mkModule(1, 0, "living", "Unit 2 Living", "kitchen-compact"),
      mkModule(1, 1, "bedroom", "Unit 2 Bed", "queen-centered"),
      mkModule(1, 2, "bathroom", "Unit 2 Bath", "compact-bath"),
      // Unit 3
      mkModule(2, 0, "living", "Unit 3 Living", "kitchen-compact"),
      mkModule(2, 1, "bedroom", "Unit 3 Bed", "queen-centered"),
      mkModule(2, 2, "bathroom", "Unit 3 Bath", "compact-bath"),
    ]),
];

/** Why a row may not be written; empty = a clearly labelled concept with no claims. */
export function conceptProblems(row) {
  const problems = [];
  if (row.subtitle !== CONCEPT_LABEL) problems.push(`subtitle must be "${CONCEPT_LABEL}"`);
  if (row.tags?.length !== 1 || row.tags[0] !== "Concept") problems.push('tags must be ["Concept"]');
  // present and empty: a missing column would keep the old value on update
  for (const k of ["location", "hero_image_url"]) if (row[k] !== "") problems.push(`${k} must be empty`);
  for (const k of ["estimated_cost_eur", "assembly_duration_days"]) if (row[k] !== 0) problems.push(`${k} must be 0`);
  for (const k of ["gallery_image_urls", "highlights"]) if (row[k]?.length !== 0) problems.push(`${k} must be empty`);
  return problems;
}

/** Next.js reads .env.local itself; a plain Node script has to do it. */
function loadEnvLocal() {
  try {
    const envPath = join(dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
    for (const line of readFileSync(envPath, "utf-8").split("\n")) {
      const match = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no .env.local: the variables may be set outside */
  }
}

async function main() {
  const bad = CONCEPTS.flatMap((c) => conceptProblems(c).map((p) => `${c.slug}: ${p}`));
  if (bad.length > 0) throw new Error(`Not a labelled concept, nothing written:\n  ${bad.join("\n  ")}`);

  if (!process.argv.includes("--write")) {
    for (const c of CONCEPTS) console.log(`${c.slug.padEnd(22)} ${c.title} — ${c.subtitle}, ${c.module_count} modules`);
    console.log("\nNothing written. Add --write to upsert these rows in Supabase.");
    return;
  }

  loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");

  const { createClient } = await import("@supabase/supabase-js");
  const { error } = await createClient(url, key, { auth: { persistSession: false } })
    .from("featured_projects")
    .upsert(CONCEPTS, { onConflict: "slug" });
  if (error) throw new Error(error.message);
  console.log(`Wrote ${CONCEPTS.length} concepts.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
