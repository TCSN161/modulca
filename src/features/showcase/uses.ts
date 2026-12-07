/**
 * Public "uses" catalogue (home page + /uses/[slug]).
 *
 * Every picture on those pages is a CONCEPT made from the data below: the plan
 * (PlanSvg) and the Blender render (docs/research/blender-3d/uses/) read the
 * same module list. No prices, lead times or built projects here: ModulCA has
 * none yet. Texts live in src/i18n/messages/*.json → showcase.uses.<slug>.
 */
import { getPreset, type FurnitureItem } from "@/features/design/layouts";

/**
 * Legal route as far as our research goes (R3, docs/research/2026-11-30-R3-annex-permits.md,
 * Romania only, NOT reviewed by an architect):
 * possible = named annex kind, can fit art. 299 (2) c) if all conditions hold;
 * unclear / veryUnclear = F1 ❓ / F1 ❓❓; permit = living use, AC.
 */
export type RouteClass = "possible" | "unclear" | "veryUnclear" | "permit";

export type ShowItem = FurnitureItem & { glb?: string };

export interface ShowModule {
  /** Configurator room type (MODULE_TYPES id). */
  type: string;
  /** Furniture from this configurator preset … */
  preset?: string;
  /** … or a concept arrangement that the configurator does not have yet. */
  items?: ShowItem[];
  /** South side of the module in the picture. */
  front: "glass" | "open" | "solid";
}

export interface UseCase {
  slug: string;
  /** Has a concept render in public/images/uses/<slug>.jpg. */
  render: boolean;
  route: RouteClass;
  /** West → east, 3 × 3 m each. */
  modules: ShowModule[];
}

const item = (
  id: string, label: string, x: number, z: number, width: number, depth: number, height: number,
  extra: Partial<ShowItem> = {},
): ShowItem => ({ id, label, x, z, width, depth, height, color: "#8B7355", ...extra });

const real = (name: string) => `/models/real/${name}.glb`;

const GYM: ShowItem[] = [
  item("rack", "Gym Rack", 0.3, 0.3, 1.35, 1.0, 2.1, { glb: real("gym-rack-135") }),
  item("dumbbells", "Dumbbell Rack", 1.7, 0.25, 1.0, 0.5, 0.8, { glb: real("dumbbell-rack-100") }),
  item("bench", "Gym Bench", 1.3, 1.35, 1.3, 0.55, 0.45, { glb: real("gym-bench-130") }),
  item("mat", "Yoga Mat", 0.35, 1.75, 0.61, 0.9, 0.05, { glb: real("floor-mat-100"), color: "#6B8E6B" }),
];

const TERRACE: ShowItem[] = [
  item("chair-w", "Outdoor Chair", 0.45, 1.25, 0.55, 0.55, 0.85, { glb: real("outdoor-chair-55"), facing: "east" }),
  item("side", "Side Table", 1.2, 1.3, 0.45, 0.45, 0.45),
  item("chair-e", "Outdoor Chair", 1.85, 1.25, 0.55, 0.55, 0.85, { glb: real("outdoor-chair-55"), facing: "west" }),
  item("planter", "Planter", 1.8, 0.3, 0.8, 0.4, 0.45, { glb: real("planter-80"), color: "#4F7942" }),
];

const ATELIER: ShowItem[] = [
  item("easel", "Easel", 0.45, 1.3, 0.7, 0.6, 1.65),
  item("table", "Work Table", 0.25, 0.25, 1.2, 0.6, 0.75, { glb: real("desk-120"), color: "#C8A165" }),
  item("shelf", "Wood Shelving", 1.65, 0.25, 0.89, 0.5, 1.79, { glb: real("shelving-wood-89"), color: "#C8A165" }),
  item("stool", "Bar Stool", 1.25, 1.3, 0.35, 0.35, 0.7, { glb: real("stool-bar-35") }),
];

export const USE_CASES: UseCase[] = [
  {
    slug: "garden-office", render: true, route: "veryUnclear",
    modules: [
      { type: "garden-office", preset: "desk-sofa", front: "glass" },
      { type: "terrace", items: TERRACE, front: "open" },
    ],
  },
  {
    slug: "guest-room", render: true, route: "permit",
    modules: [
      { type: "bedroom", preset: "alcove-guest", front: "glass" },
      { type: "bathroom", preset: "standard", front: "solid" },
    ],
  },
  {
    slug: "sauna", render: true, route: "unclear",
    modules: [
      { type: "sauna", preset: "cabin", front: "glass" },
      { type: "gazebo", preset: "loungers", front: "open" },
    ],
  },
  {
    slug: "art-studio", render: true, route: "veryUnclear",
    modules: [
      { type: "workshop", items: ATELIER, front: "glass" },
      { type: "garden-office", preset: "writer", front: "glass" },
    ],
  },
  {
    slug: "home-gym", render: true, route: "veryUnclear",
    modules: [
      { type: "garden-office", items: GYM, front: "glass" },
      { type: "garden-office", preset: "yoga", front: "glass" },
    ],
  },
  {
    slug: "lounge", render: true, route: "possible",
    modules: [
      { type: "summer-kitchen", preset: "line", front: "open" },
      { type: "gazebo", preset: "lounge", front: "open" },
    ],
  },
  {
    slug: "music-room", render: false, route: "veryUnclear",
    modules: [{ type: "living", preset: "media", front: "glass" }],
  },
  {
    slug: "craft-workshop", render: false, route: "unclear",
    modules: [{ type: "workshop", preset: "workbench", front: "glass" }],
  },
  {
    slug: "library", render: false, route: "veryUnclear",
    modules: [{ type: "living", preset: "window-seat", front: "glass" }],
  },
  {
    slug: "playroom", render: false, route: "veryUnclear",
    modules: [{ type: "living", preset: "dining-nook", front: "glass" }],
  },
  {
    slug: "summer-kitchen", render: false, route: "possible",
    modules: [{ type: "summer-kitchen", preset: "line", front: "open" }],
  },
  {
    slug: "garden-storage", render: false, route: "possible",
    modules: [{ type: "workshop", preset: "garden-shed", front: "solid" }],
  },
];

export const FEATURED_USES = USE_CASES.filter((u) => u.render);
export const OTHER_USES = USE_CASES.filter((u) => !u.render);

export function findUse(slug: string | null | undefined): UseCase | undefined {
  return USE_CASES.find((u) => u.slug === slug);
}

export function moduleItems(m: ShowModule): ShowItem[] {
  if (m.items) return m.items;
  return m.preset ? getPreset(m.type, m.preset)?.furniture ?? [] : [];
}

/** Exterior size of the composition (modules are 3 × 3 m, side by side). */
export function sizeOf(u: UseCase) {
  const n = u.modules.length;
  return { modules: n, widthM: n * 3, depthM: 3, areaM2: n * 9 };
}

export const imagePath = (slug: string) => `/images/uses/${slug}.jpg`;

/** Public contact. WhatsApp shows only when a number is configured. */
export const CONTACT_EMAIL = "contact@modulca.eu";

export function mailtoHref(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export function whatsappHref(text: string, number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}
