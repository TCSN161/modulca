/**
 * 5.30 — A-00 PLAN DE SITUAȚIE (1:200 / 1:500 / 1:1000): plot limits, the
 * existing house, the proposed annex, distances to the limits and to the
 * house, north arrow, access from the street, downpipe discharge on the own
 * plot and, for the sunk low module, the gravel dish and the soakaway
 * (R11 §2 row 4). A small table: plot area, built areas, cumulated annexes
 * (art. 299: ≤ 20 m²) and the checks. Missing data → indicative layout,
 * marked "de completat de beneficiar". DOM SVG in A3 paper mm.
 */
import { ANNEX_MAX_M2, roNum } from "../conformity";
import { ANNEX_NOTIFICATION_MAX_M2 } from "@/features/design/permits/route";
import type { PackageInputs } from "../types";
import {
  DOWNPIPE_MIN_M, MIN_BOUNDARY_M, SOAKAWAY_MIN_M, polygonArea, rayToBoundary, rectGap, siteChecks, siteLayoutFor,
  type Pt, type Rect, type SiteLayout,
} from "../sitePlan";
import { Caption, FS, Hatch, LW } from "./svgKit";

/** Drawing zone left of the table column (paper mm). */
const ZONE = { x: 30, y: 28, w: 225, h: 165 };
const DENOMS = [200, 500, 1000];

function bounds(l: SiteLayout) {
  const pts: Pt[] = [...l.plot, [l.annex.x, l.annex.y], [l.annex.x + l.annex.w, l.annex.y + l.annex.d]];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/** Largest standard scale that fits the plot in the drawing zone. */
export function sitePlanScale(l: SiteLayout): number {
  const b = bounds(l);
  return DENOMS.find((d) => ((b.x1 - b.x0) * 1000) / d <= ZONE.w && ((b.y1 - b.y0) * 1000) / d <= ZONE.h) ?? 2000;
}

const m2 = (v: number) => `${roNum(v)} m²`;

/** Dimension in metres between two paper points (text "4,00"). */
function DimM({ a, b, m, offset = 0 }: { a: Pt; b: Pt; m: number; offset?: number }) {
  const [x1, y1] = a, [x2, y2] = b;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const tick = (x: number, y: number) => <line x1={x - 0.8} y1={y + 0.8} x2={x + 0.8} y2={y - 0.8} stroke="#000" strokeWidth={LW.mid} />;
  // Vertical dimension: text beside the line (start-anchored); horizontal: above it, centred.
  const vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1);
  const tx = vertical ? x1 + 1.2 + offset : (x1 + x2) / 2 + nx * (1.4 + offset);
  const ty = vertical ? (y1 + y2) / 2 + 0.8 : (y1 + y2) / 2 + ny * (1.4 + offset) + 0.8;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#000" strokeWidth={LW.thin} />
      {tick(x1, y1)}{tick(x2, y2)}
      <text x={tx} y={ty} fontSize={FS.small} textAnchor={vertical ? "start" : "middle"} fill={m < MIN_BOUNDARY_M - 1e-9 ? "#B00020" : "#000"}>{roNum(m)}</text>
    </g>
  );
}

function NorthArrow({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill="none" stroke="#000" strokeWidth={LW.mid} />
      <polygon points={`${x},${y - 6} ${x - 2.4},${y + 3.5} ${x},${y + 1.8} ${x + 2.4},${y + 3.5}`} fill="#000" />
      <text x={x} y={y - 7.5} fontSize={FS.normal} fontWeight="bold" textAnchor="middle">N</text>
    </g>
  );
}

function Table({ x, y, rows, w = 113 }: { x: number; y: number; rows: [string, string, boolean?][]; w?: number }) {
  const h = 4.4;
  return (
    <g>
      {rows.map(([k, v, bold], i) => (
        <g key={i}>
          <rect x={x} y={y + i * h} width={w} height={h} fill={bold ? "#EEE" : "#fff"} stroke="#000" strokeWidth={LW.thin} />
          <text x={x + 1.2} y={y + i * h + 3} fontSize={FS.small} fontWeight={bold ? "bold" : undefined}>{k}</text>
          <text x={x + w - 1.2} y={y + i * h + 3} fontSize={FS.small} textAnchor="end" fontWeight={bold ? "bold" : undefined}>{v}</text>
        </g>
      ))}
    </g>
  );
}

const OK = (ok: boolean | null) => (ok === null ? "de verificat" : ok ? "respectat" : "NU respectă");

/**
 * 5.31: `mode="existing"` (P3 U-02) draws the plot and the existing buildings only; P3 tables use the art. 294 limit (50 m²) and POT / CUT.
 * 5.32 (P4): `mode="networks"` (U-03, CATUC Anexa 2 pct. 1.5) draws the connections in principle; the proposed plan gets the D.T.A.C. data (±0,00, heights, Stereo 70).
 */
export function SitePlanSheet({ inp, mode = "proposed" }: { inp: PackageInputs; mode?: "existing" | "proposed" | "networks" }) {
  const existing = mode === "existing";
  const networks = mode === "networks";
  const p4 = inp.level === "P4";
  const p3 = inp.level === "P3" || inp.level === "P4";
  const limitM2 = p3 ? ANNEX_NOTIFICATION_MAX_M2 : ANNEX_MAX_M2;
  const art = p3 ? "art. 294" : "art. 299";
  const l = siteLayoutFor(inp);
  const c = siteChecks(l);
  const denom = sitePlanScale(l);
  const k = 1000 / denom;
  const b = bounds(l);
  const W = (b.x1 - b.x0) * k, H = (b.y1 - b.y0) * k;
  const ox = ZONE.x + (ZONE.w - W) / 2, oy = ZONE.y + (ZONE.h - H) / 2;
  const P = ([x, y]: Pt): Pt => [ox + (x - b.x0) * k, oy + (b.y1 - y) * k];
  const R = (r: Rect) => { const [x, y] = P([r.x, r.y + r.d]); return { x, y, w: r.w * k, h: r.d * k }; };
  const poly = (pts: Pt[]) => pts.map((p) => P(p).map((v) => v.toFixed(2)).join(",")).join(" ");
  const a = l.annex, A = R(a);
  const sch = l.schematic;
  const anySchematic = sch.plot || (sch.annex && mode !== "existing") || sch.house;

  // Distances annex → limit along the 4 axes (from the middle of each annex side).
  const rays: { from: Pt; dir: Pt }[] = [
    { from: [a.x + a.w / 2, a.y + a.d], dir: [0, 1] },
    { from: [a.x + a.w / 2, a.y], dir: [0, -1] },
    { from: [a.x + a.w, a.y + a.d / 2], dir: [1, 0] },
    { from: [a.x, a.y + a.d / 2], dir: [-1, 0] },
  ];
  // A ray that crosses the house is not drawn (the house distance is dimensioned instead).
  const crossesHouse = (from: Pt, dir: Pt, m: number) => {
    const h = l.house;
    if (!h) return false;
    const to: Pt = [from[0] + dir[0] * m, from[1] + dir[1] * m];
    const [x0, x1] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])], [y0, y1] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
    return x1 > h.x && x0 < h.x + h.w && y1 > h.y && y0 < h.y + h.d;
  };
  const dims = rays.map(({ from, dir }) => ({ from, dir, m: rayToBoundary(from, dir[0], dir[1], l.plot) }))
    .filter((r) => Number.isFinite(r.m) && r.m > 0.05 && r.m * k > 4 && !crossesHouse(r.from, r.dir, r.m));
  const hg = l.house ? rectGap(a, l.house) : null;

  // Street band (outside the edge labels) and access arrow at one third of the street side.
  const sx0 = ox, sx1 = ox + W, sy0 = oy, sy1 = oy + H;
  const street = {
    south: { x: sx0, y: sy1 + 6, w: W, h: 7, ax: sx0 + W / 3, ay: sy1 + 6, dx: 0, dy: -1 },
    north: { x: sx0, y: sy0 - 13, w: W, h: 7, ax: sx0 + W / 3, ay: sy0 - 6, dx: 0, dy: 1 },
    west: { x: sx0 - 22, y: sy0, w: 7, h: H, ax: sx0 - 15, ay: sy0 + H / 3, dx: 1, dy: 0 },
    east: { x: sx1 + 15, y: sy0, w: 7, h: H, ax: sx1 + 15, ay: sy0 + H / 3, dx: -1, dy: 0 },
  }[l.streetSide];
  const vertical = l.streetSide === "east" || l.streetSide === "west";
  // Annex label position: right of the plot (past the east edge label / street band), above the annex.
  const lab = { x: Math.min(ox + W + (l.streetSide === "east" ? 26 : 16), 250), y: Math.max(ZONE.y + 4, A.y - 10) };

  const others = inp.site.otherAnnexesM2;
  const annexArea = inp.project.builtAreaM2;
  const cumulated = annexArea + (others ?? 0);
  const houseArea = l.house ? l.house.w * l.house.d : null;
  const plotArea = l.schematic.plot && inp.client.plotAreaM2 ? inp.client.plotAreaM2 : Math.abs(polygonArea(l.plot));
  const built = annexArea + (others ?? 0) + (houseArea ?? 0);
  const measured = c.measured;

  return (
    <g>
      {/* Plot limits (dash-dot) and edge lengths. */}
      <polygon points={poly(l.plot)} fill={sch.plot ? "#FAFAFA" : "#F6F9F2"} stroke="#000" strokeWidth={LW.heavy} strokeDasharray={sch.plot ? "4 2" : "8 1.5 1 1.5"} />
      {l.plot.map((p, i) => {
        const q = l.plot[(i + 1) % l.plot.length];
        const [x1, y1] = P(p), [x2, y2] = P(q);
        const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
        // Paper outline runs clockwise (y down): the outward normal is (−dy, dx).
        const L = Math.hypot(x2 - x1, y2 - y1) || 1;
        const nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
        const off = 3.2 + Math.abs(nx) * 4.5;
        return <text key={i} x={(x1 + x2) / 2 + nx * off} y={(y1 + y2) / 2 + ny * off + 0.8} fontSize={FS.small} textAnchor="middle">{`${roNum(len)} m`}</text>;
      })}

      {/* Street and access. */}
      <rect x={street.x} y={street.y} width={street.w} height={street.h} fill="#EDEDED" stroke="#777" strokeWidth={LW.thin} />
      <text x={street.x + street.w / 2} y={street.y + street.h / 2 + 1} fontSize={FS.small} textAnchor="middle"
        transform={vertical ? `rotate(-90 ${street.x + street.w / 2} ${street.y + street.h / 2})` : undefined}>STRADĂ — ACCES</text>
      <line x1={street.ax} y1={street.ay} x2={street.ax + street.dx * 12} y2={street.ay + street.dy * 12} stroke="#000" strokeWidth={LW.cut} />
      <polygon points={`${street.ax + street.dx * 14},${street.ay + street.dy * 14} ${street.ax + street.dx * 11 - street.dy * 1.5},${street.ay + street.dy * 11 - street.dx * 1.5} ${street.ax + street.dx * 11 + street.dy * 1.5},${street.ay + street.dy * 11 + street.dx * 1.5}`} fill="#000" />
      <text x={street.ax + street.dx * 13 + (vertical ? 0 : 2)} y={street.ay + street.dy * 13 + (vertical ? -2 : 1)} fontSize={FS.small}>acces</text>

      {/* Existing house. */}
      {l.house && (() => {
        const h = R(l.house);
        return (
          <g>
            <rect x={h.x} y={h.y} width={h.w} height={h.h} fill="#fff" stroke="#000" strokeWidth={LW.cut} strokeDasharray={sch.house ? "2 1" : undefined} />
            <Hatch x={h.x} y={h.y} w={h.w} h={h.h} step={1.6} />
            {/* Label inside when the house is wide enough on paper, else beside it (east). */}
            {h.w >= 26 ? (
              <g>
                <rect x={h.x + h.w / 2 - 12} y={h.y + h.h / 2 - 3.2} width={24} height={sch.house ? 8 : 5} fill="#fff" />
                <text x={h.x + h.w / 2} y={h.y + h.h / 2 + 0.2} fontSize={FS.small} fontWeight="bold" textAnchor="middle">LOCUINȚĂ EXISTENTĂ</text>
                {sch.house && <text x={h.x + h.w / 2} y={h.y + h.h / 2 + 3.4} fontSize={FS.small} textAnchor="middle">(poziție indicativă)</text>}
              </g>
            ) : (
              <g>
                <text x={h.x + h.w + 1.5} y={h.y + h.h / 2 + 0.2} fontSize={FS.small} fontWeight="bold">LOCUINȚĂ EXISTENTĂ</text>
                <text x={h.x + h.w + 1.5} y={h.y + h.h / 2 + 3.2} fontSize={FS.small}>{sch.house ? "(poziție indicativă)" : `${roNum(l.house.w)} × ${roNum(l.house.d)} m`}</text>
              </g>
            )}
          </g>
        );
      })()}

      {/* Sunk module: gravel dish, drain outlet, soakaway. */}
      {!existing && l.dish && (() => {
        const d = R(l.dish);
        return <rect x={d.x} y={d.y} width={d.w} height={d.h} fill="#F4EEDC" stroke="#000" strokeWidth={LW.mid} strokeDasharray="2 0.8" />;
      })()}
      {!existing && l.soakaway && (() => {
        const [sx, sy] = P(l.soakaway);
        const ac: Pt = P([a.x + a.w / 2, a.y + a.d / 2]);
        const g = rectGap(a, { x: l.soakaway[0], y: l.soakaway[1], w: 0, d: 0 });
        return (
          <g>
            <line x1={ac[0]} y1={ac[1]} x2={sx} y2={sy} stroke="#000" strokeWidth={LW.mid} strokeDasharray="3 0.8 0.6 0.8" />
            <circle cx={sx} cy={sy} r={Math.max(1.4, 0.5 * k)} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
            <circle cx={sx} cy={sy} r={Math.max(0.6, 0.25 * k)} fill="#000" />
            <DimM a={P(g.from)} b={P(g.to)} m={g.m} offset={2} />
            <text x={sx + 3} y={sy - 2} fontSize={FS.small}>{`puț de infiltrare (≥ ${roNum(SOAKAWAY_MIN_M)} m)`}</text>
          </g>
        );
      })()}

      {/* Proposed annex (not on the existing-situation sheet). */}
      {!existing && (<g>
      <rect x={A.x} y={A.y} width={A.w} height={A.h} fill="#222" stroke="#000" strokeWidth={LW.cut} />
      {/* Annex label outside the plot (east), leader from the annex's north-east corner. */}
      <line x1={A.x + A.w} y1={A.y} x2={lab.x - 1} y2={lab.y} stroke="#000" strokeWidth={LW.thin} />
      <line x1={lab.x - 1} y1={lab.y} x2={lab.x + 30} y2={lab.y} stroke="#000" strokeWidth={LW.thin} />
      <text x={lab.x} y={lab.y - 1} fontSize={FS.normal} fontWeight="bold">ANEXĂ PROPUSĂ</text>
      <text x={lab.x} y={lab.y + 3} fontSize={FS.small}>{`${roNum(a.w)} × ${roNum(a.d)} m, Sc = ${m2(annexArea)}`}</text>
      <text x={lab.x} y={lab.y + 6} fontSize={FS.small}>{`H max ${roNum(inp.project.totalHeightM)} m${l.dish ? ", modul jos îngropat" : ""}`}</text>
      {sch.annex && <text x={lab.x} y={lab.y + 9} fontSize={FS.small} fill="#B00020">poziție indicativă</text>}
      </g>)}

      {/* Downpipes → discharge on the own plot. */}
      {!existing && !networks && l.downpipes.map((p, i) => {
        const top = P([p[0], a.y + a.d]), end = P(p);
        return (
          <g key={i}>
            <circle cx={top[0]} cy={top[1]} r={0.7} fill="#fff" stroke="#000" strokeWidth={LW.thin} />
            <line x1={top[0]} y1={top[1]} x2={end[0]} y2={end[1] - 0.6} stroke="#000" strokeWidth={LW.mid} />
            <polygon points={`${end[0]},${end[1] - 0.8} ${end[0] - 0.8},${end[1] + 0.8} ${end[0] + 0.8},${end[1] + 0.8}`} fill="#000" transform={`rotate(180 ${end[0]} ${end[1]})`} />
          </g>
        );
      })}
      {/* Distances to the limits and to the house. */}
      {!existing && !networks && dims.map((r, i) => {
        const to: Pt = [r.from[0] + r.dir[0] * r.m, r.from[1] + r.dir[1] * r.m];
        return <DimM key={i} a={P(r.from)} b={P(to)} m={r.m} />;
      })}
      {!existing && !networks && hg && hg.m > 0.05 && <DimM a={P(hg.from)} b={P(hg.to)} m={hg.m} offset={1} />}

      {/* 5.32 (P4, U-03): connections in principle — existing service entry to the house, new feeder house → annex. */}
      {networks && (() => {
        const ac = P([a.x + a.w / 2, a.y + a.d / 2]);
        const hc = l.house ? P([l.house.x + l.house.w / 2, l.house.y + l.house.d / 2]) : null;
        return (
          <g>
            {hc && <line x1={street.ax} y1={street.ay} x2={hc[0]} y2={hc[1]} stroke="#555" strokeWidth={LW.mid} strokeDasharray="3 1.5" />}
            {hc && <text x={(street.ax + hc[0]) / 2 + 2} y={(street.ay + hc[1]) / 2} fontSize={FS.small} fill="#555">branșamente existente (din topo)</text>}
            {hc && inp.project.electrical && <line x1={hc[0]} y1={hc[1]} x2={ac[0]} y2={ac[1]} stroke="#B00020" strokeWidth={LW.cut} strokeDasharray="5 1 1 1" />}
            {hc && inp.project.electrical && <text x={(hc[0] + ac[0]) / 2 + 2} y={(hc[1] + ac[1]) / 2 - 1.5} fontSize={FS.small} fill="#B00020">racord electric nou (IE-01)</text>}
          </g>
        );
      })()}

      <NorthArrow x={ZONE.x + ZONE.w + 4} y={ZONE.y + 4} />
      <Caption x={ZONE.x + ZONE.w / 2} y={Math.min(212, Math.max(oy + H + 18, ZONE.y + ZONE.h + 6))} title={existing ? "PLAN DE SITUAȚIE EXISTENT" : networks ? "PLAN BRANȘAMENTE ȘI RACORDURI (DE PRINCIPIU)" : p3 ? "PLAN DE SITUAȚIE PROPUS" : "PLAN DE SITUAȚIE"} scale={`1:${denom}`} />

      {anySchematic && (
        <g>
          <rect x={22} y={14.5} width={233} height={7.5} fill="#fff" stroke="#B00020" strokeWidth={LW.mid} />
          <text x={24} y={19.6} fontSize={FS.normal} fontWeight="bold" fill="#B00020">
            {`INDICATIV — de completat de beneficiar: ${[sch.plot && "forma terenului", sch.house && "poziția locuinței", sch.annex && !existing && "poziția anexei"].filter(Boolean).join(", ")}`}
          </text>
        </g>
      )}

      {/* Right column: areas table, checks, legend. */}
      <text x={292} y={24} fontSize={FS.normal} fontWeight="bold">Bilanț teritorial</text>
      <Table x={292} y={26} rows={[
        ["Suprafața terenului", sch.plot && !inp.client.plotAreaM2 ? "de completat" : m2(plotArea)],
        ["Locuință existentă (Sc)", houseArea !== null && !sch.house ? m2(houseArea) : "de completat"],
        ["Anexe existente (Sc)", others === undefined ? "de declarat" : m2(others)],
        ...(existing ? [] : [["Anexă propusă (Sc)", m2(annexArea)] as [string, string]]),
        ...(existing ? [] : [p4 ? ["Total anexe (Sc)", m2(cumulated), true] as [string, string, boolean] : [`Total anexe (${art}: ≤ ${limitM2} m²)`, `${m2(cumulated)} ${cumulated <= limitM2 ? "(da)" : "(NU)"}`, true] as [string, string, boolean]]),
        ...(p3 ? potCut(existing, houseArea !== null && !sch.house && !sch.plot ? plotArea : null, (houseArea ?? 0) + (others ?? 0), annexArea)
          : [["POT rezultat (informativ)", houseArea !== null && !sch.house && !sch.plot ? `${roNum((built / plotArea) * 100, 1)} %` : "—"] as [string, string]]),
      ]} />
      {!existing && <text x={292} y={p3 ? 62 : 58} fontSize={FS.normal} fontWeight="bold">Verificări</text>}
      {!existing && <Table x={292} y={p3 ? 64 : 60} rows={[
        [`Anexă – limite ≥ ${roNum(MIN_BOUNDARY_M)} m: ${roNum(c.boundaryM)} m`, measured ? OK(c.boundaryM >= MIN_BOUNDARY_M - 1e-9) : "de verificat"],
        [`Anexă – locuință: ${c.houseM !== null ? `${roNum(c.houseM)} m` : "—"}`, c.houseM !== null && measured && !sch.house ? "informativ" : "de completat"],
        [`Burlan – limită ≥ ${roNum(DOWNPIPE_MIN_M)} m: ${roNum(c.downpipeM)} m`, measured ? OK(c.downpipeM >= DOWNPIPE_MIN_M - 1e-9) : "de verificat"],
        ...(c.soakawayM !== null ? [[`Puț infiltrare – anexă ≥ ${roNum(SOAKAWAY_MIN_M)} m: ${roNum(c.soakawayM)} m`, OK(c.soakawayM >= SOAKAWAY_MIN_M - 1e-9)] as [string, string]] : []),
      ]} />}
      <text x={292} y={84} fontSize={FS.normal} fontWeight="bold">Legendă</text>
      <g>
        <line x1={292} y1={89} x2={304} y2={89} stroke="#000" strokeWidth={LW.heavy} strokeDasharray="8 1.5 1 1.5" />
        <text x={307} y={90} fontSize={FS.small}>limita de proprietate</text>
        <rect x={292} y={92.5} width={12} height={4} fill="#222" />
        <text x={307} y={95.5} fontSize={FS.small}>anexa propusă (modul prefabricat din lemn)</text>
        <rect x={292} y={98.5} width={12} height={4} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
        <Hatch x={292} y={98.5} w={12} h={4} step={1.6} />
        <text x={307} y={101.5} fontSize={FS.small}>construcții existente</text>
        <line x1={292} y1={106} x2={304} y2={106} stroke="#000" strokeWidth={LW.mid} />
        <polygon points="304,106 302.4,105.2 302.4,106.8" fill="#000" />
        <text x={307} y={107} fontSize={FS.small}>burlan → descărcare ape pluviale</text>
        {l.dish && (
          <g>
            <rect x={292} y={110} width={12} height={4} fill="#F4EEDC" stroke="#000" strokeWidth={LW.mid} strokeDasharray="2 0.8" />
            <text x={307} y={113} fontSize={FS.small}>cuvă de pietriș (amprentă + 60 cm), dren DN100</text>
            <circle cx={298} cy={118} r={1.6} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
            <text x={307} y={119} fontSize={FS.small}>puț de infiltrare / ieșire dren (R11)</text>
          </g>
        )}
      </g>
      <g>
        {[
          "Note",
          "Cote în metri. Forma și dimensiunile terenului: după planul cadastral",
          "(extras de carte funciară); de verificat la fața locului.",
          `Distanța minimă adoptată față de limite: ${roNum(MIN_BOUNDARY_M)} m (Codul civil art. 612:`,
          "minimum 0,60 m; art. 615: vederi directe 2,00 m). PUG / RLU poate cere mai mult.",
          "Apele pluviale se descarcă pe terenul propriu (Codul civil art. 611).",
          p4 ? "Anexa: lemn, parter; fundație conform A-02 (autorizație de construire, Anexa 2)." : p3 ? "Anexa: lemn, parter; fundație conform A-02 (CATUC art. 294 alin. 2 lit. a pct. i)." : "Anexa: provizorie, demontabilă, fără fundație (CATUC art. 299 alin. 2 lit. c).",
          ...(p4 ? ["Se trece pe ridicarea topo în Stereo 70 vizată OCPI (Anexa 2 pct. 1.2–1.3)."] : p3 ? ["Plan cadastral / topografic: de atașat de beneficiar (OCPI); cote teren de verificat."] : []),
          ...(networks ? ["Trasee de principiu; poziția exactă a rețelelor, căminelor și firidelor", "se preia din ridicarea topo și din avizele operatorilor."] : []),
          ...(l.dish ? ["Dren cu pantă ≥ 1:50 spre puțul de infiltrare sau spre aer liber (A-07)."] : []),
        ].map((t, i) => (
          <text key={i} x={292} y={(l.dish ? 128 : 116) + i * 3.6} fontSize={FS.small} fontWeight={i === 0 ? "bold" : undefined}>{t}</text>
        ))}
      </g>
      {p4 && !existing && !networks && (
        <g>
          <text x={292} y={l.dish ? 168 : 158} fontSize={FS.normal} fontWeight="bold">Date D.T.A.C. (Anexa 2 pct. 1.3)</text>
          <Table x={292} y={l.dish ? 170 : 160} rows={[
            ["Regim de înălțime existent / propus", "locuință …… / anexă P"],
            ["H max anexă (cornișă = coamă, acoperiș plat)", `${roNum(inp.project.totalHeightM)} m`],
            ["Cota ±0,00 = pardoseala anexei", "……… m (cotă absolută, topo)"],
            ["Cote teren natural / amenajat", "……… / ……… (topo)"],
            ["Coordonate Stereo 70 ale colțurilor", "din ridicarea topo vizată OCPI"],
          ]} />
        </g>
      )}
    </g>
  );
}

/** 5.31 (P3): POT / CUT existing and proposed (the house counted as ground floor only — the architect corrects). */
function potCut(existingOnly: boolean, plot: number | null, existingM2: number, annexM2: number): [string, string][] {
  const pot = (a: number) => (plot ? `${roNum((a / plot) * 100, 1)} %` : "—");
  const cut = (a: number) => (plot ? roNum(a / plot, 3) : "—");
  return existingOnly
    ? [["POT existent", pot(existingM2)], ["CUT existent", cut(existingM2)]]
    : [["POT existent / propus", `${pot(existingM2)} / ${pot(existingM2 + annexM2)}`], ["CUT existent / propus", `${cut(existingM2)} / ${cut(existingM2 + annexM2)}`]];
}
