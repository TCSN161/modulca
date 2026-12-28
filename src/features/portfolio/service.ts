/**
 * Portfolio service — Supabase fetch with hardcoded fallback.
 *
 * All functions are safe to call from Server Components (RSC).
 * If Supabase is misconfigured or unreachable, they return curated fallback
 * data so the portfolio page always renders something useful.
 *
 * Strategy:
 *   - Use the anon key (public-read policy is enabled on featured_projects)
 *   - Cache for 1 hour via Next.js ISR (set at page-level with `revalidate`)
 *   - Fallback to FALLBACK_PROJECTS if fetch fails or returns empty
 */

import { createClient } from "@supabase/supabase-js";
import type { PortfolioProject } from "./types";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** Read-only Supabase client (anon key). Null if not configured. */
function getReadClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Transform a raw Supabase row into our domain PortfolioProject type */
function rowToProject(row: Record<string, unknown>): PortfolioProject {
  return {
    slug: row.slug as string,
    title: row.title as string,
    subtitle: (row.subtitle as string) || undefined,
    description: (row.description as string) || "",
    location: (row.location as string) || "",
    country: extractCountry((row.location as string) || ""),
    areaSqm: Number(row.area_sqm) || 0,
    moduleCount: Number(row.module_count) || 0,
    estimatedCostEur: Number(row.estimated_cost_eur) || 0,
    assemblyDurationDays: Number(row.assembly_duration_days) || 0,
    tags: (row.tags as string[]) || [],
    heroImageUrl: (row.hero_image_url as string) || "",
    galleryImageUrls: (row.gallery_image_urls as string[]) || [],
    highlights: (row.highlights as string[]) || [],
    styleDirection: (row.design_data as Record<string, unknown>)?.styleDirection as string | undefined,
    designData: (row.design_data as Record<string, unknown>) || undefined,
    displayOrder: Number(row.display_order) || 0,
  };
}

function extractCountry(location: string): string {
  const parts = location.split(",").map((s) => s.trim());
  return parts[parts.length - 1] || "";
}

/**
 * Fetch all published featured projects, sorted by display_order.
 * Falls back to the hardcoded list if Supabase is down or empty.
 */
export async function listPortfolioProjects(): Promise<PortfolioProject[]> {
  const sb = getReadClient();
  if (!sb) return FALLBACK_PROJECTS;

  try {
    const { data, error } = await sb
      .from("featured_projects")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.warn("[portfolio] Supabase fetch failed, using fallback:", error.message);
      return FALLBACK_PROJECTS;
    }

    if (!data || data.length === 0) {
      console.info("[portfolio] No rows in featured_projects, using fallback");
      return FALLBACK_PROJECTS;
    }

    return data.map(rowToProject);
  } catch (err) {
    console.warn("[portfolio] Fetch threw, using fallback:", err);
    return FALLBACK_PROJECTS;
  }
}

/** Fetch a single project by slug (for detail pages) */
export async function getPortfolioProjectBySlug(slug: string): Promise<PortfolioProject | null> {
  const sb = getReadClient();
  if (!sb) return FALLBACK_PROJECTS.find((p) => p.slug === slug) || null;

  try {
    const { data, error } = await sb
      .from("featured_projects")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return FALLBACK_PROJECTS.find((p) => p.slug === slug) || null;
    }

    return rowToProject(data as Record<string, unknown>);
  } catch {
    return FALLBACK_PROJECTS.find((p) => p.slug === slug) || null;
  }
}

/** Get all slugs (for generateStaticParams) */
export async function getAllPortfolioSlugs(): Promise<string[]> {
  const projects = await listPortfolioProjects();
  return projects.map((p) => p.slug);
}

/* ═══════════════════════════════════════════════════════════════
   FALLBACK DATA — CONCEPTS ONLY
   ModulCA has no built project yet (23 Dec 2026). These entries are
   layout concepts kept only so the old /portfolio/<slug> addresses
   still redirect. No location, cost, build time, certification or
   photo: never add any until a project is really built.
   ═══════════════════════════════════════════════════════════════ */

function concept(
  slug: string, title: string, description: string,
  areaSqm: number, moduleCount: number, styleDirection: string, displayOrder: number,
): PortfolioProject {
  return {
    slug, title, subtitle: "Concept (not built)", description,
    location: "", areaSqm, moduleCount, estimatedCostEur: 0, assemblyDurationDays: 0,
    tags: ["Concept"], heroImageUrl: "", highlights: [], styleDirection, displayOrder,
  };
}

export const FALLBACK_PROJECTS: PortfolioProject[] = [
  concept("riverside-cabin", "Riverside Cabin", "An L-shaped layout of six modules: living and kitchen in the long wing, two bedrooms in the short wing.", 54, 6, "scandinavian", 10),
  concept("urban-studio", "Urban Studio Loft", "Three modules in a row: kitchen, bathroom and sleeping area.", 27, 3, "industrial", 20),
  concept("family-courtyard", "Family Courtyard House", "Twelve modules in a U-shape around a central garden, with day and night zones apart.", 108, 12, "warm-contemporary", 30),
  concept("eco-lodge", "Eco-Lodge Retreat", "Five modules with timber finishes, designed as a small lodge.", 45, 5, "biophilic", 40),
  concept("office-pod", "Garden Office Pod", "Two modules in the garden, used as a home office.", 18, 2, "industrial", 50),
  concept("duplex-rental", "Modular Duplex", "Eight modules split into two mirrored apartments of four modules.", 72, 8, "scandinavian", 60),
];
