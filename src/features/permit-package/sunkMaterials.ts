/**
 * 5.28 — material lines of the sunk low module base (R11 §2, sunkBase.ts):
 * the drained gravel dish replaces the concrete pads, and the door grating
 * + sill flashing replace the entrance step. Draft quantities.
 */
import type { MaterialLine } from "./materials";
import { rowLength } from "@/features/design/sharedWalls";
import { SUNK_LEVELS, SUNK_PLAN, digVolumeM3 } from "./sunkBase";
import type { ProjectData } from "./types";

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Base ("fundare") lines; `supports` = number of support points (geometry.supports, pads grid). */
export function sunkBaseLines(project: Pick<ProjectData, "gridCols" | "gridRows">, supports: number): MaterialLine[] {
  const w = rowLength(project.gridCols), d = rowLength(project.gridRows); // 5.33e: 2.75 m pitch
  const bw = w + 2 * SUNK_PLAN.overhang, bd = d + 2 * SUNK_PLAN.overhang;
  const area = bw * bd;
  const depth = -SUNK_LEVELS.dishBottom;
  const dishPerim = 2 * (bw + bd);
  const modPerim = 2 * (w + d);
  const stone = SUNK_LEVELS.stoneTop - SUNK_LEVELS.dishBottom;
  const gravel = SUNK_LEVELS.gravelTop - SUNK_LEVELS.stoneTop;
  return [
    { group: "fundare", nameRo: "Săpătură manuală / mini-excavator", spec: `cuvă ${r1(bw)} × ${r1(bd)} m, adâncime ${depth.toFixed(2).replace(".", ",")} m, pământul se folosește în grădină`, unit: "m³", quantity: digVolumeM3(w, d), dopStandard: "— (lucrare)" },
    { group: "fundare", nameRo: "Geotextil nețesut ≥ 150 g/m²", spec: "fund și margini cuvă + înfășurare dren", unit: "m²", quantity: r1((area + dishPerim * depth) * 1.1 + dishPerim * 0.6), dopStandard: "EN 13252 / EN 13249" },
    { group: "fundare", nameRo: "Piatră spartă 0/32, compactată", spec: "2 straturi, total 20 cm", unit: "m³", quantity: r1(area * stone), dopStandard: "EN 13242" },
    { group: "fundare", nameRo: "Pietriș spălat 16/32", spec: "pat 5 cm + bandă pe contur + în jurul drenului", unit: "m³", quantity: r1(area * gravel + dishPerim * 0.3 * 0.3), dopStandard: "EN 13242" },
    { group: "fundare", nameRo: "Țeavă de dren perforată DN100", spec: `pe contur, pantă ≥ 1:50, + ${SUNK_PLAN.soakawayM} m spre puț de infiltrare / aer liber`, unit: "m", quantity: r1(dishPerim + SUNK_PLAN.soakawayM + 1), dopStandard: "EN 13476 / DIN 4262-1" },
    { group: "fundare", nameRo: "Puț de infiltrare (cutie de infiltrare sau groapă cu piatră)", spec: `la ≥ ${SUNK_PLAN.soakawayM} m de modul, dacă nu există ieșire la aer liber`, unit: "buc", quantity: 1, dopStandard: "EN 17152-1" },
    { group: "fundare", nameRo: "Reazem reglabil (plot din plastic / HDPE / larice clasa 4)", spec: "≈ 15 cm, reglabil, pe plăcuță EPDM", unit: "buc", quantity: supports, dopStandard: "— (fișă tehnică); lemn: EN 350 / EN 335 clasa 4" },
    { group: "fundare", nameRo: "Bandă hidroizolantă reazem–casetă", spec: "EPDM 1,2 mm sau bitum, 30 × 30 cm", unit: "buc", quantity: supports, dopStandard: "EN 13967" },
    { group: "fundare", nameRo: "Bordură metalică L pentru marginea cuvei", spec: "oțel zincat / corten, h ≈ 30 cm, cu țăruși", unit: "m", quantity: r1(dishPerim), dopStandard: "— (fișă tehnică)" },
    { group: "fundare", nameRo: "Fustă din tablă perforată", spec: "pe contur, între pietriș și casetă, ≥ 4.500 mm² liber pe latură, cu plasă", unit: "m", quantity: r1(modPerim), dopStandard: "EN 10346 / EN 1396" },
    { group: "fundare", nameRo: "Șorț de soclu (Sockelblech) cu lacrimar", spec: "tablă vopsită, lacrimar 2–3 cm în afara placării, peste muchia casetei", unit: "m", quantity: r1(modPerim), dopStandard: "EN 14782" },
  ];
}

/** Door lines: grating over the gravel strip + flashing under the sill (instead of the step). */
export function sunkDoorLines(doors: number): MaterialLine[] {
  return [
    { group: "tamplarie", nameRo: "Grătar de intrare detașabil", spec: `oțel zincat / aluminiu, ${Math.round(SUNK_PLAN.grating * 100)} × 120 cm, la ≈ +0,05 (TN), peste banda de pietriș`, unit: "buc", quantity: doors, dopStandard: "EN 1433 (sau fișă tehnică)" },
    { group: "tamplarie", nameRo: "Tablă sub prag cu margini ridicate", spec: "prag 2–3 cm, scurgere spre grătar", unit: "buc", quantity: doors, dopStandard: "EN 14782" },
  ];
}
