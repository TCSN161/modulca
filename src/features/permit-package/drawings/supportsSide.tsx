/**
 * Supports seen from the side (section, elevations): adjustable pedestals,
 * screw piles or the raft. 5.28 (MAIN / Costin): the supports fill the whole
 * gap ground → underside of the floor cassette (no floating module), and the
 * P2 "pads" variant is drawn as an adjustable pedestal on a DPC / EPDM pad,
 * not as a concrete block (no hatch).
 */
import { paper, spanM, supportLine, type BuildUp } from "./geometry";
import type { SheetProps } from "./planSheets";
import { Hatch, LW } from "./svgKit";

/** Adjustable pedestal from the ground (yG) up to the cassette underside (yTop): DPC pad, foot, threaded stem, head plate. */
export function Pedestal({ cx, yG, yTop, denom }: { cx: number; yG: number; yTop: number; denom: number }) {
  const p = (m: number) => paper(m, denom);
  const foot = p(0.3), head = p(0.2), stem = p(0.06), plate = Math.max(0.35, p(0.02));
  return (
    <g>
      <rect x={cx - foot / 2 - p(0.02)} y={yG - Math.max(0.2, p(0.008))} width={foot + p(0.04)} height={Math.max(0.2, p(0.008))} fill="#222" />
      <polygon points={`${cx - foot / 2},${yG - Math.max(0.2, p(0.008))} ${cx + foot / 2},${yG - Math.max(0.2, p(0.008))} ${cx + stem},${yG - p(0.05)} ${cx - stem},${yG - p(0.05)}`} fill="#d9d9d9" stroke="#000" strokeWidth={LW.mid} />
      <rect x={cx - stem / 2} y={yTop + plate} width={stem} height={Math.max(0, yG - p(0.05) - yTop - plate)} fill="#ececec" stroke="#000" strokeWidth={LW.mid} />
      <rect x={cx - head / 2} y={yTop} width={head} height={plate} fill="#d9d9d9" stroke="#000" strokeWidth={LW.mid} />
    </g>
  );
}

/** Supports under a run of `n` modules, seen from the side (5.33e: on the 2.75 m pitch, one line under each shared wall). */
export function SupportsSide({ x, yG, n, bu, denom, f }: { x: number; yG: number; n: number; bu: BuildUp; denom: number; f: SheetProps["project"]["foundation"] }) {
  const p = (m: number) => paper(m, denom);
  if (f === "concrete") {
    return <g><rect x={x - p(0.1)} y={yG - p(bu.groundGap)} width={p(spanM(n) + 0.2)} height={p(bu.groundGap) + p(0.15)} fill="#fff" stroke="#000" strokeWidth={LW.mid} /><Hatch x={x - p(0.1)} y={yG - p(bu.groundGap)} w={p(spanM(n) + 0.2)} h={p(bu.groundGap) + p(0.15)} step={1.2} /></g>;
  }
  const xs = supportLine(n);
  return (
    <g>
      {xs.map((sx, i) => f === "pads" ? (
        <Pedestal key={i} cx={x + p(sx)} yG={yG} yTop={yG - p(bu.groundGap)} denom={denom} />
      ) : (
        <g key={i}>
          <rect x={x + p(sx - 0.075)} y={yG - p(bu.groundGap)} width={p(0.15)} height={p(0.01) + 0.3} fill="#000" />
          <line x1={x + p(sx)} y1={yG - p(bu.groundGap)} x2={x + p(sx)} y2={yG + p(1.2)} stroke="#000" strokeWidth={LW.mid} />
        </g>
      ))}
    </g>
  );
}
