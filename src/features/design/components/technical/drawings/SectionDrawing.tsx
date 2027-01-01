/**
 * Section A-A of one module (28 Dec 2026): the timber module as it is built.
 * Heights come from annex/moduleHeight.ts, layers from specs/tierBuildUps.ts,
 * the wall between two modules from the permit package. Orientative.
 */
import type { WallConfigs, WallType } from "../../../store";
import type { ModuleCover } from "../../../terraceRoof";
import { FLAT_ROOF_M, FLOOR_CASSETTE_M, heightSpec, type HeightVariant } from "../../../annex/moduleHeight";
import { MODULE_WALL_M, STUD_SPACING_CM } from "../../../specs/moduleSpec";
import { tierBuildUp, type Layer, type LayerKind } from "../../../specs/tierBuildUps";
import { wallLayers } from "../../../specs/lining";
import { FILL } from "@/features/permit-package/drawings/layerKit";
import { SHARED_WALL_BANDS } from "@/features/permit-package/drawings/layers";
import { HIGH_WINDOW_M } from "../../shared/highWindow3d";
import { MODULE_PX_PER_MM } from "../sheetScale";
import { EXT } from "../drawingConstants";
import { HATCH } from "../../../hatch";
import PortalView from "./PortalView";
import { DimH, DimV, fmtMm, Ground, level, LevelMark, SHEET_WORDS } from "./sheetParts";
import { decimal, shortName, type Lang } from "./wallTexts";

/** px per mm. */
const K = MODULE_PX_PER_MM["section-aa"];
const GROUND_Y = 690;
const SILL_M = 0.9;
const WOOD = "#D9A866";

export interface Neighbours { west?: boolean; east?: boolean; south?: boolean }

interface Props {
  wallConfigs?: WallConfigs;
  cover?: ModuleCover;
  height?: HeightVariant;
  neighbours?: Neighbours;
  /** Its windows are serving hatches (hatch.ts). */
  hatch?: boolean;
  /** There is a window under the flap. */
  glazed?: boolean;
  /** The room is lined with timber. */
  timber?: boolean;
  floorColor?: string;
  floorLabel?: string;
  lang?: Lang;
}

interface Strip { m: number; kind: LayerKind }
const strips = (layers: Layer[]): Strip[] => layers.filter((l) => l.mm).map((l) => ({ m: l.mm! / 1000, kind: l.kind }));
/** Films and rounding: the strips fill the thickness of the height stack exactly. */
function fit(s: Strip[], total: number): Strip[] {
  const sum = s.reduce((a, b) => a + b.m, 0);
  return s.map((b) => ({ ...b, m: (b.m * total) / sum }));
}

/** Zigzag of the mineral wool. */
function Wool({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const lying = w > h, len = lying ? w : h, t = lying ? h : w, step = t * 0.45;
  const pts = Array.from({ length: Math.floor(len / step) + 1 }, (_, i) => {
    const a = i * step, b = i % 2 ? t * 0.9 : t * 0.1;
    return lying ? `${(x + a).toFixed(1)},${(y + b).toFixed(1)}` : `${(x + b).toFixed(1)},${(y + a).toFixed(1)}`;
  });
  return <polyline points={pts.join(" ")} fill="none" stroke="#999" strokeWidth="0.4" />;
}

/** Floor or roof: strips from top to bottom, the joists cut across. */
function Slab({ x, y, w, rows, wool }: { x: number; y: number; w: number; rows: Strip[]; wool: boolean }) {
  const joist = 80 * K, n = Math.ceil((w - joist) / (STUD_SPACING_CM * 10 * K));
  return (
    <g stroke="#000" strokeWidth="0.4">
      {rows.map((r, i) => {
        const h = r.m * 1000 * K, top = y + rows.slice(0, i).reduce((a, b) => a + b.m, 0) * 1000 * K;
        return (
          <g key={i}>
            <rect x={x} y={top} width={w} height={h} fill={FILL[r.kind]} />
            {r.kind === "joist" && wool && <Wool x={x} y={top} w={w} h={h} />}
            {r.kind === "joist" && Array.from({ length: n + 1 }, (_, j) => (
              <rect key={j} data-testid="joist" x={x + (j * (w - joist)) / n} y={top} width={joist} height={h} fill={WOOD} />
            ))}
          </g>
        );
      })}
      <rect x={x} y={y} width={w} height={rows.reduce((a, b) => a + b.m, 0) * 1000 * K} fill="none" strokeWidth="1.2" />
    </g>
  );
}

/** One wall cut across. `outside` = the side of the open air. */
function CutWall({ x, top, bottom, type, bands, outside, headM, sillM, floorY, hatch, glazed, lang }: {
  x: number; top: number; bottom: number; type: WallType; bands: Strip[]; outside: "left" | "right"; headM: number; sillM: number; floorY: number; hatch: boolean; glazed: boolean; lang: Lang;
}) {
  const w = MODULE_WALL_M * 1000 * K, cx = x + w / 2;
  if (type === "none" || type === "shared") {
    return (
      <g>
        <rect x={x} y={top} width={w} height={bottom - top} fill="none" stroke="#888" strokeWidth="0.5" strokeDasharray="4,3" />
        <text x={cx} y={(top + bottom) / 2} fontSize="7" textAnchor="middle" fill="#777" transform={`rotate(-90, ${cx}, ${(top + bottom) / 2})`}>{SHEET_WORDS.open[lang]}</text>
      </g>
    );
  }
  // inside → outside; mirrored for the west wall
  const cols = fit(bands, MODULE_WALL_M), order = outside === "left" ? [...cols].reverse() : cols;
  const head = floorY - headM * 1000 * K, sill = floorY - sillM * 1000 * K;
  const parts: [number, number][] = type === "solid" ? [[top, bottom]] : type === "door" ? [[top, head]] : [[top, head], [sill, bottom]];
  const annot = outside === "left" ? x - 14 : x + w + 14;
  return (
    <g>
      {parts.map(([a, b]) => (
        <g key={a} stroke="#000" strokeWidth="0.3">
          {order.map((c, i) => {
            const px = x + order.slice(0, i).reduce((s, q) => s + q.m, 0) * 1000 * K, cw = c.m * 1000 * K;
            return (
              <g key={i}>
                <rect x={px} y={a} width={cw} height={b - a} fill={FILL[c.kind]} />
                {c.kind === "frame" && <Wool x={px} y={a} w={cw} h={b - a} />}
                {/* top and bottom rail of the frame, or of the opening */}
                {c.kind === "frame" && [a, b - 50 * K].map((yy) => <rect key={yy} x={px} y={yy} width={cw} height={50 * K} fill={WOOD} />)}
              </g>
            );
          })}
          <rect x={x} y={a} width={w} height={b - a} fill="none" strokeWidth="1.2" />
        </g>
      ))}
      {hatch && [[head, HATCH.flapOut, 0], [sill - HATCH.thick * 1000 * K, HATCH.shelfOut, MODULE_WALL_M]].map(([y, out, inside]) => (
        <rect key={y} data-testid="hatch" x={outside === "left" ? x - out * 1000 * K : x + w - inside * 1000 * K} y={y} width={(out + inside) * 1000 * K} height={HATCH.thick * 1000 * K} fill="#D9B98A" stroke="#000" strokeWidth="0.8" />
      ))}
      {hatch && <DimV y1={head} y2={sill} x={outside === "left" ? x + w + 14 : x - 14} side={outside === "left" ? "right" : "left"} label={fmtMm((headM - sillM) * 1000)} />}
      {(!hatch || glazed) && (type === "window" || type === "window-high") && (
        <g>
          <rect x={x} y={head} width={w} height={sill - head} fill="#D4E6F1" fillOpacity="0.3" stroke="#000" strokeWidth="0.5" />
          <line x1={cx - 2} y1={head} x2={cx - 2} y2={sill} stroke="#1F6FB2" strokeWidth="0.8" />
          <line x1={cx + 2} y1={head} x2={cx + 2} y2={sill} stroke="#1F6FB2" strokeWidth="0.8" />
          {!hatch && <DimV y1={head} y2={sill} x={annot} side={outside} label={fmtMm((headM - sillM) * 1000)} />}
        </g>
      )}
      {type === "door" && (
        <g>
          <rect x={x} y={head} width={w} height={floorY - head} fill="none" stroke="#000" strokeWidth="0.5" strokeDasharray="3,2" />
          <DimV y1={head} y2={floorY} x={annot} side={outside} label={fmtMm(headM * 1000)} />
        </g>
      )}
    </g>
  );
}

function LayerColumn({ x, y, title, layers, lang, first }: { x: number; y: number; title: string; layers: Layer[]; lang: Lang; first?: string }) {
  const lines = [...(first ? [first] : []), ...layers.map((l) => {
    const name = shortName(l.name[lang]);
    // most names say their size already
    return l.mm && !/\d/.test(name) ? `${name} ${decimal(l.mm, lang)}` : name;
  })];
  return (
    <g>
      <text x={x} y={y} fontSize="6.5" fontWeight="bold">{title}</text>
      {lines.map((s, i) => <text key={i} x={x} y={y + 9 + i * 8.5} fontSize="6" fill="#333">{`${i + 1}. ${s}`}</text>)}
    </g>
  );
}

export default function SectionAADrawing({ wallConfigs, cover = "walls", height, neighbours = {}, hatch = false, glazed = false, timber = false, floorColor = "#D4A76A", floorLabel, lang = "en" }: Props) {
  const t = (k: keyof typeof SHEET_WORDS) => SHEET_WORDS[k][lang];
  const h = heightSpec(height), spec = tierBuildUp("T3");
  const x = (800 - EXT * K) / 2, w = EXT * K, wall = MODULE_WALL_M * 1000 * K;
  /** y of a height above the natural ground, m. */
  const Y = (m: number) => GROUND_Y - m * 1000 * K;
  const floorY = Y(h.floorTopM), ceilY = Y(h.floorTopM + h.clearM), topY = Y(h.totalM);
  const floorLayers = cover === "walls" ? spec.floor : tierBuildUp("T1").floor;
  const finish = FLOOR_CASSETTE_M - floorLayers.reduce((s, l) => s + (l.mm ?? 0), 0) / 1000;
  /** top of the first strip: under the finish, or the deck itself on a terrace. */
  const slabY = floorY + (cover === "walls" ? finish * 1000 * K : 0);
  const under = slabY + floorLayers.reduce((s, l) => s + (l.mm ?? 0), 0) * K;
  const wallTypes = { west: wallConfigs?.west ?? "solid", east: wallConfigs?.east ?? "solid" };
  const outer = strips(wallLayers("T3", timber));
  const bandsOf = (side: "west" | "east"): Strip[] => (neighbours[side] ? SHARED_WALL_BANDS.map((b) => ({ m: b.m, kind: b.kind as LayerKind })) : outer);

  return (
    <g>
      <Ground x1={x - 40} x2={x + w + 40} y={GROUND_Y} />
      {h.baseM < 0 && <rect x={x - 12} y={GROUND_Y} width={w + 24} height={Y(h.baseM) - GROUND_Y + 14} fill="#fff" stroke="#000" strokeWidth="0.6" />}
      {/* supports */}
      {[x + 50 * K * 3, x + w - 50 * K * 3].map((sx) => (
        <rect key={sx} x={sx - 9} y={under} width={18} height={h.baseM > 0 ? GROUND_Y - under : 8} fill="#fff" stroke="#000" strokeWidth="0.8" strokeDasharray="3,2" />
      ))}

      {/* floor cassette */}
      <Slab x={x} y={slabY} w={w} rows={strips(floorLayers)} wool={cover === "walls"} />
      {cover === "walls" && <rect x={x + wall} y={floorY} width={w - 2 * wall} height={finish * 1000 * K} fill={floorColor} stroke="#000" strokeWidth="0.3" />}

      {cover === "posts" && <PortalView x={x} y={ceilY} width={w} height={floorY - ceilY} mm={K} mmV={K} />}
      {cover === "walls" && (["west", "east"] as const).map((side) => {
        const type = wallTypes[side];
        return (
          <CutWall
            key={side} type={type} hatch={hatch && type === "window" && !neighbours[side]} glazed={glazed} bands={bandsOf(side)} outside={side === "west" ? "left" : "right"} lang={lang}
            x={side === "west" ? x : x + w - wall} top={ceilY} bottom={slabY} floorY={floorY}
            headM={type === "door" ? h.doorM : h.windowTopM}
            sillM={type === "window-high" ? h.windowTopM - HIGH_WINDOW_M.height : SILL_M}
          />
        );
      })}
      {cover === "walls" && (["west", "east"] as const).filter((s) => neighbours[s]).map((s) => (
        <text key={s} x={s === "west" ? x - 6 : x + w + 6} y={floorY + 30} fontSize="6.5" fill="#777" textAnchor={s === "west" ? "end" : "start"}>{SHEET_WORDS.neighbour[lang]}</text>
      ))}

      {cover !== "deck" && (
        <g data-testid="roof">
          <Slab x={x} y={topY} w={w} rows={fit([...strips(spec.roof)].reverse(), FLAT_ROOF_M)} wool={false} />
          <line x1={x - 3} y1={topY} x2={x + w + 3} y2={topY} stroke="#000" strokeWidth="2" />
          <DimV y1={ceilY} y2={floorY} x={x + w + 48} label={fmtMm(h.clearM * 1000)} />
          <DimV y1={topY} y2={GROUND_Y} x={x + w + 88} label={fmtMm(h.totalM * 1000)} />
          <LevelMark side="left" x={x - 48} y={topY} label={level(h.totalM - h.floorTopM, lang)} />
          <LevelMark side="left" x={x - 48} y={ceilY} label={level(h.clearM, lang)} />
        </g>
      )}
      <LevelMark side="left" x={x - 48} y={floorY} label={level(0, lang)} />
      <LevelMark side="left" x={x - 48} y={GROUND_Y} label={`${level(-h.floorTopM, lang)} ${t("terrain")}`} />

      <text x={x + w / 2} y={(floorY + ceilY) / 2} fontSize="9" textAnchor="middle" fill="#888" letterSpacing="2">
        {t(cover === "walls" ? "interior" : cover === "posts" ? "covered" : "openTerrace")}
      </text>
      <DimH x1={x} x2={x + w} y={GROUND_Y + 47} label={fmtMm(EXT)} />

      <LayerColumn x={30} y={752} title={t("floor")} layers={floorLayers} lang={lang} first={cover === "walls" ? `${t("finish")}: ${floorLabel ?? "—"}` : undefined} />
      {cover !== "deck" && <LayerColumn x={30} y={806} title={t("roof")} layers={spec.roof} lang={lang} />}
      {cover === "walls" && <LayerColumn x={310} y={752} title={t("wall")} layers={wallLayers("T3", timber)} lang={lang} />}
      <text x={570} y={774} fontSize="6" fill="#333">{t("supports")}</text>
      <text x={570} y={786} fontSize="5" fill="#333">{t("note")}</text>
    </g>
  );
}
