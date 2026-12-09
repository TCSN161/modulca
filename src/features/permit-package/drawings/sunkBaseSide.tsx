/**
 * 5.28 — the sunk low module base seen from the side (sunkBase.ts, R11 §2):
 * in the section (A-03, cut through the ground) and in the elevations
 * (A-04 / A-05, the part under the natural ground dashed as hidden).
 * Drained gravel dish, perimeter drain, adjustable supports, perforated
 * skirt, base flashing with drip edge, door grating + sill flashing.
 * DOM SVG in paper mm; levels written vs the natural ground (TN).
 */
import { roNum } from "../conformity";
import { SUNK_LEVELS as LV, SUNK_PLAN as PL } from "../sunkBase";
import { paper } from "./geometry";
import { FS, Ground, Hatch, LW } from "./svgKit";
import { Pedestal } from "./supportsSide";

export const STONE_FILL = "#E4DDCB";
export const GRAVEL_FILL = "#F4EEDC";

/** "−0,55 TN" / "+0,10 TN" / "±0,00 TN". */
export const tnRo = (v: number) => `${Math.abs(v) < 0.005 ? "±0,00" : `${v > 0 ? "+" : "−"}${roNum(Math.abs(v))}`} TN`;

/** Level mark with a "TN" value (natural ground reference). */
export function LevelTN({ x, y, value, left = false }: { x: number; y: number; value: number; left?: boolean }) {
  const d = left ? -1 : 1;
  return (
    <g>
      <polygon points={`${x},${y} ${x - 1.3},${y - 1.9} ${x + 1.3},${y - 1.9}`} fill="#000" stroke="#000" strokeWidth={LW.thin} />
      <line x1={x} y1={y - 1.9} x2={x + d * 11} y2={y - 1.9} stroke="#000" strokeWidth={LW.thin} />
      <text x={x + d * 1.5} y={y - 2.5} fontSize={FS.small} textAnchor={left ? "end" : "start"}>{tnRo(value)}</text>
    </g>
  );
}

/** Small pebbles in a rectangle (gravel 16/32), deterministic. */
export function Pebbles({ x, y, w, h, r }: { x: number; y: number; w: number; h: number; r: number }) {
  const out: [number, number][] = [];
  const step = Math.max(r * 3.2, 0.9);
  let row = 0;
  for (let yy = y + step / 2; yy < y + h; yy += step, row++) {
    for (let xx = x + (row % 2 ? step / 2 : step / 4); xx < x + w; xx += step) out.push([xx, yy]);
  }
  return <g>{out.map(([a, b], i) => <circle key={i} cx={a} cy={b} r={r} fill="none" stroke="#777" strokeWidth={0.06} />)}</g>;
}

/**
 * The dish under a run of modules seen from the side.
 * x0 / W: footprint left edge and width (paper mm); yG: natural ground.
 * `cut` = section (solid), else elevation (hidden, dashed). `doors`: grating
 * spans in paper mm (elevation) or "left" (section: the door wall is the left one).
 */
export function SunkBaseSide({ x0, W, yG, denom, cut, supportsX, doors = [], doorLeft = false }: {
  x0: number; W: number; yG: number; denom: number; cut: boolean; supportsX: number[];
  doors?: { x: number; w: number }[]; doorLeft?: boolean;
}) {
  const p = (m: number) => paper(m, denom);
  const y = (tn: number) => yG - p(tn);
  const xa = x0 - p(PL.overhang), xb = x0 + W + p(PL.overhang);
  const yB = y(LV.dishBottom), yS = y(LV.stoneTop), yGr = y(LV.gravelTop), yC = y(LV.cassetteBottom);
  const dash = cut ? undefined : "1.2 0.8";
  const lw = cut ? LW.cut : LW.thin;
  const drainR = p(PL.drainDia / 2);
  const drains = [xa + p(0.15), xb - p(0.15)];
  const sw = p(0.3);
  const supH = yGr - yC;
  const flash = (xFace: number, dir: 1 | -1) => {
    const drip = p(PL.drip);
    return `${xFace + dir * -p(0.005)},${y(0.12)} ${xFace - dir * p(0.008)},${y(0.11)} ${xFace - dir * p(0.008)},${y(LV.cassetteBottom - 0.02)} ${xFace - dir * drip},${y(LV.cassetteBottom - 0.035)}`;
  };
  return (
    <g>
      {/* Hide the module body below the natural ground in elevations. */}
      {!cut && <rect x={xa - p(0.3)} y={yG + 0.2} width={xb - xa + p(0.6)} height={yB - yG + 2} fill="#fff" />}
      {/* Natural ground on both sides; the dish is open between xa and xb. */}
      {cut ? (
        <g>
          <Ground x1={xa - p(0.9)} x2={xa} y={yG} />
          <Ground x1={xb} x2={xb + p(0.9)} y={yG} />
        </g>
      ) : (
        <Ground x1={xa - p(0.3)} x2={xb + p(0.3)} y={yG} />
      )}
      {/* Crushed stone 0/32 (20 cm) and gravel 16/32 (5 cm + strip). */}
      {cut && (
        <g>
          <rect x={xa} y={yS} width={xb - xa} height={yB - yS} fill={STONE_FILL} stroke="none" />
          <Hatch x={xa} y={yS} w={xb - xa} h={yB - yS} step={1.6} />
          <rect x={xa} y={yGr} width={xb - xa} height={yS - yGr} fill={GRAVEL_FILL} stroke="#555" strokeWidth={0.06} />
          <Pebbles x={xa} y={yGr} w={xb - xa} h={yS - yGr} r={Math.max(0.12, p(0.008))} />
        </g>
      )}
      {/* Excavation outline (+ geotextile just inside, dashed) and the metal L edging. */}
      <polyline points={`${xa},${yG} ${xa},${yB} ${xb},${yB} ${xb},${yG}`} fill="none" stroke="#000" strokeWidth={lw} strokeDasharray={dash} />
      {cut && <polyline points={`${xa + 0.35},${yGr} ${xa + 0.35},${yB - 0.35} ${xb - 0.35},${yB - 0.35} ${xb - 0.35},${yGr}`} fill="none" stroke="#2a6" strokeWidth={0.12} strokeDasharray="0.9 0.5" />}
      {[xa, xb].map((x, i) => (
        <rect key={`l${i}`} x={i ? x : x - 0.5} y={yG - 0.4} width={0.5} height={y(LV.gravelTop + 0.02) - yG + 0.4} fill="#555" />
      ))}
      {/* Perimeter drain DN100 in gravel 16/32. */}
      {cut && drains.map((dx, i) => (
        <g key={`d${i}`}>
          <circle cx={dx} cy={y(-0.45)} r={p(0.14)} fill={GRAVEL_FILL} stroke="#555" strokeWidth={0.06} strokeDasharray="0.6 0.4" />
          <circle cx={dx} cy={y(-0.45)} r={drainR} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
        </g>
      ))}
      {!cut && <line x1={xa + p(0.15)} y1={y(-0.45)} x2={xb - p(0.15)} y2={y(-0.45)} stroke="#000" strokeWidth={LW.thin} strokeDasharray="2.4 0.6 0.4 0.6" />}
      {/* Gravel top in elevations (hidden). */}
      {!cut && <line x1={xa} y1={yGr} x2={xb} y2={yGr} stroke="#000" strokeWidth={LW.thin} strokeDasharray={dash} />}
      {/* Adjustable supports on EPDM pads + waterproof strip under the cassette. */}
      {supportsX.map((sx, i) => cut ? (
        <g key={`s${i}`}>
          <Pedestal cx={sx} yG={yGr} yTop={yC + Math.max(0.15, p(0.012))} denom={denom} />
          <rect x={sx - sw / 2} y={yC} width={sw} height={Math.max(0.15, p(0.012))} fill="#222" />
        </g>
      ) : (
        <rect key={`s${i}`} x={sx - sw / 2} y={yC} width={sw} height={supH} fill="none" stroke="#000" strokeWidth={LW.thin} strokeDasharray={dash} />
      ))}
      {/* Perforated skirt on the outline, between the gravel and the cassette. */}
      {[x0 - 0.15, x0 + W + 0.15].map((sx, i) => (
        <line key={`k${i}`} x1={sx} y1={yGr} x2={sx} y2={yC} stroke="#000" strokeWidth={LW.mid} strokeDasharray="0.5 0.4" />
      ))}
      {!cut && <line x1={x0} y1={yC} x2={x0 + W} y2={yC} stroke="#000" strokeWidth={LW.thin} strokeDasharray={dash} />}
      {/* Base flashing (Sockelblech) with drip edge over the cassette edge. */}
      {cut && <polyline points={flash(x0, 1)} fill="none" stroke="#000" strokeWidth={LW.cut} />}
      {cut && <polyline points={flash(x0 + W, -1)} fill="none" stroke="#000" strokeWidth={LW.cut} />}
      {/* Door grating over the gravel strip, ≈ +0,05 TN, + sill flashing. */}
      {cut && doorLeft && (
        <g>
          <rect x={x0 - p(PL.grating) - 0.3} y={y(LV.grating)} width={p(PL.grating)} height={Math.max(0.6, p(0.03))} fill="#9a9a9a" stroke="#000" strokeWidth={LW.mid} />
          {[0.05, PL.grating - 0.05].map((g, i) => (
            <line key={i} x1={x0 - p(PL.grating) - 0.3 + p(g)} y1={y(LV.grating) + p(0.03)} x2={x0 - p(PL.grating) - 0.3 + p(g)} y2={yGr} stroke="#000" strokeWidth={LW.mid} />
          ))}
          <polyline points={`${x0 - p(0.03)},${y(LV.floorTop + 0.01)} ${x0 - p(0.03)},${y(LV.floorTop - 0.005)} ${x0 + p(0.14)},${y(LV.floorTop - 0.005)} ${x0 + p(0.14)},${y(LV.floorTop + 0.015)}`} fill="none" stroke="#000" strokeWidth={LW.cut} />
        </g>
      )}
      {!cut && doors.map((d, i) => (
        <rect key={`g${i}`} x={d.x - p(0.15)} y={y(LV.grating) - Math.max(0.6, p(0.03))} width={d.w + p(0.3)} height={Math.max(0.6, p(0.03))} fill="#9a9a9a" stroke="#000" strokeWidth={LW.mid} />
      ))}
    </g>
  );
}

/** TN levels column next to a section (R11 §2: −0,55 / −0,35 / −0,30 / −0,15 / +0,10 / +2,50). */
export function SunkLevels({ x, yG, denom }: { x: number; yG: number; denom: number }) {
  const y = (tn: number) => yG - paper(tn, denom);
  // The +2,50 TN roof mark is placed by the caller (next to the roof).
  const marks = [LV.floorTop, 0, LV.cassetteBottom, LV.gravelTop, LV.stoneTop, LV.dishBottom];
  // Spread the labels so the close levels (−0,30 / −0,35) stay readable.
  let last = -Infinity;
  return (
    <g>
      {marks.map((v, i) => {
        const yy = y(v);
        const ty = Math.max(yy, last + 3.2);
        last = ty;
        return (
          <g key={i}>
            <line x1={x - 4} y1={yy} x2={x} y2={ty} stroke="#000" strokeWidth={LW.thin} />
            <LevelTN x={x} y={ty} value={v} />
          </g>
        );
      })}
    </g>
  );
}
