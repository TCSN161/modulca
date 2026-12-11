/**
 * Small builder for catalog entries added after the original 36 (3.19+).
 *
 * New entries have no photo yet: they use the catalog's "no photo" image
 * (`/images/products/no-photo.svg`, as plm-11 does) and carry
 * `priceIsEstimate: true` because the price is an indicative Romanian retail
 * range, not a quote from a named supplier. No brand is set unless a real,
 * specific product is meant.
 */
import type { AssetSubcategory, ImageAsset, Model3DAsset, ProductEntry } from "../types";
import { model } from "../sources";

export const NO_PHOTO_URL = "/images/products/no-photo.svg";

type ImageCategory = ImageAsset["category"];

export interface ItemSpec {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  category: ProductEntry["category"];
  subcategory: AssetSubcategory;
  roomTypes: string[];
  styles?: string[];
  color: string;
  tags: string[];
  variants?: ProductEntry["variants"];
  /** File in public/models/real (our own GLBs, 3.17 / 3.18) */
  realModel?: { file: string; size: [number, number, number] };
}

function imageCategory(spec: ItemSpec): ImageCategory {
  if (spec.category === "finishing") return "material";
  if (spec.category === "plumbing") return "fixture";
  return "furniture";
}

export function item(spec: ItemSpec): ProductEntry {
  const cat = imageCategory(spec);
  const image: ImageAsset = {
    id: `${spec.id}-img`,
    name: spec.name,
    type: "image",
    category: cat,
    subcategory: spec.subcategory,
    source: "local",
    url: NO_PHOTO_URL,
    color: spec.color,
    format: "svg",
    tags: spec.tags,
  };
  let model3d: Model3DAsset | undefined;
  if (spec.realModel) {
    const [width, height, depth] = spec.realModel.size;
    model3d = {
      id: `${spec.id}-3d`,
      name: spec.name,
      type: "model3d",
      category: cat,
      subcategory: spec.subcategory,
      source: "local",
      modelPath: model(`real/${spec.realModel.file}`),
      format: "glb",
      tags: spec.tags,
      dimensions: { width, height, depth },
    };
  }
  return {
    id: spec.id,
    name: spec.name,
    description: spec.description,
    price: spec.price,
    priceIsEstimate: true,
    unit: spec.unit,
    category: spec.category,
    subcategory: spec.subcategory,
    ...(spec.styles ? { styles: spec.styles } : {}),
    roomTypes: spec.roomTypes,
    image,
    ...(model3d ? { model3d } : {}),
    ...(spec.variants ? { variants: spec.variants } : {}),
  };
}
