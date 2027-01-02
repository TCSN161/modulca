/**
 * Public "uses" catalogue (home page + /uses/[slug]).
 *
 * Every picture on those pages is a CONCEPT made from the data below: the plan
 * (PlanSvg) and the Blender render (docs/research/blender-3d/uses/) read the
 * same module list. No lead times or built projects here: ModulCA has none yet.
 * The likely package and its price are computed in packageLine.ts. Texts live in src/i18n/messages/*.json → showcase.uses.<slug>.
 */
import { getPreset, type FurnitureItem } from "@/features/design/layouts";
import type { AnnexKind } from "@/features/design/annex/annexTypes";
import type { HeightVariant } from "@/features/design/annex/moduleHeight";
import { builtAreaM2, rowLength } from "@/features/design/sharedWalls";

/**
 * Legal route as far as our research goes (R3, docs/research/2026-11-30-R3-annex-permits.md,
 * Romania only, NOT reviewed by an architect):
 * possible = named annex kind, can fit art. 299 (2) c) if all conditions hold;
 * unclear / veryUnclear = F1 ❓ / F1 ❓❓; permit = living use, AC;
 * over20 = three or more modules, above the 20 m² limit of that route.
 */
export type RouteClass = "possible" | "unclear" | "veryUnclear" | "permit" | "over20";

export type ShowItem = FurnitureItem & { glb?: string };

export interface ShowModule {
  /** Configurator room type (MODULE_TYPES id). */
  type: string;
  /** Furniture from this configurator preset (the ones made for a public model are in useLayouts.ts). */
  preset: string;
  /** Concept props added on top of the preset. */
  extra?: ShowItem[];
  /** South side of the module in the picture ("doors" = double doors, shown open). */
  front: "glass" | "open" | "solid" | "doors";
  /** Wall to the module on its west side, when the two look the same from outside. */
  wallWest?: boolean;
}

export interface UseCase {
  slug: string;
  /** Has a concept render in public/images/uses/<slug>.jpg. */
  render: boolean;
  route: RouteClass;
  /** West → east, 3 × 3 m each; with `cols`, row by row from the north (the last row is the entry side). */
  modules: ShowModule[];
  /** Modules per row. Left out = one row. */
  cols?: number;
  /**
   * 6.04: E1 annex use (annexTypes.ts). Turns on the marketing sections of the
   * page: benefits, height, route, package, add-ons, FAQ and "Vreau o anexă".
   */
  annex?: AnnexKind;
  /** 6.04: height we recommend for this use (always the taller option, moduleHeight.ts). */
  height?: HeightVariant;
}

const item = (
  id: string, label: string, x: number, z: number, width: number, depth: number, height: number,
  extra: Partial<ShowItem> = {},
): ShowItem => ({ id, label, x, z, width, depth, height, color: "#8B7355", ...extra });

export const USE_CASES: UseCase[] = [
  {
    // 6.04: E1 gazebo / covered terrace.
    slug: "gazebo", render: true, route: "possible",
    annex: "gazebo", height: "sunk",
    modules: [{ type: "gazebo", preset: "picnic", front: "open" }],
  },
  {
    slug: "garden-storage", render: true, route: "possible",
    annex: "shed-workshop", height: "sunk",
    modules: [{ type: "workshop", preset: "garden-shed", front: "doors" }],
  },
  {
    slug: "summer-kitchen", render: true, route: "possible",
    annex: "summer-kitchen", height: "sunk",
    modules: [{ type: "summer-kitchen", preset: "line", front: "open" }],
  },
  {
    slug: "craft-workshop", render: true, route: "unclear",
    annex: "shed-workshop", height: "sunk",
    modules: [{ type: "workshop", preset: "workbench", front: "glass" }],
  },
  {
    slug: "music-room", render: true, route: "veryUnclear",
    modules: [{ type: "living", preset: "music", front: "glass" }],
  },
  {
    slug: "library", render: true, route: "veryUnclear",
    modules: [{
      type: "living", preset: "window-seat", front: "glass",
      extra: [
        item("cushion-w", "Cushion", 0.35, 0.3, 0.45, 0.2, 0.34, { color: "#A8662F", mountY: 0.45 }),
        item("cushion-m", "Cushion", 1.0, 0.3, 0.45, 0.2, 0.34, { color: "#56642B", mountY: 0.45 }),
        item("cushion-e", "Cushion", 1.65, 0.3, 0.45, 0.2, 0.34, { color: "#D9CBB0", mountY: 0.45 }),
      ],
    }],
  },
  {
    slug: "playroom", render: true, route: "veryUnclear",
    modules: [{
      type: "living", preset: "dining-nook", front: "glass",
      extra: [item("game", "Board Game", 0.93, 1.0, 0.5, 0.5, 0.03, { color: "#2F5D50", mountY: 0.75 })],
    }],
  },
  {
    slug: "garden-office", render: true, route: "veryUnclear",
    annex: "garden-office", height: "medium",
    modules: [
      { type: "garden-office", preset: "desk-sofa", front: "glass" },
      { type: "terrace", preset: "two-chairs", front: "open" },
    ],
  },
  {
    slug: "sauna", render: true, route: "unclear",
    annex: "sauna", height: "medium",
    modules: [
      { type: "sauna", preset: "cabin", front: "glass" },
      { type: "gazebo", preset: "loungers", front: "open" },
    ],
  },
  {
    // An open lounge is not named by the law: notification until Costin decides (18 Dec 2026).
    slug: "lounge", render: true, route: "unclear",
    annex: "garden-lounge", height: "sunk",
    modules: [
      { type: "summer-kitchen", preset: "line", front: "open" },
      { type: "gazebo", preset: "lounge", front: "open" },
    ],
  },
  {
    slug: "art-studio", render: true, route: "veryUnclear",
    annex: "artist-studio", height: "medium",
    modules: [
      { type: "workshop", preset: "painting", front: "glass" },
      { type: "garden-office", preset: "writer", front: "glass" },
    ],
  },
  {
    slug: "home-gym", render: true, route: "veryUnclear",
    modules: [
      { type: "garden-office", preset: "gym", front: "glass" },
      { type: "garden-office", preset: "yoga", front: "glass" },
    ],
  },
  {
    slug: "guest-room", render: true, route: "permit",
    modules: [
      { type: "bedroom", preset: "guest-suite", front: "glass" },
      { type: "bathroom", preset: "standard", front: "solid" },
    ],
  },
  // 18 Dec 2026: three and four modules. All over 20 m², so never "no formalities".
  {
    slug: "kitchen-dining-storage", render: true, route: "over20",
    modules: [
      { type: "summer-kitchen", preset: "line", front: "open" },
      { type: "gazebo", preset: "picnic", front: "open" },
      { type: "workshop", preset: "garden-shed", front: "doors" },
    ],
  },
  {
    slug: "office-bath-terrace", render: true, route: "over20",
    modules: [
      { type: "terrace", preset: "two-chairs", front: "open" },
      { type: "garden-office", preset: "desk-sofa", front: "glass" },
      { type: "bathroom", preset: "standard", front: "solid" },
    ],
  },
  {
    // 2 × 2: lounge and terrace in front, kitchen and shed behind them.
    slug: "lounge-kitchen-terrace", render: true, route: "over20", cols: 2,
    modules: [
      { type: "summer-kitchen", preset: "line", front: "open" },
      { type: "workshop", preset: "garden-shed", front: "doors" },
      { type: "gazebo", preset: "lounge-side", front: "open" },
      { type: "terrace", preset: "two-chairs-front", front: "open" },
    ],
  },
  {
    slug: "office-gym-bath", render: true, route: "over20",
    modules: [
      { type: "terrace", preset: "two-chairs", front: "open" },
      { type: "garden-office", preset: "desk-sofa", front: "glass" },
      { type: "garden-office", preset: "gym", front: "glass", wallWest: true },
      { type: "bathroom", preset: "standard", front: "solid" },
    ],
  },
];

/** 6.04: the use pages that carry the full marketing copy (E1 annex types). */
export const ANNEX_USES = USE_CASES.filter((u) => u.annex);

/** 18 Dec 2026: the home page shows every example, grouped by the number of modules. Five: only the L-shaped house (galleries.ts). */
export const USE_GROUPS = [1, 2, 3, 4, 5].map((modules) => ({
  modules,
  uses: USE_CASES.filter((u) => u.modules.length === modules),
}));

export function findUse(slug: string | null | undefined): UseCase | undefined {
  return USE_CASES.find((u) => u.slug === slug);
}

export function moduleItems(m: ShowModule): ShowItem[] {
  const preset = getPreset(m.type, m.preset)?.furniture ?? [];
  return m.extra ? [...preset, ...m.extra] : preset;
}

/** Grid cell of every module: row 0 = north, col 0 = west. */
export function cellsOf(u: UseCase): { row: number; col: number }[] {
  const cols = u.cols ?? u.modules.length;
  return u.modules.map((_, i) => ({ row: Math.floor(i / cols), col: i % cols }));
}

/**
 * Exterior size of the composition, one shared wall between neighbours
 * (5.36: 1 → 3.00, 2 → 5.75, 3 → 8.50 m; 9.00 / 17.25 / 25.50 m²; 2 × 2 → 33.06 m²).
 */
export function sizeOf(u: UseCase) {
  const n = u.modules.length;
  const cols = u.cols ?? n;
  return { modules: n, widthM: rowLength(cols), depthM: rowLength(Math.ceil(n / cols)), areaM2: builtAreaM2(cellsOf(u)) };
}

export const imagePath = (slug: string) => `/images/uses/${slug}.jpg`;
/** Seen from above, rendered from the same data (exportUsePlans.test.ts). */
export const planImagePath = (slug: string) => `/images/plans/uses/${slug}.webp`;

/** Public contact. WhatsApp shows only when a number is configured. */
export const CONTACT_EMAIL = "contact@modulca.eu";

export function mailtoHref(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export function whatsappHref(text: string, number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}
