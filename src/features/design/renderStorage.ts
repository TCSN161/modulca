/**
 * Project render storage (session 5.11, migration 015).
 * ──────────────────────────────────────────────────────
 * Saved AI renders used to live as JPEG data URIs inside projects.data (and
 * localStorage). On Supabase Free (500 MB DB) that is the main growth risk, so
 * signed-in projects now keep the bytes in the private Storage bucket
 * `project-renders` and the row keeps only `{ storagePath, meta }`.
 *
 *   path = {userId}/{projectId}/{renderId}.jpg   (RLS: first folder = auth.uid())
 *
 * Display uses signed URLs (24 h) filled into `imageUrl` in memory only.
 * Demo mode / no session / bucket missing → renders stay inline data URIs
 * (the old behaviour), so nothing breaks before the SQL is applied.
 *
 * This file has NO store imports, so features/auth/projectService can use it.
 * Store wiring lives in renderSync.ts.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

export const PROJECT_RENDERS_BUCKET = "project-renders";
/** Signed URL lifetime. Refreshed when less than SIGNED_URL_REFRESH_MS is left. */
export const SIGNED_URL_TTL_S = 24 * 60 * 60;
export const SIGNED_URL_REFRESH_MS = 60 * 60 * 1000;

/** Minimal shape of a saved render this module needs (SavedRender satisfies it). */
export interface RenderImageRef {
  id: string;
  imageUrl: string;
  /** Object path in `project-renders`; set once the image is in Storage. */
  storagePath?: string;
  /** In-memory only: when the signed `imageUrl` expires (ms epoch). */
  urlExpiresAt?: number;
}

type StorageClient = Pick<SupabaseClient, "storage">;

/* ── Pure helpers ─────────────────────────────────────────────────── */

/** Keep a path segment to [A-Za-z0-9_-]; anything else becomes "_". */
export function safePathSegment(s: string): string {
  const out = String(s ?? "").trim().replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 120);
  if (!out || /^_+$/.test(out)) throw new Error(`invalid storage path segment: "${s}"`);
  return out;
}

export function projectRenderPrefix(userId: string, projectId: string): string {
  return `${safePathSegment(userId)}/${safePathSegment(projectId)}/`;
}

export function buildRenderPath(userId: string, projectId: string, renderId: string, ext = "jpg"): string {
  return `${projectRenderPrefix(userId, projectId)}${safePathSegment(renderId)}.${ext}`;
}

/** File extension for a data URI's MIME type (jpg for anything unknown). */
export function extForDataUrl(dataUrl: string): "jpg" | "png" | "webp" {
  const m = /^data:image\/(\w+)/.exec(dataUrl);
  if (m?.[1] === "png") return "png";
  if (m?.[1] === "webp") return "webp";
  return "jpg";
}

export function isStoredRender(r: RenderImageRef): boolean {
  return typeof r.storagePath === "string" && r.storagePath.length > 0;
}

/** Old-style render: image bytes inline in the row (data URI) and not in Storage yet. */
export function isLegacyInlineRender(r: RenderImageRef): boolean {
  return !isStoredRender(r) && typeof r.imageUrl === "string" && r.imageUrl.startsWith("data:");
}

/**
 * Shape written to projects.data / localStorage: a stored render drops its
 * image (data URI or expiring signed URL); legacy and demo renders are untouched.
 */
export function toPersistedRender<T extends RenderImageRef>(r: T): T {
  if (!isStoredRender(r)) return r;
  const { urlExpiresAt: _exp, ...rest } = r;
  void _exp;
  return { ...rest, imageUrl: "" } as T;
}

/** A stored render needs a (fresh) signed URL to be displayed. */
export function needsSignedUrl(r: RenderImageRef, now = Date.now()): boolean {
  if (!isStoredRender(r)) return false;
  const url = r.imageUrl ?? "";
  if (url.startsWith("data:") || url.startsWith("blob:")) return false; // local copy shown
  if (!url) return true;
  return !r.urlExpiresAt || r.urlExpiresAt - now < SIGNED_URL_REFRESH_MS;
}

/** Storage paths of `renders` that live under this project's folder. */
export function renderPathsInProject(renders: RenderImageRef[], userId: string, projectId: string): string[] {
  const prefix = projectRenderPrefix(userId, projectId);
  return renders.map((r) => r.storagePath ?? "").filter((p) => p.startsWith(prefix));
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const m = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(dataUrl);
  if (!m) throw new Error("not a data URL");
  const mime = m[1] || "application/octet-stream";
  if (!m[2]) return new Blob([decodeURIComponent(m[3])], { type: mime });
  const bin = atob(m[3]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** Errors that mean "Storage is not set up" (migration 015 not applied). */
export function isBucketMissingError(err: unknown): boolean {
  const e = err as { message?: string; statusCode?: string | number; error?: string } | null;
  const text = `${e?.message ?? ""} ${e?.error ?? ""}`.toLowerCase();
  return text.includes("bucket not found") || (String(e?.statusCode) === "404" && text.includes("bucket"));
}

/* ── Session availability flag ────────────────────────────────────── */

let storageUnavailable = false;
/** False after a "Bucket not found": stop trying for this page load. */
export function isRenderStorageAvailable(): boolean {
  return !storageUnavailable;
}
export function markRenderStorageUnavailable(): void {
  storageUnavailable = true;
}
/** Tests only. */
export function _resetRenderStorageFlag(): void {
  storageUnavailable = false;
}

/* ── Storage operations (all best effort, never throw) ────────────── */

export async function uploadRenderDataUrl(
  sb: StorageClient,
  path: string,
  dataUrl: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (storageUnavailable) return { ok: false, message: "render storage unavailable" };
  try {
    const blob = dataUrlToBlob(dataUrl);
    const { error } = await sb.storage.from(PROJECT_RENDERS_BUCKET).upload(path, blob, {
      contentType: blob.type || "image/jpeg",
      cacheControl: "31536000",
      upsert: true,
    });
    if (error) {
      if (isBucketMissingError(error)) markRenderStorageUnavailable();
      return { ok: false, message: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : String(err) };
  }
}

/** path → signed URL for the paths that could be signed. */
export async function signRenderPaths(sb: StorageClient, paths: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (paths.length === 0 || storageUnavailable) return out;
  try {
    const { data, error } = await sb.storage.from(PROJECT_RENDERS_BUCKET).createSignedUrls(paths, SIGNED_URL_TTL_S);
    if (error) {
      if (isBucketMissingError(error)) markRenderStorageUnavailable();
      return out;
    }
    for (const row of data ?? []) {
      if (row.path && row.signedUrl && !row.error) out.set(row.path, row.signedUrl);
    }
  } catch {
    /* network: leave unsigned, retried on next change */
  }
  return out;
}

export async function removeRenderObjects(sb: StorageClient, paths: string[]): Promise<boolean> {
  if (paths.length === 0) return true;
  try {
    const { error } = await sb.storage.from(PROJECT_RENDERS_BUCKET).remove(paths);
    return !error;
  } catch {
    return false;
  }
}

/** Remove every object in {userId}/{projectId}/ (project hard-delete). */
export async function removeProjectRenderFolder(sb: StorageClient, userId: string, projectId: string): Promise<boolean> {
  try {
    const prefix = projectRenderPrefix(userId, projectId);
    const folder = prefix.slice(0, -1);
    const { data, error } = await sb.storage.from(PROJECT_RENDERS_BUCKET).list(folder, { limit: 1000 });
    if (error || !data) return false;
    return removeRenderObjects(sb, data.map((o) => `${prefix}${o.name}`));
  } catch {
    return false;
  }
}
