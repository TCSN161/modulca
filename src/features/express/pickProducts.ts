/**
 * Deterministic product pick (spec v1 §1.4: Claude never picks IDs).
 * One product per role (productRoles.ts) among those that match the style;
 * basic = cheapest, premium = most expensive, standard = median.
 * 8.05: quantities follow the rooms (a bed per bedroom, chairs for the table)
 * and the two floors split the house: tiles / vinyl in the wet rooms, wood in
 * the others, never both everywhere.
 */
import type { FinishLevelId } from "@/features/design/store";
import type { SelectedProduct } from "@/features/design/productSelection";
import { DRY_ROOMS, PRODUCT_ROLES, WET_ROOMS, quantityFor, type ProductRole } from "./productRoles";

export interface PickableProduct {
  id: string;
  price: number;
  subcategory: string;
  styles?: string[];
  roomTypes?: string[];
}

/** @param roomTypes one entry per module of the house (a type repeats for every module) */
export function pickProducts(
  catalog: PickableProduct[],
  styleId: string,
  roomTypes: string[],
  finish: FinishLevelId,
): SelectedProduct[] {
  const byRole = new Map<ProductRole, PickableProduct[]>();
  for (const p of catalog) {
    const role = PRODUCT_ROLES[p.id];
    if (!role || !p.styles?.includes(styleId) || !p.roomTypes?.some((r) => roomTypes.includes(r))) continue;
    byRole.set(role, [...(byRole.get(role) ?? []), p]);
  }
  const out: SelectedProduct[] = [];
  for (const [role, list] of byRole) {
    const quantity = quantityFor(role, roomTypes);
    if (quantity === 0) continue;
    const sorted = [...list].sort((x, y) => x.price - y.price || x.id.localeCompare(y.id));
    const idx = finish === "basic" ? 0 : finish === "premium" ? sorted.length - 1 : Math.floor((sorted.length - 1) / 2);
    const item: SelectedProduct = { productId: sorted[idx].id, quantity };
    // With one floor only in the catalog for this style, it still covers its own rooms only.
    if (role === "floor-dry") item.coverRooms = DRY_ROOMS;
    if (role === "floor-wet") item.coverRooms = WET_ROOMS;
    out.push(item);
  }
  return out.sort((a, b) => a.productId.localeCompare(b.productId));
}
