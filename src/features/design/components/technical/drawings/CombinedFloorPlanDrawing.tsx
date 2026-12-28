import { MODULE_TYPES } from "@/shared/types";
import { FLOOR_MATERIALS } from "../../../layouts";
import { getModuleLayout } from "../../../layoutRotation";
import { withHouseDoors } from "../../../houseDoors";
import { applyOverride } from "../../../rules/adapt";
import type { ModuleConfig } from "../../../store";
import { footprint, moduleOrigin, ROOM_INTERIOR_M } from "../../../sharedWalls";
import { coverOf, isCoveredTerrace } from "../../../terraceRoof";
import { WALL_THICKNESS } from "../drawingConstants";
import { COMBINED_AREA, fitPxPerMm, moduleCount, SHEET_TEXT } from "../sheetScale";
import type { Lang } from "./wallTexts";
import { DIM_HALO } from "./dimensionText";
import { PlanFurniture } from "./PlanTexts";
import { AXIS_RED, AxisChain, PlanAxes } from "./PlanAxes";
import TimberPlan, { doorSwings, structuralAxes } from "./TimberPlan";
import { cellCentreMm, gridSpanMm } from "./pitchGrid";

/**
 * Distances from the outer wall face, px, in bands that do not touch:
 * section marker (left only) → module chain → overall size → grid circles.
 * dimensionOverlap.test.tsx measures them.
 */
const TOP = { chain: 20, overall: 36, circle: 60 };
const LEFT = { chain: 34, overall: 50, circle: 74 };

/** "LIVINGROOM" and "Living Room" are one name. */
const sameName = (a: string, b: string) => a.replace(/\s/g, "").toLowerCase() === b.replace(/\s/g, "").toLowerCase();

interface CombinedFloorPlanProps {
  modules: ModuleConfig[];
  lang?: Lang;
  tx?: (s: string) => string;
}

/**
 * Combined Floor Plan — renders ALL modules as a complete house layout.
 * Dynamically scales to fit any grid size within the 800x900 SVG viewBox.
 * Walls with their timber structure and layers (TimberPlan.tsx), dimension
 * chains, grid references, and standard symbols.
 */
export default function CombinedFloorPlanDrawing({ modules: rawModules, lang = "en", tx = (s) => s }: CombinedFloorPlanProps) {
  const modules = withHouseDoors(rawModules);
  if (modules.length === 0) {
    return (
      <text x={400} y={400} textAnchor="middle" fontSize="14" fill="#999">
        No modules configured
      </text>
    );
  }

  // Compute grid bounds
  let minRow = Infinity, maxRow = -Infinity, minCol = Infinity, maxCol = -Infinity;
  for (const m of modules) {
    if (m.row < minRow) minRow = m.row;
    if (m.row > maxRow) maxRow = m.row;
    if (m.col < minCol) minCol = m.col;
    if (m.col > maxCol) maxCol = m.col;
  }
  const gridCols = maxCol - minCol + 1;
  const gridRows = maxRow - minRow + 1;
  // 5.36: modules on the 2.75 m pitch, one shared wall (sharedWalls.ts): n × 2750 + 250
  const totalW_mm = gridSpanMm(gridCols);
  const totalH_mm = gridSpanMm(gridRows);
  const axes = structuralAxes(rawModules);

  // Scale to fit in drawing area
  // left: grid circles; right: north arrow + legend; top: title, then grid circles
  const { w: maxDrawW, h: maxDrawH } = COMBINED_AREA;
  const S = fitPxPerMm(modules, maxDrawW, maxDrawH);
  const drawW = totalW_mm * S;
  const drawH = totalH_mm * S;
  const originX = 100 + (maxDrawW - drawW) / 2;
  const originY = 135 + (maxDrawH - drawH) / 2;

  const WT = WALL_THICKNESS * 1000 * S;

  // Total area: outside footprint (one module 9, two in a row 17.25)
  const totalArea = footprint(modules).builtArea;
  const single = modules.length === 1;
  const px = 1000 * S;
  const cutY = originY + cellCentreMm(Math.floor((gridRows - 1) / 2)) * S;
  const swings = doorSwings(modules).map((r) => ({ x: originX + r.x * px, y: originY + r.y * px, w: r.w * px, h: r.h * px }));

  return (
    <g>
      {/* ═══ RENDER EACH MODULE ═══ */}
      {modules.map((mod) => {
        // 5.36: the module's 3 m box on the 2.75 m pitch (overlaps its neighbour by one wall)
        const o = moduleOrigin(mod.row - minRow, mod.col - minCol);
        const mx = originX + o.x * 1000 * S;
        const my = originY + o.z * 1000 * S;
        const modW = 3000 * S;

        const floorMat = FLOOR_MATERIALS.find((f) => f.id === mod.floorFinish);
        const floorColor = floorMat?.color || "#D4A76A";
        const moduleType = MODULE_TYPES.find((mt) => mt.id === mod.moduleType);

        const { furniture, overrides } = getModuleLayout(mod);

        return (
          <g key={`mod-${mod.row}-${mod.col}`}>
            {/* Floor, up to the wall axes: an open joint has floor, a wall covers it */}
            <rect
              x={mx + WT / 2}
              y={my + WT / 2}
              width={modW - WT}
              height={modW - WT}
              fill={floorColor}
              opacity="0.12"
            />

            {coverOf(mod) === "posts" && (
              <rect data-testid="covered-terrace" x={mx} y={my} width={modW} height={modW} fill="none" stroke="#000" strokeWidth="0.6" strokeDasharray="8,3" />
            )}

            <PlanFurniture
              items={furniture.map((raw) => applyOverride(raw, overrides[raw.id]))}
              room={[
                `${isCoveredTerrace(mod) ? "COVERED " : ""}${tx(moduleType?.label || mod.moduleType).toUpperCase()}`,
                single ? "9.00 m²" : `${(ROOM_INTERIOR_M * ROOM_INTERIOR_M).toFixed(2)} m² net`,
                // the name the user gave; not the room type once more
                sameName(mod.label, moduleType?.label || mod.moduleType) ? "" : tx(mod.label),
              ].filter(Boolean)}
              x={mx} y={my} pxPerM={1000 * S} size={Math.min(8, modW / 24)}
              keepClear={[...swings, { x: originX, y: cutY - 2, w: drawW, h: 4 }]}
              tx={tx}
            />
          </g>
        );
      })}

      <TimberPlan modules={modules} x={originX} y={originY} pxPerM={px} />
      <PlanAxes axes={axes} x={originX} y={originY} w={drawW} h={drawH} pxPerM={px} top={TOP.circle} left={LEFT.circle} color={AXIS_RED} />

      {/* ═══ DIMENSION CHAINS ═══ */}
      {/* Top — overall width with per-module breakdown */}
      {(() => {
        const dy = originY - TOP.chain;
        const chainDy = originY - TOP.overall;
        return (
          <g>
            {/* Overall dimension */}
            <line x1={originX} y1={chainDy} x2={originX + drawW} y2={chainDy} stroke="#000" strokeWidth="0.5" />
            <line x1={originX - 3} y1={chainDy - 3} x2={originX + 3} y2={chainDy + 3} stroke="#000" strokeWidth="0.5" />
            <line x1={originX + drawW - 3} y1={chainDy - 3} x2={originX + drawW + 3} y2={chainDy + 3} stroke="#000" strokeWidth="0.5" />
            <text x={originX + drawW / 2} y={chainDy - 5} fontSize="8" textAnchor="middle" fill="#000" fontWeight="bold" {...DIM_HALO}>
              {totalW_mm}
            </text>

            {/* Outer face | axes of the posts | outer face */}
            <AxisChain stops={[0, ...axes.x.map((a) => a.m), totalW_mm / 1000]} at={dy} from={originX} pxPerM={px} />

            {/* Extension lines */}
            <line x1={originX} y1={originY - 5} x2={originX} y2={chainDy - 2} stroke="#000" strokeWidth="0.2" />
            <line x1={originX + drawW} y1={originY - 5} x2={originX + drawW} y2={chainDy - 2} stroke="#000" strokeWidth="0.2" />
          </g>
        );
      })()}

      {/* Left — overall height */}
      {(() => {
        const dx = originX - LEFT.chain;
        const chainDx = originX - LEFT.overall;
        return (
          <g>
            {/* Overall dimension */}
            <line x1={chainDx} y1={originY} x2={chainDx} y2={originY + drawH} stroke="#000" strokeWidth="0.5" />
            <line x1={chainDx - 3} y1={originY - 3} x2={chainDx + 3} y2={originY + 3} stroke="#000" strokeWidth="0.5" />
            <line x1={chainDx - 3} y1={originY + drawH - 3} x2={chainDx + 3} y2={originY + drawH + 3} stroke="#000" strokeWidth="0.5" />
            <text
              x={chainDx - 5} y={originY + drawH / 2}
              fontSize="8" textAnchor="middle" fill="#000" fontWeight="bold" {...DIM_HALO}
              transform={`rotate(-90, ${chainDx - 5}, ${originY + drawH / 2})`}
            >
              {totalH_mm}
            </text>

            <AxisChain vertical stops={[0, ...axes.y.map((a) => a.m), totalH_mm / 1000]} at={dx} from={originY} pxPerM={px} />

            {/* Extension lines */}
            <line x1={originX - 5} y1={originY} x2={chainDx - 2} y2={originY} stroke="#000" strokeWidth="0.2" />
            <line x1={originX - 5} y1={originY + drawH} x2={chainDx - 2} y2={originY + drawH} stroke="#000" strokeWidth="0.2" />
          </g>
        );
      })()}

      {/* ═══ NORTH ARROW ═══ */}
      {(() => {
        const nx = originX + drawW + 35;
        const ny = originY + 25;
        return (
          <g>
            <circle cx={nx} cy={ny} r="14" fill="none" stroke="#000" strokeWidth="0.5" />
            <line x1={nx} y1={ny + 10} x2={nx} y2={ny - 10} stroke="#000" strokeWidth="0.8" />
            <polygon points={`${nx},${ny - 13} ${nx - 4},${ny - 5} ${nx},${ny - 7}`} fill="#000" />
            <polygon points={`${nx},${ny - 13} ${nx + 4},${ny - 5} ${nx},${ny - 7}`} fill="none" stroke="#000" strokeWidth="0.5" />
            <text x={nx} y={ny - 17} fontSize="8" fontWeight="bold" textAnchor="middle" fill="#000">N</text>
          </g>
        );
      })()}

      {/* ═══ LEGEND ═══ */}
      {(() => {
        const lx = originX + drawW + 18;
        const usedTypes = [...new Set(modules.map((m) => m.moduleType))];
        // below the end mark of the section line when it would lie on it
        const top = originY + 51, end = top + usedTypes.length * 14 + 54;
        const ly = (cutY + 10 > top && cutY - 10 < end ? cutY + 14 : top) + 14;
        return (
          <g>
            {/* Legend box */}
            <rect x={lx - 4} y={ly - 14} width={75} height={usedTypes.length * 14 + 54} rx="2" fill="none" stroke="#000" strokeWidth="0.3" />
            <text x={lx} y={ly - 3} fontSize="6" fontWeight="bold" fill="#333" letterSpacing="0.5">{SHEET_TEXT.legend[lang]}</text>
            <line x1={lx - 4} y1={ly + 2} x2={lx + 71} y2={ly + 2} stroke="#000" strokeWidth="0.3" />

            {usedTypes.map((typeId, i) => {
              const mt = MODULE_TYPES.find((t) => t.id === typeId);
              const count = modules.filter((m) => m.moduleType === typeId).length;
              return (
                <g key={typeId}>
                  <rect x={lx} y={ly + 8 + i * 14} width={8} height={8} rx="1" fill={mt?.color || "#888"} stroke="#000" strokeWidth="0.2" />
                  <text x={lx + 12} y={ly + 14 + i * 14} fontSize="5.5" fill="#555">
                    {tx(mt?.label || typeId)} ({count})
                  </text>
                </g>
              );
            })}

            {/* Summary stats */}
            <line x1={lx - 4} y1={ly + 8 + usedTypes.length * 14 + 4} x2={lx + 71} y2={ly + 8 + usedTypes.length * 14 + 4} stroke="#000" strokeWidth="0.2" />
            <text x={lx} y={ly + 8 + usedTypes.length * 14 + 16} fontSize="6" fill="#333" fontWeight="bold">
              {moduleCount(modules.length, lang)}
            </text>
            <text x={lx} y={ly + 8 + usedTypes.length * 14 + 26} fontSize="6" fill="#555">
              {Number.isInteger(totalArea) ? totalArea.toFixed(0) : totalArea.toFixed(2)} m&sup2; total
            </text>
          </g>
        );
      })()}

      {/* ═══ SECTION CUT LINE A-A (through the rooms of the middle row, not along a wall) ═══ */}
      {(() => {
        return (
          <g>
            <line x1={originX - 12} y1={cutY} x2={originX + drawW + 12} y2={cutY}
              stroke="#000" strokeWidth="0.6" strokeDasharray="12,3,2,3" />
            <polygon
              points={`${originX - 18},${cutY - 4} ${originX - 18},${cutY + 4} ${originX - 12},${cutY}`}
              fill="#000"
            />
            <text x={originX - 22} y={cutY + 4} fontSize="9" fontWeight="bold" fill="#000" textAnchor="middle">A</text>
            <polygon
              points={`${originX + drawW + 18},${cutY - 4} ${originX + drawW + 18},${cutY + 4} ${originX + drawW + 12},${cutY}`}
              fill="#000"
            />
            <text x={originX + drawW + 22} y={cutY + 4} fontSize="9" fontWeight="bold" fill="#000" textAnchor="middle">A</text>
          </g>
        );
      })()}
    </g>
  );
}
