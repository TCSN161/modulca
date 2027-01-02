import { builtAreaM2, rowLength } from "@/features/design/sharedWalls";

/**
 * Concepts for businesses and events (Costin, 31 Dec 2026): a timber module with
 * a serving hatch. Kept apart from USE_CASES on purpose: these are not annexes of
 * a house, so they have no package price and no "no formalities" route.
 * With `template` they open as a project. Commercial use → building permit (permits/route.ts), to be confirmed
 * by an architect.
 *
 * Every picture is AI generated, made from our own 3D model, and carries the AI
 * label. Files: public/images/business/<slug>/<file>.webp (under 200 KB, no
 * metadata); the first one is the picture on the card. `file` is also the caption:
 * showcase.life.scenes.<file>. Texts: showcase.business.items.<slug>.
 *
 * 1 Jan 2027: more groups, without the hatch: tourism, companies, home, summer, small shops, events, services, community, farm.
 * A file called "model-…" is a plain rendering of the 3D model, without AI: it gets the "3D rendering" label.
 */
export interface BusinessUse {
  slug: string;
  /** "<scene>-glazed" = the second variant (waiting area closed with glass), a set of its own on the page. */
  pictures: string[];
  /** Without a group: a module with a serving hatch. */
  group?: "tourism" | "firms" | "home" | "summer" | "shops" | "events" | "services" | "community" | "farm";
  /** 3 × 3 m modules in a row; 1 when missing. */
  modules?: number;
  /** An open frame, without an inside to measure. */
  open?: boolean;
  /** May stand in a private garden: the page says "ask the town hall" instead of "usually needs a permit". */
  askPermit?: boolean;
  /** Ready-made building (BUILDING_PRESETS) that opens as a project: plan, 3D, drawings and cost. */
  template?: string;
  /** The pictures show crates in front of the hatch; the model does not have them. */
  outside?: boolean;
}

export const BUSINESS_USES: BusinessUse[] = [
  { slug: "christmas-chalet", template: "christmas-chalet", pictures: ["evening", "night", "day", "dark"] },
  { slug: "takeaway-coffee", template: "takeaway-coffee", pictures: ["day", "autumn", "winter", "dark"] },
  { slug: "street-food", template: "street-food", pictures: ["day", "winter", "dark"] },
  { slug: "local-products", template: "local-products", outside: true, pictures: ["day", "autumn", "dark"] },
  { slug: "ticket-booth", template: "ticket-booth", pictures: ["day", "evening"] },
  { slug: "glamping-cabin", template: "cabin-glamping", group: "tourism", pictures: ["day", "evening", "winter", "dark"] },
  { slug: "guesthouse-cabin", group: "tourism", modules: 2, pictures: ["day", "autumn", "dark"] },
  { slug: "campsite-reception", group: "tourism", modules: 2, pictures: ["day", "side", "evening", "winter", "dark", "day-glazed", "side-glazed", "evening-glazed", "winter-glazed", "dark-glazed"] },
  { slug: "sauna-spa", group: "tourism", modules: 2, pictures: ["day", "evening", "winter", "dark"] },
  { slug: "pool-house", group: "tourism", modules: 2, askPermit: true, pictures: ["day", "evening"] },
  { slug: "sales-office", template: "sales-office", group: "firms", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "security-cabin", template: "security-cabin", group: "firms", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "site-office", template: "site-office", group: "firms", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "meeting-room", template: "meeting-room", group: "firms", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "pop-up-shop", template: "pop-up-shop", group: "firms", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "greenhouse", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "bike-shed", group: "home", askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "garden-bathroom", template: "garden-bathroom", group: "home", askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "carport", template: "carport", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "teen-room", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "ice-cream", template: "ice-cream", group: "summer", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "bakery", group: "summer", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "summer-bar", group: "summer", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "beach-bar", group: "summer", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "festival-bar", template: "festival-bar", group: "events", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "small-stage", group: "events", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "dressing-rooms", group: "events", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "event-toilets", group: "events", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "fair-stand", group: "events", open: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "wedding-pavilion", group: "events", open: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "barber-shop", template: "barber-shop", group: "services", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "massage-yoga", template: "massage-yoga", group: "services", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "photo-podcast-studio", template: "photo-podcast-studio", group: "services", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "bike-repair", template: "bike-repair", group: "services", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "pet-grooming", template: "pet-grooming", group: "services", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "flower-shop", template: "flower-shop", group: "shops", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "souvenir-press", template: "souvenir-press", group: "shops", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "parcel-point", group: "shops", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "farm-shop", template: "farm-shop", group: "shops", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "tourist-info", template: "tourist-info", group: "shops", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "wine-cellar", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "cinema-games-room", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "parents-home", group: "home", modules: 3, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "animal-shelter", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "rental-point", group: "tourism", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "car-wash", group: "services", modules: 2, open: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "sports-club", group: "community", modules: 3, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "town-hall-point", group: "community", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "bus-stop", group: "community", open: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "outdoor-classroom", group: "community", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "first-aid", group: "community", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "emergency-shelter", group: "community", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "small-stable", group: "farm", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "honey-room", group: "farm", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "cold-room", group: "farm", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
];

export const isModelPicture = (file: string) => file.startsWith("model-");

/**
 * Outside size by the same rule as every other page (neighbours share one wall), height as in the 3D model
 * behind the pictures. Inside only for one closed module, with the 0.25 m walls of layouts.ts.
 */
export function businessSize({ modules = 1, open }: Pick<BusinessUse, "modules" | "open">) {
  const cells = Array.from({ length: modules }, (_, col) => ({ row: 0, col }));
  return { modules, widthM: rowLength(modules), depthM: 3, areaM2: builtAreaM2(cells), insideM2: modules === 1 && !open ? 6.25 : null, heightM: 2.48 };
}

/** Whose "ask the town hall" text a concept with `askPermit` shows. */
export const askTextGroup = (group: BusinessUse["group"]) => (group === "home" || group === "farm" ? group : "tourism");

export const findBusinessUse = (slug: string | null | undefined) => BUSINESS_USES.find((b) => b.slug === slug);

export const businessImagePath = (slug: string, file: string) => `/images/business/${slug}/${file}.webp`;
