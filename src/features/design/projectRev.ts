/**
 * The revision every editor save writes into a project's `data`, so a tab can tell whether
 * another tab saved the project after it loaded it. Pure (no store), shared by the save
 * service and the editor.
 */

export const REV_KEY = "_rev";

export function revOf(data: unknown): string | null {
  const r = data && typeof data === "object" ? (data as Record<string, unknown>)[REV_KEY] : null;
  return typeof r === "string" ? r : null;
}
