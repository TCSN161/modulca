/**
 * Read-only summary of a (locked) project — 5.14. Pure, so the view, the JSON export and the tests share it.
 * Area = the built footprint on the 2.75 m pitch (5.34, sharedWalls builtAreaM2), the same rule as the
 * design store's `totalArea`; modules saved without a position count 9 m² each (3 × 3 m exterior).
 */

import { builtAreaM2 } from "@/features/design/sharedWalls";

export const MODULE_FOOTPRINT_M2 = 9;

export interface SummaryRender {
  id: string;
  label: string;
  createdAt: string | null;
  /** data: URI or http(s) URL already usable, else "" (needs signing). */
  imageUrl: string;
  storagePath: string | null;
}

export interface LockedProjectSummary {
  id: string;
  name: string;
  modules: number;
  areaM2: number;
  /** moduleType → count, in first-seen order. */
  moduleTypes: { type: string; count: number }[];
  finishLevel: string | null;
  styleDirection: string | null;
  renders: SummaryRender[];
  createdAt: string | null;
  updatedAt: string | null;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

export function buildLockedSummary(p: {
  id: string;
  name: string;
  data: Record<string, unknown> | null | undefined;
  created_at?: string | null;
  updated_at?: string | null;
}): LockedProjectSummary {
  const data = p.data ?? {};
  const modules = Array.isArray(data.modules) ? (data.modules as Record<string, unknown>[]) : [];
  const types = new Map<string, number>();
  for (const m of modules) {
    const t = str(m?.moduleType) ?? "other";
    types.set(t, (types.get(t) ?? 0) + 1);
  }
  const raw = Array.isArray(data.savedRenders) ? (data.savedRenders as Record<string, unknown>[]) : [];
  const renders: SummaryRender[] = raw
    .filter((r) => r && typeof r === "object" && typeof r.id === "string")
    .map((r) => {
      const url = str(r.imageUrl) ?? "";
      return {
        id: r.id as string,
        label: str(r.label) ?? "",
        createdAt: str(r.createdAt),
        imageUrl: /^(data:image\/|https?:\/\/)/.test(url) ? url : "",
        storagePath: str(r.storagePath),
      };
    });
  return {
    id: p.id,
    name: p.name,
    modules: modules.length,
    areaM2: modules.every((m) => Number.isFinite(m.row) && Number.isFinite(m.col))
      ? builtAreaM2(modules as { row: number; col: number }[])
      : modules.length * MODULE_FOOTPRINT_M2,
    moduleTypes: [...types].map(([type, count]) => ({ type, count })),
    finishLevel: str(data.finishLevel),
    styleDirection: str(data.styleDirection),
    renders,
    createdAt: p.created_at ?? null,
    updatedAt: p.updated_at ?? null,
  };
}

/**
 * JSON export: the summary plus the full project data the user created (Directive 2019/770 art. 16(4)).
 * Render images are referenced by label / date; inline data URIs are kept so nothing is lost.
 */
export function buildProjectExport(summary: LockedProjectSummary, data: Record<string, unknown> | null | undefined, now: Date = new Date()) {
  const { renders, ...rest } = summary;
  return {
    format: "modulca-project-export",
    version: 1,
    exportedAt: now.toISOString(),
    summary: { ...rest, renders: renders.map(({ id, label, createdAt, storagePath }) => ({ id, label, createdAt, storagePath })) },
    data: data ?? {},
  };
}

/** Safe file name stem from a project name. */
export function exportFileStem(name: string): string {
  const s = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 60);
  return s || "project";
}
