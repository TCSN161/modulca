/**
 * C. Project data from the design app (modules) + the drawing set's sheet
 * list. Pure functions: no store access, so the PDF can be built in Node.
 */
import { ANNEX_TYPES } from "@/features/design/annex/annexTypes";
import { heightSpec, type HeightVariant } from "@/features/design/annex/moduleHeight";
import type { ModuleConfig } from "@/features/design/store";
import type { FoundationVariant, PackageLevel, ProjectData, SheetInfo } from "./types";

/** Module footprint: 3 × 3 m exterior, 0.25 m walls → 2.5 × 2.5 m inside (CLAUDE.md). */
export const MODULE_EXT_M = 3;
export const MODULE_INT_M = 2.5;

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

/** Lowest module variant wins nothing: the tallest module sets the height. */
function projectHeight(modules: ModuleConfig[]): HeightVariant {
  return modules.some((m) => (m.heightVariant ?? "standard") === "standard") || modules.length === 0
    ? "standard"
    : "low";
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

/** Drawing set of a package, in borderou order (A = arhitectură). */
export function sheetsFor(level: PackageLevel): SheetInfo[] {
  if (level === "P0") return [{ number: "A-01", titleRo: "Plan parter", scale: "1:50", format: "A3" }];
  return [
    { number: "A-01", titleRo: "Plan parter", scale: "1:50", format: "A3" },
    { number: "A-02", titleRo: "Plan fundare", scale: "1:50", format: "A3" },
    { number: "A-03", titleRo: "Secțiune transversală A-A", scale: "1:50", format: "A3" },
    { number: "A-04", titleRo: "Fațade (N, S, E, V)", scale: "1:50", format: "A3" },
    { number: "A-05", titleRo: "Plan acoperiș", scale: "1:50", format: "A3" },
  ];
}
