/**
 * Design Inspiration images (BUG-ST35).
 * ────────────────────────────────────
 * The pins in renderConstants.ts have no photos (generic Unsplash URLs were
 * removed because they did not match the labels). We now show the closest
 * product photo from the asset registry, only when that photo is hosted by us
 * (`/public/images/products`, source "local"). No reliable match → the card
 * shows a clear placeholder with the pin name instead of a bare colour block.
 */

import { getProduct } from "@/assets";
import type { StylePin } from "./renderConstants";

/**
 * First matching rule wins; tested against the pin LABEL only (lower case),
 * word-bounded, so "Textile" is not a tile and "Floor Lamp" is not flooring.
 * Only rules whose file was looked at and really shows the thing (3 Dec 2026):
 * a wrong photo is worse than the placeholder. Many other files in
 * `/public/images/products` do not show their product, so they have no rule.
 * Look at the photo before adding one.
 */
const RULES: { re: RegExp; productId: string }[] = [
  { re: /\b(sofa|couch|living room)\b/, productId: "fur-01" },
  // Not "countertop": the photo is a white kitchen, wrong for "Concrete Countertop".
  { re: /\bkitchen\b/, productId: "fin-12" },
];

export interface PinImage {
  url: string;
  /** Name of the product in the photo (used as alt text) */
  productName: string;
}

export function pinImage(pin: Pick<StylePin, "label" | "cat" | "img">): PinImage | null {
  if (pin.img) return { url: pin.img, productName: pin.label };
  const text = pin.label.toLowerCase();
  for (const r of RULES) {
    if (!r.re.test(text)) continue;
    const p = getProduct(r.productId);
    if (p && p.image.source === "local" && p.image.url.startsWith("/")) {
      return { url: p.image.url, productName: p.name };
    }
  }
  return null;
}
