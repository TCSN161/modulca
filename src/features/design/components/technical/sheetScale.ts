/**
 * How large each sheet is really drawn, and the texts around the drawing (28 Dec 2026).
 *
 * The sheet is an 800 × 900 px picture on A3 paper (297 mm wide), so 1 paper mm = 800 / 297 px.
 * Only the wall detail is drawn at a round scale (1:5). The other drawings fill the sheet, so they
 * carry a graphic scale bar measured from the drawing instead of a "1:50" that would not be true.
 */
import type { ModuleConfig } from "../../store";
import type { LocalText } from "../../rules/types";
import { MODULE_EXTERIOR_M } from "../../specs/moduleSpec";
import { gridSpanMm } from "./drawings/pitchGrid";

/** px of the sheet per mm of A3 paper. */
export const SHEET_PX_PER_MM = 800 / 297;

const perModule = (px: number) => px / (MODULE_EXTERIOR_M * 1000);

/** px per real mm of the drawings of one module. */
export const MODULE_PX_PER_MM = {
  "floor-plan": perModule(550),
  "section-aa": perModule(500),
  "front-elevation": perModule(550),
  "mep-plan": perModule(420),
} as const;

const WALL_DETAIL_SCALE = 5;

function gridSize(modules: Pick<ModuleConfig, "row" | "col">[]) {
  const span = (v: number[]) => (v.length ? Math.max(...v) - Math.min(...v) + 1 : 1);
  return { cols: span(modules.map((m) => m.col)), rows: span(modules.map((m) => m.row)) };
}

/** px per real mm of a plan of the whole house that fills a w × h px area. */
export function fitPxPerMm(modules: Pick<ModuleConfig, "row" | "col">[], w: number, h: number): number {
  const { cols, rows } = gridSize(modules);
  return Math.min(w / gridSpanMm(cols), h / gridSpanMm(rows));
}

export const COMBINED_AREA = { w: 590, h: 600 };
export const FOUNDATION_AREA = { w: 420, h: 340 };

/** px per real mm of a sheet's main drawing. */
export function drawingPxPerMm(drawingType: string, modules: Pick<ModuleConfig, "row" | "col">[] = []): number {
  if (drawingType === "combined-plan") return fitPxPerMm(modules, COMBINED_AREA.w, COMBINED_AREA.h);
  if (drawingType === "foundation-detail") return fitPxPerMm(modules, FOUNDATION_AREA.w, FOUNDATION_AREA.h);
  if (drawingType === "wall-detail") return SHEET_PX_PER_MM / WALL_DETAIL_SCALE;
  return MODULE_PX_PER_MM[drawingType as keyof typeof MODULE_PX_PER_MM] ?? MODULE_PX_PER_MM["floor-plan"];
}

/** Longest round step whose four segments stay within 260 px. */
export function scaleBarStepMm(pxPerMm: number): number {
  return [5000, 2000, 1000, 500, 200, 100].find((mm) => 4 * mm * pxPerMm <= 260) ?? 50;
}

export const SHEET_TEXT = {
  scale: { ro: "Scara", en: "Scale", nl: "Schaal" },
  graphic: { ro: "Scară grafică", en: "Graphic scale", nl: "Grafische schaal" },
  sheet: { ro: "Format", en: "Sheet", nl: "Formaat" },
  date: { ro: "Data", en: "Date", nl: "Datum" },
  drawing: { ro: "Nr.", en: "No.", nl: "Nr." },
  allModules: { ro: "Toate modulele", en: "All modules", nl: "Alle modules" },
  legend: { ro: "LEGENDĂ", en: "LEGEND", nl: "LEGENDA" },
} satisfies Record<string, LocalText>;

/** "Scara 1:5" for the wall detail, "Scară grafică" for the drawings that fill the sheet. */
export function scaleText(drawingType: string, lang: keyof LocalText): string {
  return drawingType === "wall-detail" ? `${SHEET_TEXT.scale[lang]} 1:${WALL_DETAIL_SCALE}` : SHEET_TEXT.graphic[lang];
}

/** "4 module" · "4 modules". */
export function moduleCount(n: number, lang: keyof LocalText): string {
  if (lang === "ro") return `${n} ${n === 1 ? "modul" : n % 100 === 0 || n % 100 >= 20 ? "de module" : "module"}`;
  return `${n} module${n === 1 ? "" : "s"}`;
}
