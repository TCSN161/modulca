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
import TimberPlan, { doorSwings } from "./TimberPlan";
import WallLegend from "./WallLegend";
import type { Lang } from "./wallTexts";

/**
 * Distances from the outer wall face, px, in bands that do not touch: opening
 * width / section marker → wall | room | wall chain → overall size → grid
 * circle. dimensionOverlap.test.tsx measures them.
 */
const TOP = { chain: 20, overall: 38, circle: 64 };
const LEFT = { overall: 34, circle: 62 };

interface FloorPlanProps {
  floorColor: string;
  wallColor: string;
  floorMat: FloorMat;
  wallMat: WallMat;
  preset: Preset;
  /** The module drawn, and the house it stands in (doors resolved): shared walls look as they are built. */
  module: ModuleConfig;
  house: ModuleConfig[];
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
  moduleTypeLabel,
  moduleLabel,
  lang = "en",
  tx = (s) => s,
}: FloorPlanProps) {
  const S = 550 / 3000;
  const fpX = (800 - EXT * S) / 2;
  const fpY = 120;
  const w = EXT * S;
  const wt = WALL_THICKNESS * 1000 * S;
  const px = 1000 * S;
  const o = moduleOrigin(mod.row - Math.min(...house.map((m) => m.row)), mod.col - Math.min(...house.map((m) => m.col)));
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

      {/* Grid reference markers — architectural style with circles */}
      <GridRef x={fpX - LEFT.circle} y={fpY + w / 2} label="A" />
      <GridRef x={fpX + w + 42} y={fpY + w / 2} label="B" />
      <GridRef x={fpX + w / 2} y={fpY - TOP.circle} label="1" />
      <GridRef x={fpX + w / 2} y={fpY + w + 38} label="2" />

      {/* Grid lines — thin dashed lines connecting grid refs to the building */}
      <line x1={fpX - LEFT.circle + 10} y1={fpY + w / 2} x2={fpX} y2={fpY + w / 2} stroke="#000" strokeWidth="0.3" strokeDasharray="1,2" />
      <line x1={fpX + w} y1={fpY + w / 2} x2={fpX + w + 32} y2={fpY + w / 2} stroke="#000" strokeWidth="0.3" strokeDasharray="1,2" />
      <line x1={fpX + w / 2} y1={fpY - TOP.circle + 10} x2={fpX + w / 2} y2={fpY} stroke="#000" strokeWidth="0.3" strokeDasharray="1,2" />
      <line x1={fpX + w / 2} y1={fpY + w} x2={fpX + w / 2} y2={fpY + w + 28} stroke="#000" strokeWidth="0.3" strokeDasharray="1,2" />

      {/* Floor fill with tile pattern */}
      <rect x={fpX + wt / 2} y={fpY + wt / 2} width={w - wt} height={w - wt} fill="url(#fp-floor-tile)" />

      <TimberPlan modules={house} only={mod} x={fpX} y={fpY} pxPerM={1000 * S} />
      <PlanFurniture
        items={preset?.furniture ?? []}
        room={[tx(moduleTypeLabel ?? "").toUpperCase(), `${((INT / 1000) * (INT / 1000)).toFixed(2)} m²`, moduleLabel ? `[${moduleLabel}]` : ""].filter(Boolean)}
        x={fpX} y={fpY} pxPerM={1000 * S} size={8}
        keepClear={[...swings, { x: fpX, y: fpY + w / 2 - 3, w, h: 6 }]}
        patternId="hatch" tx={tx}
      />
      <OpeningWidth module={mod} side="north" x={fpX} y={fpY - 11} S={S} />
      <OpeningWidth module={mod} side="south" x={fpX} y={fpY + w + 18} S={S} />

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

      {/* North arrow — proper architectural symbol */}
      <NorthArrow cx={fpX + w + 45} cy={fpY + 20} />

      <WallLegend x={40} y={fpY + w + 52} lang={lang} floor={tx(floorMat?.label || "Oak")} wall={tx(wallMat?.label || "Alabaster")} wallColor={wallColor} />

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
/*  Grid Reference Marker — circle with label                        */
/* ═══════════════════════════════════════════════════════════════════ */

function GridRef({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="10" fill="none" stroke="#000" strokeWidth="0.7" />
      <text x={x} y={y + 4} fontSize="11" fontWeight="bold" fill="#000" textAnchor="middle">
        {label}
      </text>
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
function OpeningWidth({ module: m, side, x, y, S }: { module: ModuleConfig; side: Extract<WallSide, "north" | "south">; x: number; y: number; S: number }) {
  const type = m.wallConfigs?.[side];
  const mm = type === "door" ? 900 : type === "window" ? 1200 : type === "window-high" ? 600 : 0;
  if (!mm) return null;
  const centre = type === "door" ? doorCentreM(side, resolveDoor(m, side).position) : 1.5;
  return <text x={x + centre * 1000 * S} y={y} fontSize="6" textAnchor="middle" fill="#555" {...DIM_HALO}>{mm}</text>;
}
