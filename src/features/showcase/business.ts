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
 */
export interface BusinessUse {
  slug: string;
  pictures: string[];
}

export const BUSINESS_USES: BusinessUse[] = [
  { slug: "christmas-chalet", pictures: ["evening", "night", "day", "dark"] },
  { slug: "takeaway-coffee", pictures: ["day", "autumn", "winter", "dark"] },
  { slug: "street-food", pictures: ["day", "winter", "dark"] },
  { slug: "local-products", pictures: ["day", "autumn", "dark"] },
  { slug: "ticket-booth", pictures: ["day", "evening"] },
];

/** One 3 × 3 m module, as in the 3D model behind the pictures; inside with the 0.25 m walls of layouts.ts. */
export const BUSINESS_SIZE = { widthM: 3, depthM: 3, areaM2: 9, insideM2: 6.25, heightM: 2.48 };

export const findBusinessUse = (slug: string | null | undefined) => BUSINESS_USES.find((b) => b.slug === slug);

export const businessImagePath = (slug: string, file: string) => `/images/business/${slug}/${file}.webp`;
