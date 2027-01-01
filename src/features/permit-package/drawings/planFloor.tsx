/**
 * 5.27 — A-01 PLAN PARTER drawn for the package (architect feedback A3, A6,
 * A7, A8, A9): walls by layers (sandwich, layers.ts) that turn at the corners,
 * the timber posts and frames inside them (structure.tsx), openings with frames,
 * door swing and exterior casing, entrance step, dimension chains (overall,
 * openings, interior + wall), axes, section line A-A, north arrow. Furniture
 * comes from the app layout preset (getModuleLayout), not from the app plan
 * drawing, so the app itself is unchanged. DOM SVG in A3 paper mm.
 */
import { HATCH, isGlazedHatch, isHatch } from "@/features/design/hatch";
import { Fragment } from "react";
import { getModuleLayout } from "@/features/design/layoutRotation";
import { roomParts } from "@/features/design/halfBathLayouts";
import { hasSymbol } from "@/features/design/components/planSymbols/furniture";
import PlanFurnitureSymbols from "@/features/design/components/planSymbols/PlanFurnitureSymbols";
import { AXIS_RED } from "@/features/design/components/technical/drawings/PlanAxes";
import { freeSpot, type Rect } from "@/features/design/components/technical/drawings/planLabels";
import { ANNEX_TYPES } from "@/features/design/annex/annexTypes";
import type { ModuleConfig, WallSide } from "@/features/design/store";
import { roNum } from "../conformity";
import { lowHeightWarningRo } from "../lowHeight";
import { SUNK_PLAN } from "../sunkBase";
import { MODULE_EXT_M, MODULE_INT_M } from "../projectData";
import type { PackageLevel, ProjectData } from "../types";
import { buildUp, doorOffset, entranceSteps, gridBox, highWindowRo, moduleXY, openingSize, paper, PITCH_M, sectionCut, spanM, WALL_M } from "./geometry";
import { planSides, wallBreaks, type PlanSides } from "./sharedPlan";
import { hingeAtLowEnd, resolveDoor } from "@/features/design/door";
import { bandLinesRo, SHARED_FACE_M, wallBandsFit } from "./layers";
import { hasOpenModules, hasRooms, openModulesShortRo } from "./openModules";
import { frameLines, HousePlan, sharedOffAxis, type FrameLines } from "./structure";
import { FURNITURE_RO } from "./roLabels";
import { AREA, Caption, DimH, DimV, FS, levelRo, LW } from "./svgKit";

const SIDES: WallSide[] = ["north", "south", "east", "west"];
const FRAME = 0.06; // door / window frame (toc), m
const CASING = 0.06; // exterior casing (ancadrament) width, m
/** Outline of what stands above the cut plane. */
export const ABOVE_DASH = "1.2 0.7";

/** 5.29: hinge end and swing from the module's door data (door.ts), same as the app. */
export interface PlanOpening { side: WallSide; kind: "door" | "window"; high?: true; /** Serving hatch (hatch.ts). */ hatch?: true; glazed?: true; a: number; w: number; hingeAtStart: boolean; inward: boolean }

/** Openings of one module in its own frame: `a` from the west / north end of the wall, m. */
export function moduleOpenings(m: ModuleConfig): PlanOpening[] {
  const out: PlanOpening[] = [];
  for (const side of SIDES) {
    const wt = m.wallConfigs?.[side];
    const size = openingSize(wt, m.heightVariant ?? "standard");
    if (!size) continue;
    const w = size.width;
    const door = wt === "door" ? resolveDoor(m, side) : null;
    const c = MODULE_EXT_M / 2 + (door ? doorOffset(m, side) : 0);
    out.push({
      side, kind: size.kind, ...(size.high ? { high: size.high } : {}), ...(isHatch(m.moduleType, wt ?? "solid") ? { hatch: true as const } : {}), ...(isGlazedHatch(m) ? { glazed: true as const } : {}), a: Math.round((c - w / 2) * 100) / 100, w,
      hingeAtStart: door ? hingeAtLowEnd(side, door.hinge) : true,
      inward: door?.swing !== "out",
    });
  }
  return out;
}

type Pt = [number, number];

/** Paper point on a wall: s along it (from the west / north end), d inwards from the outer face, m. */
export function wallFrame(side: WallSide, mx: number, my: number, P: number, denom: number) {
  const p = (m: number) => paper(m, denom);
  return (s: number, d: number): Pt =>
    side === "north" ? [mx + p(s), my + p(d)]
      : side === "south" ? [mx + p(s), my + P - p(d)]
        : side === "west" ? [mx + p(d), my + p(s)]
          : [mx + P - p(d), my + p(s)];
}

const poly = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
const quad = (at: (s: number, d: number) => Pt, s0: number, s1: number, d0: number, d1: number) =>
  poly([at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)]);

export function OpeningSymbol({ o, at, steps, interior }: { o: PlanOpening; at: (s: number, d: number) => Pt; steps?: ReturnType<typeof entranceSteps>; interior?: boolean }) {
  const t = WALL_M;
  const { a, w } = o;
  const line = (p1: Pt, p2: Pt, sw: number, dash?: string) => (
    <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke="#000" strokeWidth={sw} strokeDasharray={dash} />
  );
  // The high window is above the cut (1 m): the wall runs on under it, its outline is dashed.
  if (o.high) {
    return (
      <g data-opening="window-high">
        <polygon points={quad(at, a, a + w, 0.11, 0.17)} fill="#fff" stroke="#000" strokeWidth={LW.mid} strokeDasharray={ABOVE_DASH} />
        {line(at(a, 0.14), at(a + w, 0.14), LW.thin)}
        {line(at(a, 0), at(a, t), LW.mid, ABOVE_DASH)}
        {line(at(a + w, 0), at(a + w, t), LW.mid, ABOVE_DASH)}
        {!interior && <polyline points={poly([at(a - 0.03, 0), at(a - 0.03, -0.05), at(a + w + 0.03, -0.05), at(a + w + 0.03, 0)])} fill="none" stroke="#000" strokeWidth={LW.thin} strokeDasharray={ABOVE_DASH} />}
      </g>
    );
  }
  const casing = interior ? null : (
    <g>
      <polygon points={quad(at, a - CASING - 0.01, a - 0.01, -0.025, 0)} fill="#E3C9A1" stroke="#000" strokeWidth={LW.thin} />
      <polygon points={quad(at, a + w + 0.01, a + w + CASING + 0.01, -0.025, 0)} fill="#E3C9A1" stroke="#000" strokeWidth={LW.thin} />
    </g>
  );
  const clear = <polygon points={quad(at, a, a + w, -0.005, t + 0.005)} fill="#fff" stroke="none" />;
  const jambs = <g>{line(at(a, 0), at(a, t), LW.cut)}{line(at(a + w, 0), at(a + w, t), LW.cut)}</g>;
  // Serving hatch: an open gap with the shelf through it; the raised flap is above the cut and is written beside it.
  if (o.hatch) {
    return (
      <g data-opening="hatch">
        {clear}{jambs}{casing}
        <polygon points={quad(at, a, a + w, interior ? 0 : -HATCH.shelfOut, t)} fill="#F1E3CB" stroke="#000" strokeWidth={LW.mid} />
        {o.glazed && <polygon points={quad(at, a, a + w, 0.11, 0.17)} fill="#fff" stroke="#000" strokeWidth={LW.mid} />}
        {o.glazed && line(at(a, 0.14), at(a + w, 0.14), LW.thin)}
      </g>
    );
  }
  if (o.kind === "window") {
    return (
      <g>
        {clear}{jambs}{casing}
        <polygon points={quad(at, a, a + w, 0.11, 0.17)} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
        {line(at(a, 0.14), at(a + w, 0.14), LW.thin)}
        {line(at(a, t), at(a + w, t), LW.thin)}
        {!interior && <polygon points={quad(at, a - 0.03, a + w + 0.03, -0.05, 0)} fill="#fff" stroke="#000" strokeWidth={LW.thin} />}
      </g>
    );
  }
  // Door: frame at the wall's middle, leaf open 90° in or out (door data), swing arc, threshold.
  const hs = o.hingeAtStart ? a + FRAME : a + w - FRAME;
  const dir = o.hingeAtStart ? 1 : -1;
  const r = w - 2 * FRAME;
  const d0 = o.inward ? 0.2 : 0.12;
  const nd = o.inward ? 1 : -1; // leaf goes inwards (+d) or outwards (−d)
  const arc: Pt[] = Array.from({ length: 13 }, (_, i) => {
    const th = (Math.PI / 2) * (i / 12);
    return at(hs + dir * r * Math.cos(th), d0 + nd * r * Math.sin(th));
  });
  return (
    <g>
      {clear}{jambs}{casing}
      <polygon points={quad(at, a, a + FRAME, 0.12, d0)} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
      <polygon points={quad(at, a + w - FRAME, a + w, 0.12, d0)} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
      {line(at(a, 0.12), at(a + w, 0.12), LW.thin)}
      {line(at(hs, d0), at(hs, d0 + nd * r), LW.mid)}
      <polyline points={poly(arc)} fill="none" stroke="#000" strokeWidth={LW.thin} />
      {steps && steps.treads.map((_, i) => (
        <polygon key={i} points={quad(at, a - steps.extraWidth / 2, a + w + steps.extraWidth / 2, -(i + 1) * steps.depth, -i * steps.depth)}
          fill="#F1E3CB" stroke="#000" strokeWidth={LW.mid} />
      ))}
    </g>
  );
}

/**
 * "60 × 40, parapet 170" along the wall, between it and the dimension chain;
 * in the room for a wall between two modules. `clearOf` = x of the section
 * mark under a south wall: the text starts beside it.
 */
function HighWindowLabel({ o, at, text, interior, clearOf }: { o: PlanOpening; at: (s: number, d: number) => Pt; text: string; interior: boolean; clearOf: number }) {
  const [cx, cy] = at(o.a + o.w / 2, interior ? WALL_M : 0);
  const w = text.length * FS.small * 0.5 + 1;
  const vertical = o.side === "west" || o.side === "east";
  const low = (o.side === "north" || o.side === "west") !== interior; // towards smaller x / y on paper
  const shift = o.side === "south" && !interior && Math.abs(cx - clearOf) < w / 2 + 8 ? clearOf + 5 + w / 2 - cx : 0;
  // outside: clear of the dashed sill, 5 cm in front of the wall
  const [sx, sy] = at(o.a + o.w / 2, -0.05);
  const gap = (interior ? 0 : Math.abs(sx - cx) + Math.abs(sy - cy)) + 0.9;
  const off = low ? -gap : gap + 1.2;
  const [x, y] = vertical ? [cx + off, cy] : [cx + shift, cy + off];
  return (
    <g transform={vertical ? `rotate(-90 ${x} ${y})` : undefined}>
      <rect x={x - w / 2} y={y - FS.small * 0.78} width={w} height={FS.small} fill="#fff" />
      <text x={x} y={y} fontSize={FS.small} textAnchor="middle">{text}</text>
    </g>
  );
}

function ModulePlan({ m, mx, my, denom, sides, steps }: {
  m: ModuleConfig; mx: number; my: number; denom: number; sides: PlanSides; steps: ReturnType<typeof entranceSteps>;
}) {
  const p = (v: number) => paper(v, denom);
  const P = p(MODULE_EXT_M);
  // 5.33e: exterior walls as before; a shared wall only on its owner (sharedPlan.ts).
  const walls = sides.ext;
  const ops = moduleOpenings(m).filter((o) => walls.includes(o.side));
  const sharedOps = moduleOpenings(m).filter((o) => sides.shared.includes(o.side));
  const { furniture } = getModuleLayout(m);
  const label = ANNEX_TYPES.find((a) => a.roomType === m.moduleType)?.label.ro ?? m.moduleType;
  // the name stands on free floor, clear of the furniture and of the two inside dimensions
  const parts = roomParts(furniture)?.map((r) => ({ ...r, label: r.type === "bathroom" ? "baie" : "hol" }))
    ?? [{ label, x: WALL_M, z: WALL_M, width: MODULE_INT_M, depth: MODULE_INT_M, area: MODULE_INT_M * MODULE_INT_M }];
  const taken: Rect[] = [
    ...furniture.map((f) => ({ x: mx + p(f.x), y: my + p(f.z), w: p(f.width), h: p(f.depth) })),
    { x: mx, y: my + p(1.86) - 3.2, w: P, h: 4.4 }, { x: mx + p(2.6) - 3.2, y: my, w: 4.4, h: P },
  ];
  const names = parts.map((r) => {
    const split = parts.length > 1;
    const nameW = Math.max(r.label.length * FS.normal * 0.68, split ? 14 : 20), nameH = 6.6;
    const spot = freeSpot({ x: mx + p(r.x) + 1, y: my + p(r.z) + 1, w: p(r.width) - 2, h: p(r.depth) - 2 }, nameW, nameH, taken);
    return { ...r, area: `S.u. ${roNum(r.area)} m²${split ? "" : " · ±0,00"}`,
      nx: spot ? spot.x + nameW / 2 : mx + p(split ? r.x + r.width / 2 : 1.6), ny: spot ? spot.y + 2.6 : my + p(2.12) };
  });
  return (
    <g>
      <g transform={`translate(${mx} ${my}) scale(${p(1) / 100})`}>
        <PlanFurnitureSymbols items={furniture} look="line" />
      </g>
      {furniture.filter((f) => !hasSymbol(f.label)).map((f) => {
        const fw = p(f.width), fd = p(f.depth);
        const name = FURNITURE_RO[f.label] ?? f.label;
        return (
          <g key={f.id}>
            {fw > 8 && fd > 4 && (
              <text x={mx + p(f.x) + fw / 2} y={my + p(f.z) + fd / 2 + 0.7} fontSize={Math.min(FS.small, fw / 6)} textAnchor="middle" fill="#555">{name}</text>
            )}
          </g>
        );
      })}
      {ops.map((o, i) => (
        <OpeningSymbol key={i} o={o} at={wallFrame(o.side, mx, my, P, denom)} steps={o.kind === "door" ? steps : undefined} />
      ))}
      {sharedOps.map((o, i) => <OpeningSymbol key={`s${i}`} o={o} at={wallFrame(o.side, mx, my, P, denom)} interior />)}
      {names.map((r) => (
        <Fragment key={r.label}>
          <text x={r.nx} y={r.ny} fontSize={FS.normal} fontWeight="bold" textAnchor="middle">{r.label.toUpperCase()}</text>
          <text x={r.nx} y={r.ny + 3.4} fontSize={FS.small} textAnchor="middle">{r.area}</text>
        </Fragment>
      ))}
    </g>
  );
}

/** Dimension breakpoints along one outer side, in footprint metres (from west / north). */
function sideChain(modules: ModuleConfig[], side: WallSide): number[] {
  const b = gridBox(modules);
  const horizontal = side === "north" || side === "south";
  const n = horizontal ? b.maxCol - b.minCol + 1 : b.maxRow - b.minRow + 1;
  // Walls (25 cm, ONE between two modules, 5.33e) + rooms + opening edges: "25 | 10 | 90 | 150 | 25".
  const pts = new Set<number>(wallBreaks(n));
  const edge = (m: ModuleConfig) =>
    side === "north" ? m.row === b.minRow : side === "south" ? m.row === b.maxRow : side === "west" ? m.col === b.minCol : m.col === b.maxCol;
  for (const m of modules.filter(edge)) {
    const base = horizontal ? moduleXY(m, b).x : moduleXY(m, b).y;
    for (const o of moduleOpenings(m).filter((x) => x.side === side)) {
      pts.add(Math.round((base + o.a) * 100) / 100);
      pts.add(Math.round((base + o.a + o.w) * 100) / 100);
    }
  }
  return [...pts].sort((x, y) => x - y);
}

function Chain({ pts, at, horizontal, denom, o }: { pts: number[]; at: number; horizontal: boolean; denom: number; o: number }) {
  const p = (v: number) => paper(v, denom);
  return (
    <g>
      {pts.slice(1).map((v, i) => horizontal
        ? <DimH clear key={i} x1={o + p(pts[i])} x2={o + p(v)} y={at} cm={(v - pts[i]) * 100} />
        : <DimV clear key={i} x={at} y1={o + p(pts[i])} y2={o + p(v)} cm={(v - pts[i]) * 100} />)}
    </g>
  );
}

/** Axes through the middle of the 10 × 10 posts (Costin, 26 Dec 2026), both ways, with the distances between them. */
function Axes({ ox, oy, W, H, lines, denom }: { ox: number; oy: number; W: number; H: number; lines: FrameLines; denom: number }) {
  const p = (v: number) => paper(v, denom);
  return (
    <g>
      {lines.x.map((v, i) => {
        const x = ox + p(v);
        return (
          <g key={`c${i}`}>
            <line x1={x} y1={oy - 25} x2={x} y2={oy + H + 3} stroke={AXIS_RED} strokeWidth={LW.thin} strokeDasharray="4 1 0.6 1" />
            <circle cx={x} cy={oy - 28.5} r={3.5} fill="#fff" stroke={AXIS_RED} strokeWidth={LW.mid} />
            <text x={x} y={oy - 27.5} fontSize={FS.normal} textAnchor="middle" fontWeight="bold" fill={AXIS_RED}>{String.fromCharCode(65 + i)}</text>
          </g>
        );
      })}
      {lines.y.map((v, i) => {
        const y = oy + p(v);
        return (
          <g key={`r${i}`}>
            <line x1={ox - 25} y1={y} x2={ox + W + 3} y2={y} stroke={AXIS_RED} strokeWidth={LW.thin} strokeDasharray="4 1 0.6 1" />
            <circle cx={ox - 28.5} cy={y} r={3.5} fill="#fff" stroke={AXIS_RED} strokeWidth={LW.mid} />
            <text x={ox - 28.5} y={y + 1} fontSize={FS.normal} textAnchor="middle" fontWeight="bold" fill={AXIS_RED}>{String(i + 1)}</text>
          </g>
        );
      })}
    </g>
  );
}

function NorthArrow({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={5} fill="none" stroke="#000" strokeWidth={LW.mid} />
      <polygon points={`${x},${y - 5} ${x - 2},${y + 3} ${x},${y + 1.5} ${x + 2},${y + 3}`} fill="#000" />
      <text x={x} y={y - 6.5} fontSize={FS.normal} fontWeight="bold" textAnchor="middle">N</text>
    </g>
  );
}

/** Section line A-A (north–south, looking west): dash-dot line, arrows pointing west, letters. */
function SectionLine({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const head = (y: number) => (
    <g>
      <line x1={x} y1={y} x2={x - 6} y2={y} stroke="#000" strokeWidth={LW.cut} />
      <polygon points={`${x - 7.5},${y} ${x - 5},${y - 1.4} ${x - 5},${y + 1.4}`} fill="#000" />
      <text x={x + 1.2} y={y + 1.2} fontSize={FS.title} fontWeight="bold">A</text>
    </g>
  );
  return (
    <g>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke="#000" strokeWidth={LW.mid} strokeDasharray="6 1.5 1 1.5" />
      {head(y1)}{head(y2)}
    </g>
  );
}

function Notes({ x, y, lines, bold = [0] }: { x: number; y: number; lines: string[]; bold?: number[] }) {
  return (
    <g>
      {lines.map((l, i) => (
        <text key={i} x={x} y={y + i * 3.4} fontSize={FS.small} fontWeight={bold.includes(i) ? "bold" : undefined}>{l}</text>
      ))}
    </g>
  );
}

/** 5.33e: the shared-wall note on a multi-module plan (short lines: right column). */
export function sharedNoteRo(offAxis = false): string[] {
  const f = roNum(SHARED_FACE_M * 100, 1);
  return [
    "",
    "Axele trec prin mijlocul stâlpilor 10×10.",
    "Perete comun între module 25 cm (unul singur),",
    `simetric: ${f} panou + finisaj | 10 cadru C24`,
    `| ${f} panou + finisaj; fără placare exterioară.`,
    ...(offAxis ? ["La colțul interior al casei cadrul stă cu 2,5 cm", "lângă mijlocul peretelui, în linie cu fațada."] : []),
    `Pas între module ${roNum(PITCH_M)} m: L = N × ${roNum(PITCH_M)} + ${roNum(WALL_M)} m.`,
  ];
}

/** Lines of at most 62 characters: the column left of the plan. */
function splitNote(t: string): string[] {
  const out = [""];
  for (const w of t.split(" ")) {
    const last = out[out.length - 1];
    if (last && last.length + 1 + w.length > 62) out.push(w);
    else out[out.length - 1] = last ? `${last} ${w}` : w;
  }
  return out;
}

export function FloorPlanSheet({ modules, project, denom, level }: { modules: ModuleConfig[]; project: ProjectData; denom: number; level?: PackageLevel }) {
  const p = (v: number) => paper(v, denom);
  const b = gridBox(modules);
  const cols = b.maxCol - b.minCol + 1, rows = b.maxRow - b.minRow + 1;
  const Wm = spanM(cols), Hm = spanM(rows);
  const W = p(Wm), H = p(Hm);
  const ox = AREA.cx - 25 - W / 2, oy = AREA.cy - 8 - H / 2;
  const sides = planSides(modules);
  const steps = entranceSteps(buildUp(project));
  const stepOut = p(steps.treads.length * steps.depth);
  const doorOn = (s: WallSide) => modules.some((m) => moduleOpenings(m).some((o) => o.side === s && o.kind === "door"));
  const out = (s: WallSide) => (doorOn(s) ? stepOut : 0);
  const chains = {
    north: sideChain(modules, "north"), south: sideChain(modules, "south"),
    west: sideChain(modules, "west"), east: sideChain(modules, "east"),
  };
  const cut = sectionCut(modules);
  const axes = frameLines(modules);
  const t = WALL_M, P = MODULE_EXT_M;
  // Drawn walls only; the numbers are those of the elevations and the section.
  const high = openingSize("window-high", project.heightVariant)!;
  const highWindows = modules.flatMap((m) => {
    const ps = sides.get(`${m.row},${m.col}`)!;
    return moduleOpenings(m).filter((o) => o.high && (ps.ext.includes(o.side) || ps.shared.includes(o.side)))
      .map((o) => ({ m, o, interior: ps.shared.includes(o.side), text: highWindowRo(high) }));
  });
  return (
    <g>
      <HousePlan modules={modules} at={(x, y) => [ox + p(x), oy + p(y)]}
        wallAt={(m, s) => { const o = moduleXY(m, b); return wallFrame(s, ox + p(o.x), oy + p(o.y), p(MODULE_EXT_M), denom); }}
        openings={(m, s) => moduleOpenings(m).filter((o) => o.side === s)} />
      {modules.map((m) => {
        const o = moduleXY(m, b);
        const mx = ox + p(o.x), my = oy + p(o.y);
        // one clear dimension across the room, or one for each part where an inner wall crosses it
        const parts = roomParts(getModuleLayout(m).furniture);
        const spans = (at: "x" | "z", size: "width" | "depth"): [number, number][] =>
          parts && parts[0][at] !== parts[1][at] ? parts.map((r) => [r[at], r[at] + r[size]]) : [[t, P - t]];
        return (
          <g key={`${m.row},${m.col}`}>
            <ModulePlan m={m} mx={mx} my={my} denom={denom} sides={sides.get(`${m.row},${m.col}`)!} steps={steps} />
            {/* Interior clear dimensions (A6). */}
            {spans("x", "width").map(([a, b]) => <DimH key={`h${a}`} x1={mx + p(a)} x2={mx + p(b)} y={my + p(1.86)} cm={Math.round((b - a) * 100)} />)}
            {spans("z", "depth").map(([a, b]) => <DimV key={`v${a}`} x={mx + p(2.6)} y1={my + p(a)} y2={my + p(b)} cm={Math.round((b - a) * 100)} />)}
          </g>
        );
      })}
      <Axes ox={ox} oy={oy} W={W} H={H} lines={axes} denom={denom} />
      {axes.x.slice(1).map((v, i) => <DimH key={`ax${i}`} x1={ox + p(axes.x[i])} x2={ox + p(v)} y={oy - 21} cm={(v - axes.x[i]) * 100} />)}
      {axes.y.slice(1).map((v, i) => <DimV key={`ay${i}`} x={ox - 21} y1={oy + p(axes.y[i])} y2={oy + p(v)} cm={(v - axes.y[i]) * 100} />)}
      {/* Outer chains: openings + overall (A6). */}
      {<Chain pts={chains.north} at={oy - 8} horizontal denom={denom} o={ox} />}
      <DimH clear x1={ox} x2={ox + W} y={oy - 15} cm={Wm * 100} />
      {<Chain pts={chains.south} at={oy + H + out("south") + 8} horizontal denom={denom} o={ox} />}
      <DimH clear x1={ox} x2={ox + W} y={oy + H + out("south") + 15} cm={Wm * 100} />
      {<Chain pts={chains.west} at={ox - 8} horizontal={false} denom={denom} o={oy} />}
      <DimV clear x={ox - 15} y1={oy} y2={oy + H} cm={Hm * 100} />
      {<Chain pts={chains.east} at={ox + W + 9} horizontal={false} denom={denom} o={oy} />}
      <DimV clear x={ox + W + 17} y1={oy} y2={oy + H} cm={Hm * 100} />
      {doorOn("south") && steps.treads.map((lv, i) => (
        <text key={i} x={ox + W + 3} y={oy + H + p((i + 0.6) * steps.depth)} fontSize={FS.small}>{`treaptă ${levelRo(lv)}`}</text>
      ))}
      {doorOn("south") && <text x={ox + W + 2} y={oy + H + stepOut + 4} fontSize={FS.small}>{`teren ${levelRo(buildUp(project).groundLevel)}`}</text>}
      <SectionLine x={ox + p(cut.x)} y1={oy - 6} y2={oy + H + out("south") + 4} />
      {highWindows.map(({ m, o, text, interior }) => {
        const q = moduleXY(m, b);
        return <HighWindowLabel key={`${m.row},${m.col},${o.side}`} o={o} text={text} interior={interior} clearOf={ox + p(cut.x)}
          at={wallFrame(o.side, ox + p(q.x), oy + p(q.y), p(MODULE_EXT_M), denom)} />;
      })}
      <NorthArrow x={AREA.x + AREA.w - 12} y={AREA.y + 14} />
      <Caption x={ox + W / 2} y={oy + H + out("south") + 30} title="PLAN PARTER" scale={`1:${denom}`} />
      <Notes x={AREA.x + 2} y={AREA.y + 140} lines={[
        "Suprafețe",
        `Suprafață construită: ${roNum(project.builtAreaM2)} m²`,
        `Suprafață utilă: ${roNum(project.usableAreaM2)} m²`,
        `Funcțiune: ${project.useRo}`,
        "Cote în cm; ±0,00 = pardoseala finită; mobilierul este orientativ.",
        buildUp(project).sunk
          ? `Modul jos îngropat: teren natural la ${levelRo(buildUp(project).groundLevel)}; fără treaptă, grătar de ${Math.round(SUNK_PLAN.grating * 100)} cm la ușă (A-07).`
          : `Treaptă de intrare: ${steps.risers} contratrepte de ${roNum(steps.riser * 100, 0)} cm (teren ${levelRo(buildUp(project).groundLevel)}).`,
        ...(highWindows.length ? splitNote(`Linie întreruptă = fereastră înaltă, deasupra planului de secțiune: ${highWindowRo(high, " cm")}.`) : []),
        ...(lowHeightWarningRo(project) ? ["", ...splitNote(lowHeightWarningRo(project)!)] : []),
      ]} />
      {/* 1.08: a project of gazebos / terraces only has no wall to describe. */}
      {!hasRooms(modules) ? (
        <Notes x={300} y={AREA.y + 34} bold={[0]} lines={[
          "Structură din lemn, fără pereți",
          ...openModulesShortRo(modules),
          ...(level === "P0" || level === "P1" ? [] : ["Detalii 1:5: planșele A-08 și A-09."]),
          "Alcătuire orientativă (R10), de confirmat de inginer.",
        ]} />
      ) : <Notes x={300} y={AREA.y + 34} bold={[0, 1]} lines={[
        "Perete exterior 25 cm (sandviș)",
        "din exterior spre interior:",
        ...bandLinesRo(wallBandsFit()),
        "panou exterior = șipci + fibră de lemn; cadru C24 10 cm",
        "cu vată minerală; panou interior subțire + finisaj.",
        "Structura: stâlpi 10×10 la colțuri și noduri, cadre cu",
        "laturi 5×10 între stâlpi, montanți 5 și 10 cm pe panouri.",
        ...(level === "P0" || level === "P1" ? [] : ["Detalii 1:5: planșele A-08 și A-09."]),
        "Alcătuire orientativă (R10), de confirmat de inginer.",
        ...(project.timberLinedRo ? ["", "Lambriu interior 12,5 mm în loc de gips-fibră:", ...splitNote(`${project.timberLinedRo.join(", ")}; nu în zona de duș, nici lângă plită sau sobă.`)] : []),
        ...(modules.length > 1 ? sharedNoteRo(sharedOffAxis(modules)) : []),
        ...(hasOpenModules(modules) ? ["", ...openModulesShortRo(modules)] : []),
      ]} />}
    </g>
  );
}
