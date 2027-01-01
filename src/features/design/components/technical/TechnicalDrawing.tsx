"use client";

import { MODULE_TYPES } from "@/shared/types";
import { FLOOR_MATERIALS, WALL_MATERIALS } from "../../layouts";
import { getModuleLayout } from "../../layoutRotation";
import type { ModuleConfig } from "../../store";
import { isTimberLined } from "../../specs/lining";
import type { TierId } from "../../specs/tierBuildUps";
import { DRAWING_LABELS } from "./drawingConstants";
import { drawingPxPerMm, scaleBarStepMm, scaleText, SHEET_TEXT } from "./sheetScale";
import CombinedFloorPlanDrawing from "./drawings/CombinedFloorPlanDrawing";
import FloorPlanDrawing from "./drawings/FloorPlanDrawing";
import { coverOf } from "../../terraceRoof";
import { moduleWithHouseDoors, withHouseDoors } from "../../houseDoors";
import { applyOverride, moduleDoors } from "../../rules/adapt";
import { isGlazedHatch, isHatch } from "../../hatch";
import SectionAADrawing from "./drawings/SectionDrawing";
import FrontElevationDrawing from "./drawings/ElevationDrawing";
import WallDetailDrawing from "./drawings/WallDetailDrawing";
import { sameName, SHEET_TITLE, type Lang } from "./drawings/wallTexts";
import MEPPlanDrawing from "./drawings/MepDrawing";
import FoundationDetailDrawing from "./drawings/FoundationDrawing";

interface Props {
  module: ModuleConfig;
  allModules?: ModuleConfig[];
  drawingType: string;
  projectName?: string;
  /** 5.23: R10 tier for the Wall Detail drawing (default T3 = MVP 25 cm wall). */
  wallTier?: TierId;
  /** Wall of the project's price level: named under the module plan when it is not the 25 cm wall drawn there. */
  levelTier?: TierId;
  /** Language of the wall texts, and the catalogue names (rooms, furniture, finishes) in it. */
  lang?: Lang;
  tx?: (s: string) => string;
}

export default function TechnicalDrawing({
  module,
  allModules,
  drawingType,
  projectName = "ModulCA Project",
  wallTier,
  levelTier,
  lang = "en",
  tx,
}: Props) {
  const { preset: base, furniture, overrides } = getModuleLayout(module);
  // furniture where the user left it
  const preset = base && { ...base, furniture: furniture.map((f) => applyOverride(f, overrides[f.id])) };
  const house = withHouseDoors(allModules ?? [module]);
  const placed = moduleWithHouseDoors(allModules ?? [module], module);
  const doors = moduleDoors(placed);
  const moduleType = MODULE_TYPES.find((mt) => mt.id === module.moduleType);
  const floorMat = FLOOR_MATERIALS.find((f) => f.id === module.floorFinish);
  const wallMat = WALL_MATERIALS.find((w) => w.id === module.wallColor);
  const floorColor = floorMat?.color || "#D4A76A";
  const wallColor = wallMat?.color || "#F0EDE5";

  const typeLabel = moduleType?.label || module.moduleType;
  const roomName = tx ? tx(typeLabel) : typeLabel;
  const at = (row: number, col: number) => (allModules ?? []).some((m) => m.row === row && m.col === col);
  const neighbours = { west: at(module.row, module.col - 1), east: at(module.row, module.col + 1), south: at(module.row + 1, module.col) };

  const today = new Date().toISOString().split("T")[0];
  const drawingLabel = SHEET_TITLE[drawingType]?.[lang] || DRAWING_LABELS[drawingType] || "FLOOR PLAN";
  const scaleLabel = scaleText(drawingType, lang);
  const sheetNo = `${SHEET_TEXT.drawing[lang]}: MCA-${drawingType === "combined-plan" ? "00" : `${module.label}-01`}`;

  return (
    <svg
      viewBox="0 0 800 900"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      style={{ fontFamily: "'Courier New', monospace" }}
    >
      {/* White background */}
      <rect width="800" height="900" fill="white" />

      {/* Drawing border */}
      <rect
        x="10"
        y="10"
        width="780"
        height="880"
        fill="none"
        stroke="#000"
        strokeWidth="1.5"
      />
      <rect
        x="15"
        y="15"
        width="770"
        height="870"
        fill="none"
        stroke="#000"
        strokeWidth="0.5"
      />

      {/* Drawing title & scale */}
      <text x={40} y={45} fontSize="14" fontWeight="bold" fill="#000">
        {drawingLabel}
      </text>
      <text x={40} y={60} fontSize="9" fill="#666">
        {scaleLabel}
      </text>

      {/* ─── Render one drawing based on drawingType ─── */}
      {drawingType === "combined-plan" && allModules && (
        <CombinedFloorPlanDrawing modules={allModules} lang={lang} tx={tx} />
      )}
      {drawingType === "floor-plan" && (
        <FloorPlanDrawing
          floorColor={floorColor}
          wallColor={wallColor}
          floorMat={floorMat}
          wallMat={wallMat}
          preset={preset}
          module={placed}
          house={house}
          levelTier={levelTier}
          lang={lang}
          tx={tx}
          moduleTypeLabel={moduleType?.label}
          moduleLabel={module.label}
        />
      )}
      {drawingType === "section-aa" && (
        <SectionAADrawing
          floorColor={floorColor}
          floorLabel={floorMat && (tx ? tx(floorMat.label) : floorMat.label)}
          wallConfigs={module.wallConfigs}
          cover={coverOf(module)}
          height={module.heightVariant}
          neighbours={neighbours}
          timber={isTimberLined(module)}
          hatch={isHatch(module.moduleType, "window")}
          glazed={isGlazedHatch(module)}
          lang={lang}
        />
      )}
      {drawingType === "front-elevation" && (
        <FrontElevationDrawing wallConfigs={module.wallConfigs} door={doors.south} cover={coverOf(module)} height={module.heightVariant} neighbours={neighbours} hatch={isHatch(module.moduleType, module.wallConfigs?.south ?? "solid")} glazed={isGlazedHatch(module)} lang={lang} />
      )}
      {drawingType === "wall-detail" && (
        <WallDetailDrawing tier={wallTier} lang={lang} timber={isTimberLined(module)} />
      )}
      {drawingType === "mep-plan" && <MEPPlanDrawing moduleType={module.moduleType} layout={module} roomName={roomName} lang={lang} />}
      {drawingType === "foundation-detail" && <FoundationDetailDrawing modules={allModules ?? [module]} lang={lang} tx={tx} />}

      {/* ═══════════ GRAPHICAL SCALE BAR ═══════════ */}
      <ScaleBar pxPerMm={drawingPxPerMm(drawingType, allModules ?? [module])} />

      {/* ═══════════ TITLE BLOCK (bottom) ═══════════ */}
      <g>
        <rect
          x="570"
          y="800"
          width="215"
          height="80"
          fill="none"
          stroke="#000"
          strokeWidth="1.5"
        />
        {/* Dividers */}
        <line
          x1="570"
          y1="820"
          x2="785"
          y2="820"
          stroke="#000"
          strokeWidth="0.5"
        />
        <line
          x1="570"
          y1="840"
          x2="785"
          y2="840"
          stroke="#000"
          strokeWidth="0.5"
        />
        <line
          x1="570"
          y1="860"
          x2="785"
          y2="860"
          stroke="#000"
          strokeWidth="0.5"
        />
        <line
          x1="680"
          y1="840"
          x2="680"
          y2="880"
          stroke="#000"
          strokeWidth="0.5"
        />

        {/* Project name */}
        <text x="578" y="814" fontSize="9" fontWeight="bold" fill="#1B3A4B">
          {projectName}
        </text>

        {/* Module label */}
        <text x="578" y="834" fontSize="8" fill="#000">
          {drawingType === "combined-plan"
            ? `${SHEET_TEXT.allModules[lang]} (${allModules?.length || 0})`
            : [...new Set([...(sameName(module.label, typeLabel) ? [] : [tx ? tx(module.label) : module.label]), roomName])].join(" — ")}
        </text>

        {/* Drawing type & scale */}
        <text x="578" y="854" fontSize="7" fill="#555">
          {scaleLabel}
        </text>
        <text x="688" y="854" fontSize="7" fill="#555">
          {SHEET_TEXT.sheet[lang]}: A3
        </text>

        {/* Date & drawing number */}
        <text x="578" y="874" fontSize="7" fill="#555">
          {SHEET_TEXT.date[lang]}: {today}
        </text>
        <text x="688" y="874" fontSize={Math.min(7, 93 / (sheetNo.length * 0.6))} fill="#555">
          {sheetNo}
        </text>
      </g>
    </svg>
  );
}

/* ─── Graphical scale bar, measured from the drawing (sheetScale.ts) ─── */
function ScaleBar({ pxPerMm }: { pxPerMm: number }) {
  const config = { segMm: scaleBarStepMm(pxPerMm), segments: 4 };
  const segPx = config.segMm * pxPerMm;
  const barX = 30;
  const barY = 855;
  const barH = 5;

  return (
    <g>
      {Array.from({ length: config.segments }, (_, i) => (
        <g key={`seg-${i}`}>
          <rect
            x={barX + i * segPx}
            y={barY}
            width={segPx}
            height={barH}
            fill={i % 2 === 0 ? "#000" : "#fff"}
            stroke="#000"
            strokeWidth="0.5"
          />
          {/* Tick label */}
          <text
            x={barX + i * segPx}
            y={barY + barH + 9}
            fontSize="6"
            textAnchor="middle"
            fill="#000"
          >
            {i * config.segMm}
          </text>
        </g>
      ))}
      {/* Final tick label */}
      <text
        x={barX + config.segments * segPx}
        y={barY + barH + 9}
        fontSize="6"
        textAnchor="middle"
        fill="#000"
      >
        {config.segments * config.segMm}
      </text>
      {/* Unit label */}
      <text
        x={barX + config.segments * segPx + 12}
        y={barY + barH + 9}
        fontSize="6"
        fill="#555"
      >
        mm
      </text>
      {/* Top border to close bar */}
      <line
        x1={barX}
        y1={barY}
        x2={barX + config.segments * segPx}
        y2={barY}
        stroke="#000"
        strokeWidth="0.5"
      />
    </g>
  );
}
