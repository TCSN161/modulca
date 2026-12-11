"use client";

import { useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useModuleText } from "@/i18n/useModuleText";
import { useDesignStore, type WallType, type WallSide } from "../store";
import { MODULE_TYPES } from "@/shared/types";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { cellKey } from "../houseWalls";
import { deriveWalls, drawnWallType } from "../sharedWalls";

const CELL_PX = 140; // pixels per 3m module
const PADDING = 40;
const WALL_HIT_ZONE = 10; // clickable edge thickness in pixels

const WALL_TYPE_CYCLE: WallType[] = ["solid", "window", "window-high", "door", "none"];
/** A2: same room (open) → door → full wall */
const SHARED_WALL_CYCLE: WallType[] = ["shared", "door", "solid"];

function nextWallType(current: WallType): WallType {
  if (current === "shared" || SHARED_WALL_CYCLE.includes(current)) {
    // For interior (shared) walls: cycle shared → door → none → shared
    const idx = SHARED_WALL_CYCLE.indexOf(current);
    if (idx >= 0) return SHARED_WALL_CYCLE[(idx + 1) % SHARED_WALL_CYCLE.length];
  }
  const idx = WALL_TYPE_CYCLE.indexOf(current);
  return WALL_TYPE_CYCLE[(idx + 1) % WALL_TYPE_CYCLE.length];
}

const WALL_COLORS: Record<WallType, string> = {
  solid: "#1B3A4B",
  window: "#38bdf8",
  "window-high": "#7dd3fc",
  door: "#f59e0b",
  none: "#d1d5db",
  shared: "#94a3b8",
};

/** Wall types that get a letter on the selected module (messages `design.wallLetter_<type>`) */
const HAS_LETTER: Record<WallType, boolean> = {
  solid: true,
  window: true,
  "window-high": true,
  door: true,
  none: false,
  shared: false,
};

interface FloorPlanProps {
  layers?: Record<string, boolean>;
}

export default function FloorPlan({ layers }: FloorPlanProps) {
  const projectId = useProjectId();
  const showWalls = layers?.walls ?? true;
  const showAnnotations = layers?.annotations ?? true;
  const showPlumbing = layers?.plumbing ?? true;
  const showGrids = layers?.grids ?? true;
  const { modules, selectedModule, setSelectedModule, updateWallConfig, setInteriorWall, moduleFixtures } = useDesignStore();
  const router = useRouter();
  const t = useTranslations("design");
  const { typeShort, roomLabel } = useModuleText();

  // 5.36: one wall per joint (sharedWalls.ts): a shared wall is drawn once, by its owner,
  // with the resolved type (door > window > high window > solid > open), as built.
  const walls = useMemo(() => deriveWalls(modules), [modules]);

  const handleWallClick = useCallback(
    (row: number, col: number, side: WallSide, currentType: WallType, isInterior: boolean, e: React.MouseEvent) => {
      e.stopPropagation();
      let next: WallType;
      if (isInterior) {
        // Interior walls cycle: shared → door → none → shared
        const idx = SHARED_WALL_CYCLE.indexOf(currentType);
        next = SHARED_WALL_CYCLE[((idx >= 0 ? idx : 0) + 1) % SHARED_WALL_CYCLE.length];
      } else {
        next = nextWallType(currentType);
      }
      // A2: an interior wall is set on both modules
      (isInterior ? setInteriorWall : updateWallConfig)(row, col, side, next);
    },
    [updateWallConfig, setInteriorWall]
  );

  // Compute grid bounds
  const { minRow, minCol, rows, cols } = useMemo(() => {
    if (modules.length === 0) return { minRow: 0, minCol: 0, rows: 0, cols: 0 };
    const rs = modules.map((m) => m.row);
    const cs = modules.map((m) => m.col);
    const minR = Math.min(...rs);
    const maxR = Math.max(...rs);
    const minC = Math.min(...cs);
    const maxC = Math.max(...cs);
    return { minRow: minR, minCol: minC, rows: maxR - minR + 1, cols: maxC - minC + 1 };
  }, [modules]);

  const width = cols * CELL_PX + PADDING * 2;
  const height = rows * CELL_PX + PADDING * 2;

  if (modules.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-gray-400">
        {t("noModules")}
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center overflow-auto bg-gray-100 p-8">
      <div className="relative" style={{ width, height }}>
        {/* North arrow */}
        <div className="absolute -top-2 left-4 flex flex-col items-center text-gray-400">
          <span className="text-lg">↑</span>
          <span className="text-[10px] font-bold tracking-wider">{t("north")}</span>
        </div>

        {/* Grid */}
        <svg width={width} height={height} className="rounded-xl bg-white shadow-sm border border-gray-200">
          {/* Grid lines (light) — toggled by grids layer */}
          {showGrids && (
            <>
              {Array.from({ length: rows + 1 }).map((_, i) => (
                <line
                  key={`h${i}`}
                  x1={PADDING}
                  y1={PADDING + i * CELL_PX}
                  x2={PADDING + cols * CELL_PX}
                  y2={PADDING + i * CELL_PX}
                  stroke="#e5e7eb"
                  strokeWidth={0.5}
                />
              ))}
              {Array.from({ length: cols + 1 }).map((_, i) => (
                <line
                  key={`v${i}`}
                  x1={PADDING + i * CELL_PX}
                  y1={PADDING}
                  x2={PADDING + i * CELL_PX}
                  y2={PADDING + rows * CELL_PX}
                  stroke="#e5e7eb"
                  strokeWidth={0.5}
                />
              ))}
            </>
          )}

          {/* Module cells */}
          {modules.map((mod) => {
            const x = PADDING + (mod.col - minCol) * CELL_PX;
            const y = PADDING + (mod.row - minRow) * CELL_PX;
            const mt = MODULE_TYPES.find((m) => m.id === mod.moduleType);
            const color = mt?.color || "#ccc";
            const isSelected =
              selectedModule?.row === mod.row && selectedModule?.col === mod.col;
            const abbrev = typeShort(mod.moduleType);

            const w = walls.get(cellKey(mod.row, mod.col))!;
            // the wall as built on each side (shared: resolved type; open joint: "shared")
            const wc = { north: w.north.type, south: w.south.type, west: w.west.type, east: w.east.type } as Record<WallSide, WallType>;
            // what this module draws ("none" = the neighbour draws the one shared wall)
            const drawn = (s: WallSide) => drawnWallType(w[s], s);
            // a shared wall / open joint is edited on both modules (A2); a room builds its side towards a terrace
            const interior = (s: WallSide) => w[s].role !== "exterior";
            const editable = (s: WallSide) => w[s].role !== "exterior" || w[s].draws;
            // exterior walls keep their own type ("none" = faint); a joint shows once, as built
            const shows = (s: WallSide) => (w[s].role === "exterior" ? w[s].draws : drawn(s) !== "none");
            const stroke = (s: WallSide) => (w[s].role === "exterior" ? w[s].type : drawn(s));

            // Wall rendering helper: returns stroke props based on wall type
            const wallStroke = (wt: WallType) => ({
              stroke: WALL_COLORS[wt],
              strokeWidth: wt === "shared" ? 1 : wt === "none" ? 1 : 3,
              strokeDasharray: wt === "shared" ? "4 3" : wt === "none" ? "2 4" : wt === "window" || wt === "window-high" ? "8 4" : "none",
            });

            return (
              <g
                key={`${mod.row}-${mod.col}`}
                onClick={() => setSelectedModule({ row: mod.row, col: mod.col })}
                onDoubleClick={() => {
                  setSelectedModule({ row: mod.row, col: mod.col });
                  router.push(`/project/${projectId}/configure`);
                }}
                className="cursor-pointer"
              >
                {/* Fill */}
                <rect
                  x={x + 2}
                  y={y + 2}
                  width={CELL_PX - 4}
                  height={CELL_PX - 4}
                  fill={color}
                  fillOpacity={0.15}
                  rx={4}
                />

                {/* Selection highlight */}
                {isSelected && (
                  <rect
                    x={x + 1}
                    y={y + 1}
                    width={CELL_PX - 2}
                    height={CELL_PX - 2}
                    fill="none"
                    stroke="#E8913A"
                    strokeWidth={3}
                    rx={4}
                  />
                )}

                {/* Walls — styled per wall config type */}
                {showWalls && (
                  <>
                    {/* North (top) */}
                    {shows("north") && (<line
                      x1={x} y1={y} x2={x + CELL_PX} y2={y}
                      {...wallStroke(stroke("north"))}
                    />)}
                    {/* South (bottom) */}
                    {shows("south") && (<line
                      x1={x} y1={y + CELL_PX} x2={x + CELL_PX} y2={y + CELL_PX}
                      {...wallStroke(stroke("south"))}
                    />)}
                    {/* West (left) */}
                    {shows("west") && (<line
                      x1={x} y1={y} x2={x} y2={y + CELL_PX}
                      {...wallStroke(stroke("west"))}
                    />)}
                    {/* East (right) */}
                    {shows("east") && (<line
                      x1={x + CELL_PX} y1={y} x2={x + CELL_PX} y2={y + CELL_PX}
                      {...wallStroke(stroke("east"))}
                    />)}
                  </>
                )}

                {/* Clickable wall hit zones (visible on selected module) */}
                {isSelected && (
                  <>
                    {/* North hit zone */}
                    {editable("north") && (<rect
                      x={x} y={y - WALL_HIT_ZONE / 2}
                      width={CELL_PX} height={WALL_HIT_ZONE}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={(e) => handleWallClick(mod.row, mod.col, "north", wc.north, interior("north"), e)}
                    >
                      <title>{t("wallTitle", { side: t("side_north"), type: t(`wall_${wc.north}`) })}</title>
                    </rect>)}
                    {/* South hit zone */}
                    {editable("south") && (<rect
                      x={x} y={y + CELL_PX - WALL_HIT_ZONE / 2}
                      width={CELL_PX} height={WALL_HIT_ZONE}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={(e) => handleWallClick(mod.row, mod.col, "south", wc.south, interior("south"), e)}
                    >
                      <title>{t("wallTitle", { side: t("side_south"), type: t(`wall_${wc.south}`) })}</title>
                    </rect>)}
                    {/* West hit zone */}
                    {editable("west") && (<rect
                      x={x - WALL_HIT_ZONE / 2} y={y}
                      width={WALL_HIT_ZONE} height={CELL_PX}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={(e) => handleWallClick(mod.row, mod.col, "west", wc.west, interior("west"), e)}
                    >
                      <title>{t("wallTitle", { side: t("side_west"), type: t(`wall_${wc.west}`) })}</title>
                    </rect>)}
                    {/* East hit zone */}
                    {editable("east") && (<rect
                      x={x + CELL_PX - WALL_HIT_ZONE / 2} y={y}
                      width={WALL_HIT_ZONE} height={CELL_PX}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={(e) => handleWallClick(mod.row, mod.col, "east", wc.east, interior("east"), e)}
                    >
                      <title>{t("wallTitle", { side: t("side_east"), type: t(`wall_${wc.east}`) })}</title>
                    </rect>)}

                    {/* Wall type indicators (small labels on each edge) */}
                    {HAS_LETTER[wc.north] && (
                      <text x={x + CELL_PX / 2} y={y + 12} textAnchor="middle" className="text-[9px] font-bold" fill={WALL_COLORS[wc.north]}>
                        {t(`wallLetter_${wc.north}`)}
                      </text>
                    )}
                    {HAS_LETTER[wc.south] && (
                      <text x={x + CELL_PX / 2} y={y + CELL_PX - 5} textAnchor="middle" className="text-[9px] font-bold" fill={WALL_COLORS[wc.south]}>
                        {t(`wallLetter_${wc.south}`)}
                      </text>
                    )}
                    {HAS_LETTER[wc.west] && (
                      <text x={x + 10} y={y + CELL_PX / 2 + 3} textAnchor="middle" className="text-[9px] font-bold" fill={WALL_COLORS[wc.west]}>
                        {t(`wallLetter_${wc.west}`)}
                      </text>
                    )}
                    {HAS_LETTER[wc.east] && (
                      <text x={x + CELL_PX - 10} y={y + CELL_PX / 2 + 3} textAnchor="middle" className="text-[9px] font-bold" fill={WALL_COLORS[wc.east]}>
                        {t(`wallLetter_${wc.east}`)}
                      </text>
                    )}
                  </>
                )}

                {/* Label & annotations */}
                {showAnnotations && (
                  <>
                    <text
                      x={x + CELL_PX / 2}
                      y={y + CELL_PX / 2 - 8}
                      textAnchor="middle"
                      className="text-xs font-bold"
                      fill="#1B3A4B"
                    >
                      {roomLabel(mod.moduleType, mod.label)}
                    </text>
                    <text
                      x={x + CELL_PX / 2}
                      y={y + CELL_PX / 2 + 10}
                      textAnchor="middle"
                      className="text-[10px]"
                      fill="#6b7280"
                    >
                      9.0m²
                    </text>
                    <rect
                      x={x + CELL_PX - 36}
                      y={y + 6}
                      width={30}
                      height={16}
                      rx={3}
                      fill={color}
                      fillOpacity={0.3}
                    />
                    <text
                      x={x + CELL_PX - 21}
                      y={y + 17}
                      textAnchor="middle"
                      className="text-[9px] font-bold"
                      fill={color}
                    >
                      {abbrev}
                    </text>
                  </>
                )}

                {/* Plumbing layer indicators */}
                {showPlumbing && (() => {
                  const key = `${mod.row},${mod.col}`;
                  const fixtures = moduleFixtures[key] || [];
                  const plumbingFixtures = fixtures.filter((f) =>
                    ["underfloor-heating", "water-supply", "drain-point"].includes(f)
                  );
                  if (plumbingFixtures.length === 0) return null;
                  const icons: Record<string, string> = {
                    "water-supply": "💧",
                    "drain-point": "🔽",
                    "underfloor-heating": "🔥",
                  };
                  return (
                    <g>
                      {plumbingFixtures.map((f, i) => (
                        <text
                          key={f}
                          x={x + 10 + i * 16}
                          y={y + CELL_PX - 8}
                          className="text-[10px]"
                        >
                          {icons[f] || "●"}
                        </text>
                      ))}
                    </g>
                  );
                })()}
              </g>
            );
          })}

          {/* Scale bar */}
          <g transform={`translate(${width - PADDING - 100}, ${height - 20})`}>
            <line x1={0} y1={0} x2={CELL_PX} y2={0} stroke="#666" strokeWidth={2} />
            <line x1={0} y1={-4} x2={0} y2={4} stroke="#666" strokeWidth={1.5} />
            <line x1={CELL_PX} y1={-4} x2={CELL_PX} y2={4} stroke="#666" strokeWidth={1.5} />
            <text x={CELL_PX / 2} y={-6} textAnchor="middle" className="text-[10px] font-medium" fill="#666">
              {t("scale")}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
