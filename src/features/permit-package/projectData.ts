/**
 * C. Project data from the design app (modules) + the drawing set's sheet
 * list. Pure functions: no store access, so the PDF can be built in Node.
 */
import { ANNEX_TYPES } from "@/features/design/annex/annexTypes";
import { heightSpec, tallestVariant, type HeightVariant } from "@/features/design/annex/moduleHeight";
import type { ModuleConfig } from "@/features/design/store";
import { livedInOnLow } from "./lowHeight";
import { MODULE_EXTERIOR_M, MODULE_INTERIOR_M } from "@/features/design/specs/moduleSpec";
import type { FoundationVariant, PackageLevel, ProjectData, SheetInfo } from "./types";

/** Module footprint: 3 × 3 m exterior, 0.25 m walls → 2.5 × 2.5 m inside (CLAUDE.md). */
export const MODULE_EXT_M = MODULE_EXTERIOR_M; // 5.18: one source (specs/moduleSpec.ts)
export const MODULE_INT_M = MODULE_INTERIOR_M;

export interface ProjectDataOptions {
  projectNo: string;
  projectTitle: string;
  foundation?: FoundationVariant;
  claddingRo?: string;
  colorRo?: string;
  electrical?: boolean;
  /** ISO date; default today. */
  date?: string;
}

/** The tallest module sets the building height (5.23: low / medium / tall). */
function projectHeight(modules: ModuleConfig[]): HeightVariant {
  return tallestVariant(modules.map((m) => m.heightVariant));
}

export function buildProjectData(modules: ModuleConfig[], o: ProjectDataOptions): ProjectData {
  const rows = modules.map((m) => m.row);
  const cols = modules.map((m) => m.col);
  const gridRows = modules.length ? Math.max(...rows) - Math.min(...rows) + 1 : 0;
  const gridCols = modules.length ? Math.max(...cols) - Math.min(...cols) + 1 : 0;
  const heightVariant = projectHeight(modules);
  const h = heightSpec(heightVariant);
  const annex = ANNEX_TYPES.find((a) => a.roomType && modules.some((m) => m.moduleType === a.roomType));
  return {
    projectNo: o.projectNo,
    projectTitle: o.projectTitle,
    annexKind: annex?.kind,
    useRo: (annex?.label.ro ?? "anexă gospodărească").toLowerCase(),
    moduleCount: modules.length,
    gridCols,
    gridRows,
    heightVariant,
    foundation: o.foundation ?? "pads",
    builtAreaM2: modules.length * MODULE_EXT_M * MODULE_EXT_M,
    usableAreaM2: modules.length * MODULE_INT_M * MODULE_INT_M,
    totalHeightM: h.totalM,
    clearHeightM: h.clearM,
    lowClearanceUsesRo: livedInOnLow(modules),
    structure: "timber",
    roof: "flat",
    claddingRo: o.claddingRo ?? "lambriu exterior din lemn tratat",
    colorRo: o.colorRo ?? "lemn natur, tâmplărie gri antracit",
    electrical: o.electrical ?? true,
    date: o.date ?? new Date().toISOString().slice(0, 10),
  };
}

/** "2026-12-08" → "08.12.2026" (Romanian documents). */
export const roDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return d && m && y ? `${d}.${m}.${y}` : iso;
};

/**
 * Drawing set of a package, in borderou order (A = arhitectură). `denom` from drawings/geometry setScale().
 * 5.28: the sunk low module adds A-07, the 1:10 base detail (gravel dish, drain, flashing, grating).
 */
export function sheetsFor(level: PackageLevel, denom = 50, o: { sunk?: boolean } = {}): SheetInfo[] {
  const sc = `1:${denom}`;
  const plan: SheetInfo = { number: "A-01", titleRo: "Plan parter", scale: sc, format: "A3" };
  if (level === "P0") return [plan];
  return [
    plan,
    { number: "A-02", titleRo: "Plan fundare", scale: sc, format: "A3" },
    { number: "A-03", titleRo: "Secțiune transversală A-A", scale: sc, format: "A3" },
    { number: "A-04", titleRo: "Fațade Sud și Nord", scale: sc, format: "A3" },
    { number: "A-05", titleRo: "Fațade Est și Vest", scale: sc, format: "A3" },
    { number: "A-06", titleRo: "Plan acoperiș", scale: sc, format: "A3" },
    ...(o.sunk ? [{ number: "A-07", titleRo: "Detaliu bază modul îngropat", scale: "1:10", format: "A3" } as SheetInfo] : []),
  ];
}
