/**
 * Product selection — public API for step 11 (Products).
 * ─────────────────────────────────────────────────────
 * Fixes BUG-X03 (MCA-SPEC-EXPRESS-MODE-v1 §8): the selection used to be
 * private to ProductsPage and never reached projects.data.
 *
 * Stored shape is FIXED: `{ productId, quantity, coverRooms? }[]` in
 * localStorage["modulca-selected-products:<projectId>"] and projects.data.selectedProducts.
 * Presentation / PDF (Chat 3, BUG-X01) read this exact shape.
 * Per-project keys and the old global keys: see shared/lib/projectScope.
 */

import {
  DEMO_SCOPE,
  getProjectScope,
  readScoped,
  writeScoped,
  removeScoped,
  scopedKey,
} from "@/shared/lib/projectScope";

export interface SelectedProduct {
  productId: string;
  quantity: number;
  /**
   * 8.05, per-m² products only: module types this product covers (Express: tiles
   * in the wet rooms, wood in the others). Missing = the whole usable floor.
   */
  coverRooms?: string[];
}

export const SELECTED_PRODUCTS_KEY = "modulca-selected-products";

/** Validate unknown input (storage / projects.data); invalid items are dropped. */
export function parseSelectedProducts(raw: unknown): SelectedProduct[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (s): s is SelectedProduct =>
        !!s &&
        typeof s === "object" &&
        typeof (s as SelectedProduct).productId === "string" &&
        (s as SelectedProduct).productId.length > 0 &&
        Number.isFinite((s as SelectedProduct).quantity) &&
        (s as SelectedProduct).quantity > 0,
    )
    .map((s) => {
      const rooms = Array.isArray(s.coverRooms) ? s.coverRooms.filter((r) => typeof r === "string") : [];
      return { productId: s.productId, quantity: Math.floor(s.quantity), ...(rooms.length ? { coverRooms: rooms } : {}) };
    })
    .filter((s) => s.quantity > 0);
}

export function getSelectedProducts(): SelectedProduct[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = readStored(SELECTED_PRODUCTS_KEY);
    return raw ? parseSelectedProducts(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

/**
 * BUG-ST06: a user edit that has not reached the cloud yet is "pending". A cloud
 * load for the same project must not overwrite it with the older cloud copy.
 */
export const SELECTED_PRODUCTS_PENDING_KEY = "modulca-selected-products-pending";
/** window event fired after every change: detail = { source } */
export const SELECTED_PRODUCTS_EVENT = "modulca:selected-products";

export type SelectionSource = "user" | "cloud";

interface PendingMarker {
  at: number;
  projectId?: string;
}

function parseMarker(raw: string | null): PendingMarker | null {
  try {
    const p = raw ? JSON.parse(raw) : null;
    if (!p || typeof p !== "object" || typeof p.at !== "number") return null;
    return { at: p.at, projectId: typeof p.projectId === "string" ? p.projectId : undefined };
  } catch {
    return null;
  }
}

/**
 * Scoped read, with one exception to the legacy rule: if the old global marker
 * names a project, the old global selection holds that project's unsaved edits,
 * so it goes to that project and not to the legacy owner (BUG-ST06).
 */
function readStored(base: string, scope: string = getProjectScope()): string | null {
  const value = readScoped(base, scope); // first: it also fixes the legacy owner
  try {
    if (scope === DEMO_SCOPE || localStorage.getItem(scopedKey(base, scope)) !== null) return value;
    const editedBy = parseMarker(localStorage.getItem(SELECTED_PRODUCTS_PENDING_KEY))?.projectId;
    if (!editedBy || editedBy === DEMO_SCOPE) return value;
    return editedBy === scope ? localStorage.getItem(base) : null;
  } catch {
    return null;
  }
}

function readPending(scope?: string): PendingMarker | null {
  return parseMarker(readStored(SELECTED_PRODUCTS_PENDING_KEY, scope));
}

/** True when the local selection has user edits for this project not yet saved to the cloud. */
export function hasPendingSelectedProducts(projectId?: string): boolean {
  if (typeof window === "undefined") return false;
  const p = readPending();
  if (!p) return false;
  return !p.projectId || !projectId || p.projectId === projectId;
}

/** Called after a successful cloud save that started at `savedAt`. A newer edit stays pending. */
export function clearPendingSelectedProducts(savedAt: number = Date.now(), scope?: string): void {
  if (typeof window === "undefined") return;
  const p = readPending(scope);
  if (!p || p.at > savedAt) return;
  // "null", not removal: a removed key would bring the old global marker back
  writeScoped(SELECTED_PRODUCTS_PENDING_KEY, "null", scope);
}

/** Give project `to` a copy of `from`'s selection (new project, saved copy). */
export function copySelectedProducts(from: string, to: string): void {
  if (typeof window === "undefined") return;
  const items = readStored(SELECTED_PRODUCTS_KEY, from);
  if (items === null) return;
  writeScoped(SELECTED_PRODUCTS_KEY, items, to);
  const p = readPending(from);
  if (p) writeScoped(SELECTED_PRODUCTS_PENDING_KEY, JSON.stringify({ at: p.at, projectId: to }), to);
}

export function removeSelectedProducts(scope: string): void {
  removeScoped(SELECTED_PRODUCTS_KEY, scope);
  removeScoped(SELECTED_PRODUCTS_PENDING_KEY, scope);
}

/**
 * Write the selection. Returns true when it changed. A "user" change is marked
 * pending (until the next cloud save) and announces itself so auto-save runs.
 */
export function setSelectedProducts(
  items: SelectedProduct[],
  opts: { source?: SelectionSource; projectId?: string } = {},
): boolean {
  if (typeof window === "undefined") return false;
  const source = opts.source ?? "user";
  const next = JSON.stringify(parseSelectedProducts(items));
  let prev: string | null = null;
  try {
    // Nothing stored = empty selection: opening Products must not count as a user edit
    const raw = readStored(SELECTED_PRODUCTS_KEY);
    prev = JSON.stringify(parseSelectedProducts(raw === null ? [] : JSON.parse(raw)));
  } catch {
    prev = null;
  }
  if (prev === next) return false;
  // writeScoped returns false on quota / private mode — non-fatal
  if (writeScoped(SELECTED_PRODUCTS_KEY, next) && source === "user") {
    const marker: PendingMarker = { at: Date.now(), projectId: opts.projectId };
    writeScoped(SELECTED_PRODUCTS_PENDING_KEY, JSON.stringify(marker));
  }
  try {
    window.dispatchEvent(new CustomEvent(SELECTED_PRODUCTS_EVENT, { detail: { source } }));
  } catch {
    /* non-fatal */
  }
  return true;
}

/** Subscribe to selection changes. Returns an unsubscribe function. */
export function subscribeSelectedProducts(cb: (source: SelectionSource) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const src = (e as CustomEvent<{ source?: SelectionSource }>).detail?.source;
    cb(src === "cloud" ? "cloud" : "user");
  };
  window.addEventListener(SELECTED_PRODUCTS_EVENT, handler);
  return () => window.removeEventListener(SELECTED_PRODUCTS_EVENT, handler);
}
