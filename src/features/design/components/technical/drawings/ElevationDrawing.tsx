/**
 * South face of one module (28 Dec 2026): timber boards, the real heights
 * (annex/moduleHeight.ts), the gap under the module and its supports. A side
 * with a neighbour has no façade, so the sheet says so. Orientative.
 */
import type { WallConfigs } from "../../../store";
import type { ModuleCover } from "../../../terraceRoof";
import { FLAT_ROOF_M, FLOOR_CASSETTE_M, heightSpec, type HeightVariant } from "../../../annex/moduleHeight";
import { defaultDoor, doorCentreM, type Door } from "../../../door";
import { HIGH_WINDOW_M } from "../../shared/highWindow3d";
import { MODULE_PX_PER_MM } from "../sheetScale";
import { EXT } from "../drawingConstants";
import { HATCH } from "../../../hatch";
import PortalView from "./PortalView";
import type { Neighbours } from "./SectionDrawing";
import { DimH, DimV, fmtMm, Ground, level, LevelMark, SHEET_WORDS } from "./sheetParts";
import type { Lang } from "./wallTexts";

const K = MODULE_PX_PER_MM["front-elevation"];
const GROUND_Y = 740;
const BOARD_MM = 120;

interface Props {
  wallConfigs?: WallConfigs;
  door?: Door;
  cover?: ModuleCover;
  height?: HeightVariant;
  neighbours?: Neighbours;
  /** The south window is a serving hatch (hatch.ts). */
  hatch?: boolean;
  /** There is a window under the flap. */
  glazed?: boolean;
  lang?: Lang;
}

function Callout({ x, y, tx, ty, label }: { x: number; y: number; tx: number; ty: number; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="1.5" fill="#333" />
      <line x1={x} y1={y} x2={tx} y2={ty} stroke="#555" strokeWidth="0.4" />
      <text x={tx} y={ty - 3} fontSize="7" textAnchor="middle" fill="#333">{label}</text>
    </g>
  );
}

export default function FrontElevationDrawing({ wallConfigs, door = defaultDoor("south"), cover = "walls", height, neighbours = {}, hatch = false, glazed = false, lang = "en" }: Props) {
  const t = (k: keyof typeof SHEET_WORDS) => SHEET_WORDS[k][lang];
  const h = heightSpec(height);
  const x = (800 - EXT * K) / 2, w = EXT * K;
  const Y = (m: number) => GROUND_Y - m * 1000 * K;
  const floorY = Y(h.floorTopM), ceilY = Y(h.floorTopM + h.clearM), topY = Y(h.totalM), baseY = Y(h.baseM);
  const south = wallConfigs?.south ?? "solid";
  const open = south === "none" || south === "shared";
  const facade = cover === "walls" && !open && !neighbours.south;

  const high = south === "window-high";
  const winW = (high ? HIGH_WINDOW_M.width : 1.2) * 1000, winH = (high ? HIGH_WINDOW_M.height : h.windowTopM - 0.9) * 1000;
  const wx = x + (w - winW * K) / 2, wy = floorY - h.windowTopM * 1000 * K;
  const dw = 900 * K, dx = x + doorCentreM("south", door.position) * 1000 * K - dw / 2, dy = floorY - h.doorM * 1000 * K;
  const boards = Math.round(EXT / BOARD_MM);

  return (
    <g>
      <Ground x1={x - 40} x2={x + w + 12} y={GROUND_Y} />
      {h.baseM > 0 && [x + 30, x + w - 30].map((sx) => <rect key={sx} x={sx - 9} y={baseY} width={18} height={GROUND_Y - baseY} fill="#fff" stroke="#000" strokeWidth="0.8" strokeDasharray="3,2" />)}

      {/* floor cassette; below the ground when the module is sunk */}
      <rect x={x} y={floorY} width={w} height={(Math.min(FLOOR_CASSETTE_M, h.floorTopM)) * 1000 * K} fill="#EBD6B5" stroke="#000" strokeWidth="1" />
      {h.baseM < 0 && <rect x={x} y={GROUND_Y} width={w} height={baseY - GROUND_Y} fill="none" stroke="#000" strokeWidth="0.5" strokeDasharray="4,3" />}

      {cover === "posts" && <PortalView x={x} y={ceilY} width={w} height={floorY - ceilY} mm={K} mmV={K} />}
      {cover === "walls" && <rect x={x} y={ceilY} width={w} height={floorY - ceilY} fill={facade ? "#F6EBD8" : "#fff"} stroke="#000" strokeWidth={facade ? 1.6 : 0.8} strokeDasharray={open ? "6,4" : undefined} />}
      {facade && Array.from({ length: boards - 1 }, (_, i) => <line key={i} x1={x + ((i + 1) * w) / boards} y1={ceilY} x2={x + ((i + 1) * w) / boards} y2={floorY} stroke="#B79A6C" strokeWidth="0.4" />)}
      {cover === "walls" && !facade && (
        <text x={x + w / 2} y={ceilY + 40} fontSize="9" textAnchor="middle" fill="#666" letterSpacing="1">{t(open ? "noWall" : "sharedSide")}</text>
      )}

      {cover === "walls" && (south === "window" || high) && (
        <g>
          <rect x={wx} y={wy} width={winW * K} height={winH * K} fill={hatch && !glazed ? "#fff" : "#E3EEF5"} stroke="#000" strokeWidth="1.2" />
          {hatch && (
            <g data-testid="hatch">
              {/* the flap, raised: seen on its edge; the opening lines meet at its hinges, on top */}
              <polyline points={`${wx},${wy + winH * K} ${wx + (winW * K) / 2},${wy} ${wx + winW * K},${wy + winH * K}`} fill="none" stroke="#000" strokeWidth="0.5" strokeDasharray="6,4" />
              <rect x={wx} y={wy} width={winW * K} height={HATCH.thick * 1000 * K} fill="#D9B98A" stroke="#000" strokeWidth="0.8" />
              <rect x={wx} y={wy + (winH - HATCH.thick * 1000) * K} width={winW * K} height={HATCH.thick * 1000 * K} fill="#F1E3CB" stroke="#000" strokeWidth="0.8" />
              <text x={wx + (winW * K) / 2} y={wy + winH * K + 14} fontSize="7" textAnchor="middle" fill="#333" stroke="#F6EBD8" strokeWidth="3" paintOrder="stroke">{t("hatch")}</text>
            </g>
          )}
          {!high && (!hatch || glazed) && <line x1={wx + (winW * K) / 2} y1={wy} x2={wx + (winW * K) / 2} y2={wy + winH * K} stroke="#000" strokeWidth="0.8" />}
          <line x1={wx - 4} y1={wy + winH * K} x2={wx + winW * K + 4} y2={wy + winH * K} stroke="#000" strokeWidth="1.4" />
          <DimH x1={wx} x2={wx + winW * K} y={wy - 8} label={fmtMm(winW)} />
          <DimV y1={wy} y2={wy + winH * K} x={wx + winW * K + 12} label={fmtMm(winH)} />
        </g>
      )}
      {cover === "walls" && south === "door" && (
        <g>
          <rect x={dx} y={dy} width={dw} height={floorY - dy} fill="#E8E0D0" stroke="#000" strokeWidth="1.2" />
          <circle cx={door.hinge === "left" ? dx + dw - 10 : dx + 10} cy={floorY - 1000 * K} r="3" fill="#fff" stroke="#000" strokeWidth="0.6" />
          <DimH x1={dx} x2={dx + dw} y={dy - 8} label="900" />
          <DimV y1={dy} y2={floorY} x={dx + dw + 12} label={fmtMm(h.doorM * 1000)} />
        </g>
      )}

      {cover !== "deck" && (
        <g data-testid="roof">
          <rect x={x} y={topY} width={w} height={FLAT_ROOF_M * 1000 * K} fill="#E9E9E9" stroke="#000" strokeWidth="1.2" />
          <line x1={x - 3} y1={topY} x2={x + w + 3} y2={topY} stroke="#000" strokeWidth="2.2" />
          <DimV y1={ceilY} y2={floorY} x={x - 22} side="left" label={fmtMm(h.clearM * 1000)} />
          <DimV y1={topY} y2={GROUND_Y} x={x - 62} side="left" label={fmtMm(h.totalM * 1000)} />
          <LevelMark side="right" x={x + w + 16} y={ceilY} label={level(h.clearM, lang)} />
          <LevelMark side="right" x={x + w + 16} y={topY} label={level(h.totalM - h.floorTopM, lang)} />
          <Callout x={x + w * 0.3} y={topY + 8} tx={x + w * 0.3} ty={topY - 14} label={t("epdm")} />
        </g>
      )}
      {facade && <Callout x={x + w * 0.88} y={ceilY + 30} tx={x + w * 0.8} ty={topY - 14} label={t("cladding")} />}
      <LevelMark side="right" x={x + w + 16} y={floorY} label={level(0, lang)} />
      <LevelMark side="right" x={x + w + 16} y={GROUND_Y} label={level(-h.floorTopM, lang)} />

      <DimH x1={x} x2={x + w} y={GROUND_Y + 28} label={fmtMm(EXT)} />
      <text x={40} y={GROUND_Y + 50} fontSize="6.5" fill="#333">{`${t("floorEdge")}. ${t("supports")}.`}</text>
      <text x={40} y={GROUND_Y + 60} fontSize="6.5" fill="#333">{t("note")}</text>
    </g>
  );
}
