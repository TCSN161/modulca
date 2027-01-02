import { builtAreaM2, rowLength } from "@/features/design/sharedWalls";

/**
 * Concepts for businesses and events (Costin, 31 Dec 2026): a timber module with
 * a serving hatch. Kept apart from USE_CASES on purpose: these are not annexes of
 * a house, so they have no package price, no "no formalities" route and no guest
 * project. Commercial use → building permit (permits/route.ts), to be confirmed
 * by an architect.
 *
 * Every picture is AI generated, made from our own 3D model, and carries the AI
 * label. Files: public/images/business/<slug>/<file>.webp (under 200 KB, no
 * metadata); the first one is the picture on the card. `file` is also the caption:
 * showcase.life.scenes.<file>. Texts: showcase.business.items.<slug>.
 *
 * 1 Jan 2027: more groups, without the hatch: tourism, companies, more ideas for the home.
 * A file called "model-…" is a plain rendering of the 3D model, without AI: it gets the "3D rendering" label.
 */
export interface BusinessUse {
  slug: string;
  /** "<scene>-glazed" = the second variant (waiting area closed with glass), a set of its own on the page. */
  pictures: string[];
  /** Without a group: a module with a serving hatch. */
  group?: "tourism" | "firms" | "home";
  /** 3 × 3 m modules in a row; 1 when missing. */
  modules?: number;
  /** May stand in a private garden: the page says "ask the town hall" instead of "usually needs a permit". */
  askPermit?: boolean;
}

export const BUSINESS_USES: BusinessUse[] = [
  { slug: "christmas-chalet", pictures: ["evening", "night", "day", "dark"] },
  { slug: "takeaway-coffee", pictures: ["day", "autumn", "winter", "dark"] },
  { slug: "street-food", pictures: ["day", "winter", "dark"] },
  { slug: "local-products", pictures: ["day", "autumn", "dark"] },
  { slug: "ticket-booth", pictures: ["day", "evening"] },
  { slug: "glamping-cabin", group: "tourism", pictures: ["day", "evening", "winter", "dark"] },
  { slug: "guesthouse-cabin", group: "tourism", modules: 2, pictures: ["day", "autumn", "dark"] },
  { slug: "campsite-reception", group: "tourism", modules: 2, pictures: ["day", "side", "evening", "winter", "dark", "day-glazed", "side-glazed", "evening-glazed", "winter-glazed", "dark-glazed"] },
  { slug: "sauna-spa", group: "tourism", modules: 2, pictures: ["day", "evening", "winter", "dark"] },
  { slug: "pool-house", group: "tourism", modules: 2, askPermit: true, pictures: ["day", "evening"] },
  { slug: "sales-office", group: "firms", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "security-cabin", group: "firms", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "site-office", group: "firms", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "meeting-room", group: "firms", modules: 2, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "pop-up-shop", group: "firms", pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "greenhouse", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "bike-shed", group: "home", askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "garden-bathroom", group: "home", askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "carport", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
  { slug: "teen-room", group: "home", modules: 2, askPermit: true, pictures: ["model-light", "model-dark", "model-angle"] },
];

export const isModelPicture = (file: string) => file.startsWith("model-");

/**
 * Outside size by the same rule as every other page (neighbours share one wall), height as in the 3D model
 * behind the pictures. Inside only for one closed module, with the 0.25 m walls of layouts.ts.
 */
export function businessSize({ modules = 1 }: Pick<BusinessUse, "modules">) {
  const cells = Array.from({ length: modules }, (_, col) => ({ row: 0, col }));
  return { modules, widthM: rowLength(modules), depthM: 3, areaM2: builtAreaM2(cells), insideM2: modules === 1 ? 6.25 : null, heightM: 2.48 };
}

export const findBusinessUse = (slug: string | null | undefined) => BUSINESS_USES.find((b) => b.slug === slug);

export const businessImagePath = (slug: string, file: string) => `/images/business/${slug}/${file}.webp`;
