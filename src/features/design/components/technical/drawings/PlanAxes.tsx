/** Axes of a plan (1.09): a bubble and a dash-dot line through the middle of every post, both ways, and the distances between them. */
import { DIM_HALO } from "./dimensionText";
import type { Axis } from "./TimberPlan";

/** Axes of a coloured plan. */
export const AXIS_RED = "#C0391F";

/** Bubbles above and to the left of the plan; the lines run across it, through the posts. */
export function PlanAxes({ axes, x, y, w, h, pxPerM, top, left, r = 10, color = "#000" }: {
  axes: { x: Axis[]; y: Axis[] };
  /** The drawing on the sheet, px. */
  x: number; y: number; w: number; h: number; pxPerM: number;
  /** Distance of the bubble centres from the plan, px. */
  top: number; left: number; r?: number;
  /** Red on a coloured plan, so an axis is never read as a wall or a dimension. */
  color?: string;
}) {
  const line = { stroke: color, strokeWidth: color === "#000" ? 0.35 : 0.6, strokeDasharray: "9,2.5,1.5,2.5" };
  const bubble = (cx: number, cy: number, label: string) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={color} strokeWidth="0.7" />
      <text x={cx} y={cy + 4} fontSize="11" fontWeight="bold" textAnchor="middle" fill={color}>{label}</text>
    </g>
  );
  return (
    <g data-testid="axes">
      {axes.x.map((a) => {
        const v = x + a.m * pxPerM;
        return <g key={a.label} data-axis={a.label}><line x1={v} y1={y - top + r} x2={v} y2={y + h + 10} {...line} />{bubble(v, y - top, a.label)}</g>;
      })}
      {axes.y.map((a) => {
        const v = y + a.m * pxPerM;
        return <g key={a.label} data-axis={a.label}><line x1={x - left + r} y1={v} x2={x + w + 10} y2={v} {...line} />{bubble(x - left, v, a.label)}</g>;
      })}
    </g>
  );
}

/** Dimension chain outer face | axis | … | outer face, mm. `stops` in metres. */
export function AxisChain({ stops, at, from, pxPerM, vertical, size = 7 }: {
  stops: number[]; /** Line position across, px. */ at: number; /** Start of the plan along the chain, px. */ from: number; pxPerM: number; vertical?: boolean; size?: number;
}) {
  const p = stops.map((s) => from + s * pxPerM);
  return (
    <g data-testid="axis-chain">
      <line x1={vertical ? at : p[0]} y1={vertical ? p[0] : at} x2={vertical ? at : p[p.length - 1]} y2={vertical ? p[p.length - 1] : at} stroke="#000" strokeWidth="0.3" />
      {p.map((v, i) => {
        const [cx, cy] = vertical ? [at, v] : [v, at];
        return <line key={i} x1={cx - 2} y1={cy - 2} x2={cx + 2} y2={cy + 2} stroke="#000" strokeWidth="0.3" />;
      })}
      {p.slice(1).map((v, i) => {
        const mid = (p[i] + v) / 2, mm = Math.round((stops[i + 1] - stops[i]) * 1000);
        const [tx, ty] = vertical ? [at - 3, mid] : [mid, at - 3];
        return <text key={i} x={tx} y={ty} fontSize={size} textAnchor="middle" fill="#555" {...DIM_HALO} transform={vertical ? `rotate(-90, ${tx}, ${ty})` : undefined}>{mm}</text>;
      })}
    </g>
  );
}
