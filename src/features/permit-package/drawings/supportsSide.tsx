/** Supports seen from the side (section, elevations): pads, screw piles or the raft. */
import { paper, type BuildUp } from "./geometry";
import type { SheetProps } from "./planSheets";
import { Hatch, LW } from "./svgKit";

/** Supports under a run of `n` modules, seen from the side. */
export function SupportsSide({ x, yG, n, bu, denom, f }: { x: number; yG: number; n: number; bu: BuildUp; denom: number; f: SheetProps["project"]["foundation"] }) {
  const p = (m: number) => paper(m, denom);
  if (f === "concrete") {
    return <g><rect x={x - p(0.1)} y={yG - p(bu.groundGap)} width={p(n * 3 + 0.2)} height={p(bu.groundGap) + p(0.15)} fill="#fff" stroke="#000" strokeWidth={LW.mid} /><Hatch x={x - p(0.1)} y={yG - p(bu.groundGap)} w={p(n * 3 + 0.2)} h={p(bu.groundGap) + p(0.15)} step={1.2} /></g>;
  }
  const xs: number[] = [];
  for (let i = 0; i < n; i++) for (const d of [0.2, 1.5, 2.8]) xs.push(i * 3 + d);
  return (
    <g>
      {xs.map((sx, i) => f === "pads" ? (
        <rect key={i} x={x + p(sx - 0.2)} y={yG - p(0.1)} width={p(0.4)} height={p(0.1)} fill="#ccc" stroke="#000" strokeWidth={LW.mid} />
      ) : (
        <g key={i}>
          <rect x={x + p(sx - 0.075)} y={yG - p(bu.groundGap)} width={p(0.15)} height={p(0.01) + 0.3} fill="#000" />
          <line x1={x + p(sx)} y1={yG - p(bu.groundGap)} x2={x + p(sx)} y2={yG + p(1.2)} stroke="#000" strokeWidth={LW.mid} />
        </g>
      ))}
    </g>
  );
}
