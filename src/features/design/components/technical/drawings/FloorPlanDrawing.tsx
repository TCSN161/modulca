import { MODULE_PX_PER_MM } from "../sheetScale";
import {
  WALL_THICKNESS,
  EXT,
  INT,
  type FloorMat,
  type WallMat,
  type Preset,
} from "../drawingConstants";
import type { ModuleConfig, WallSide } from "../../../store";
import { doorCentreM, resolveDoor } from "../../../door";
import { moduleOrigin } from "../../../sharedWalls";
import { DIM_HALO } from "./dimensionText";
import { PlanFurniture } from "./PlanTexts";
import { AXIS_RED, AxisChain, PlanAxes } from "./PlanAxes";
import { HATCH, isHatch } from "../../../hatch";
import TimberPlan, { doorSwings, structuralAxes, type Axis } from "./TimberPlan";
import type { TierId } from "../../../specs/tierBuildUps";
import { isTimberLined } from "../../../specs/lining";
import WallLegend from "./WallLegend";
import { SHEET_WORDS } from "./sheetParts";
import { sameName, type Lang } from "./wallTexts";

/**
 * Distances from the outer wall face, px, in bands that do not touch: opening
 * width / section marker → wall | room | wall chain → overall size → grid
 * circle. dimensionOverlap.test.tsx measures them.
 */
const TOP = { chain: 20, overall: 38, circle: 64 };
const LEFT = { axes: 34, overall: 50, circle: 80 };

interface FloorPlanProps {
  floorColor: string;
  wallColor: string;
  floorMat: FloorMat;
  wallMat: WallMat;
  preset: Preset;
  /** The module drawn, and the house it stands in (doors resolved): shared walls look as they are built. */
  module: ModuleConfig;
  house: ModuleConfig[];
  levelTier?: TierId;
  moduleTypeLabel?: string;
  moduleLabel?: string;
  lang?: Lang;
  tx?: (s: string) => string;
}

export default function FloorPlanDrawing({
  floorColor,
  wallColor,
  floorMat,
  wallMat,
  preset,
  module: mod,
  house,
  levelTier,
  moduleTypeLabel,
  moduleLabel,
  lang = "en",
  tx = (s) => s,
}: FloorPlanProps) {
  const S = MODULE_PX_PER_MM["floor-plan"];
  const fpX = (800 - EXT * S) / 2;
  const fpY = 132;
  const w = EXT * S;
  const wt = WALL_THICKNESS * 1000 * S;
  const px = 1000 * S;
  const o = moduleOrigin(mod.row - Math.min(...house.map((m) => m.row)), mod.col - Math.min(...house.map((m) => m.col)));
  // the house's axes that pass through this module
  const own = (list: Axis[], from: number) => list.map((a) => ({ label: a.label, m: Math.round((a.m - from) * 1000) / 1000 })).filter((a) => a.m > 0 && a.m < EXT / 1000);
  const all = structuralAxes(house);
  const axes = { x: own(all.x, o.x), y: own(all.y, o.z) };
  const swings = doorSwings(house).map((r) => ({ x: fpX + (r.x - o.x) * px, y: fpY + (r.y - o.z) * px, w: r.w * px, h: r.h * px }));

  return (
    <g>
      {/* ═══ SVG defs for patterns ═══ */}
      <defs>
        {/* Floor tile pattern */}
        <pattern id="fp-floor-tile" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={floorColor} opacity="0.15" />
          <line x1="0" y1="20" x2="20" y2="20" stroke="#000" strokeWidth="0.15" opacity="0.12" />
          <line x1="20" y1="0" x2="20" y2="20" stroke="#000" strokeWidth="0.15" opacity="0.12" />
        </pattern>
      </defs>

      {/* Floor fill with tile pattern */}
      <rect x={fpX + wt / 2} y={fpY + wt / 2} width={w - wt} height={w - wt} fill="url(#fp-floor-tile)" />

      <TimberPlan modules={house} only={mod} x={fpX} y={fpY} pxPerM={1000 * S} />
      <PlanFurniture
        items={preset?.furniture ?? []}
        room={[tx(moduleTypeLabel ?? "").toUpperCase(), `${((INT / 1000) * (INT / 1000)).toFixed(2)} m²`, moduleLabel && !sameName(moduleLabel, moduleTypeLabel ?? "") ? `[${moduleLabel}]` : ""].filter(Boolean)}
        x={fpX} y={fpY} pxPerM={1000 * S} size={8}
        keepClear={[...swings, { x: fpX, y: fpY + w / 2 - 3, w, h: 6 }]}
        tx={tx}
      />
      <PlanAxes axes={axes} x={fpX} y={fpY} w={w} h={w} pxPerM={px} top={TOP.circle} left={LEFT.circle} color={AXIS_RED} />
      <OpeningWidth module={mod} side="north" x={fpX} y={fpY - 11} S={S} lang={lang} />
      <OpeningWidth module={mod} side="south" x={fpX} y={fpY + w + 18} S={S} lang={lang} />

      {/* ═══ DIMENSION ANNOTATIONS — architectural style with oblique ticks ═══ */}

      {/* Top: overall size, and under it wall | room | wall (outside, clear of the furniture) */}
      <DimensionLine
        x1={fpX} y1={fpY - TOP.overall} x2={fpX + w} y2={fpY - TOP.overall}
        label="3 000" offset={-6} fontSize={9}
      />
      {([
        [fpX, fpX + wt, WALL_THICKNESS * 1000],
        [fpX + wt, fpX + w - wt, INT],
        [fpX + w - wt, fpX + w, WALL_THICKNESS * 1000],
      ] as const).map(([x1, x2, mm]) => (
        <DimensionLine key={x1} x1={x1} y1={fpY - TOP.chain} x2={x2} y2={fpY - TOP.chain} label={String(mm)} offset={-4} fontSize={8} thin />
      ))}

      {/* Exterior vertical dimension (left), outside the section marker */}
      <DimensionLine
        x1={fpX - LEFT.overall} y1={fpY} x2={fpX - LEFT.overall} y2={fpY + w}
        label="3 000" offset={-6} fontSize={9} vertical
      />

      {axes.y.length > 0 && <AxisChain vertical stops={[0, ...axes.y.map((a) => a.m), EXT / 1000]} at={fpX - LEFT.axes} from={fpY} pxPerM={px} />}

      {/* North arrow — proper architectural symbol */}
      <NorthArrow cx={fpX + w + 45} cy={fpY + 20} />

      <WallLegend x={40} y={fpY + w + 34} gapTo={isHatch(mod.moduleType, mod.wallConfigs?.south ?? "solid") ? fpX + w * 0.7 + 8 : undefined} lang={lang} levelTier={levelTier} floor={tx(floorMat?.label || "Oak")} wall={tx(wallMat?.label || "Alabaster")} wallColor={wallColor} timber={isTimberLined(mod)} />

      {/* Section cut line A-A — standard chain-dot pattern */}
      <line
        x1={fpX - 10} y1={fpY + w / 2}
        x2={fpX + w + 10} y2={fpY + w / 2}
        stroke="#000" strokeWidth="0.8" strokeDasharray="12,3,2,3"
      />
      {/* Section markers — filled triangles pointing in cutting direction */}
      <g>
        <polygon
          points={`${fpX - 16},${fpY + w / 2 - 5} ${fpX - 16},${fpY + w / 2 + 5} ${fpX - 10},${fpY + w / 2}`}
          fill="#000"
        />
        <text x={fpX - 20} y={fpY + w / 2 + 4} fontSize="10" fontWeight="bold" fill="#000" textAnchor="middle">A</text>
        <polygon
          points={`${fpX + w + 16},${fpY + w / 2 - 5} ${fpX + w + 16},${fpY + w / 2 + 5} ${fpX + w + 10},${fpY + w / 2}`}
          fill="#000"
        />
        <text x={fpX + w + 20} y={fpY + w / 2 + 4} fontSize="10" fontWeight="bold" fill="#000" textAnchor="middle">A</text>
      </g>
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════════════ */
/*  North Arrow — proper architectural symbol                         */
/* ═══════════════════════════════════════════════════════════════════ */

function NorthArrow({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      {/* Circle */}
      <circle cx={cx} cy={cy} r="14" fill="none" stroke="#000" strokeWidth="0.5" />
      {/* Arrow shaft */}
      <line x1={cx} y1={cy + 10} x2={cx} y2={cy - 10} stroke="#000" strokeWidth="0.8" />
      {/* Arrowhead — half-filled */}
      <polygon points={`${cx},${cy - 13} ${cx - 4},${cy - 5} ${cx},${cy - 7}`} fill="#000" />
      <polygon points={`${cx},${cy - 13} ${cx + 4},${cy - 5} ${cx},${cy - 7}`} fill="none" stroke="#000" strokeWidth="0.5" />
      {/* N label */}
      <text x={cx} y={cy - 17} fontSize="8" fontWeight="bold" textAnchor="middle" fill="#000">N</text>
    </g>
  );
}

/* ═══════════════════════════════════════════════════════════════════ */
/*  Dimension Line — proper architectural annotation                  */
/* ═══════════════════════════════════════════════════════════════════ */

function DimensionLine({
  x1, y1, x2, y2, label, offset, fontSize = 9, vertical = false, thin = false,
}: {
  x1: number; y1: number; x2: number; y2: number;
  label: string; offset: number; fontSize?: number;
  vertical?: boolean; thin?: boolean;
}) {
  const sw = thin ? 0.3 : 0.5;
  const tickLen = thin ? 3 : 4;

  if (vertical) {
    return (
      <g>
        {/* Main dimension line */}
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000" strokeWidth={sw} />
        {/* Oblique tick marks — 45-degree slashes (architectural standard) */}
        <line x1={x1 - tickLen} y1={y1 - tickLen} x2={x1 + tickLen} y2={y1 + tickLen} stroke="#000" strokeWidth={sw} />
        <line x1={x2 - tickLen} y1={y2 - tickLen} x2={x2 + tickLen} y2={y2 + tickLen} stroke="#000" strokeWidth={sw} />
        {/* Label */}
        <text
          x={x1 + offset} y={(y1 + y2) / 2}
          fontSize={fontSize} textAnchor="middle" fill="#000" {...DIM_HALO}
          transform={`rotate(-90, ${x1 + offset}, ${(y1 + y2) / 2})`}
        >
          {label}
        </text>
      </g>
    );
  }

  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y1} stroke="#000" strokeWidth={sw} />
      {/* Oblique tick marks */}
      <line x1={x1 - tickLen} y1={y1 - tickLen} x2={x1 + tickLen} y2={y1 + tickLen} stroke="#000" strokeWidth={sw} />
      <line x1={x2 - tickLen} y1={y1 - tickLen} x2={x2 + tickLen} y2={y1 + tickLen} stroke="#000" strokeWidth={sw} />
      {/* Label */}
      <text x={(x1 + x2) / 2} y={y1 + offset} fontSize={fontSize} textAnchor="middle" fill="#000" {...DIM_HALO}>
        {label}
      </text>
    </g>
  );
}

/** Width of a door or window in the north / south wall, mm, outside the wall. */
function OpeningWidth({ module: m, side, x, y, S, lang }: { module: ModuleConfig; side: Extract<WallSide, "north" | "south">; x: number; y: number; S: number; lang: Lang }) {
  const type = m.wallConfigs?.[side];
  const mm = type === "door" ? 900 : type === "window" ? 1200 : type === "window-high" ? 600 : 0;
  if (!mm) return null;
  const centre = type === "door" ? doorCentreM(side, resolveDoor(m, side).position) : 1.5;
  const note = isHatch(m.moduleType, type ?? "solid") ? `, ${SHEET_WORDS.flapOut[lang].replace("{mm}", String(HATCH.flapOut * 1000))}` : "";
  return <text x={x + centre * 1000 * S} y={y} fontSize="6" textAnchor="middle" fill="#555" {...DIM_HALO}>{mm}{note}</text>;
}
