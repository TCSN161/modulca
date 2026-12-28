/**
 * 1.09 (Costin, 24 Dec 2026): the walls of the on-screen plans, drawn as they
 * are built and not as black bands: 10 × 10 posts at the corners, the 5 × 10
 * sides of each frame against them, the face-panel uprights and every layer
 * of the 25 cm wall. It is the drawing of the A-01 sheet of the permit
 * package (permit-package/drawings/structure.tsx), scaled to the screen, so
 * the two can never show different walls. Orientative, for the engineer.
 */
import { gridBox, moduleXY } from "@/features/permit-package/drawings/geometry";
import { moduleOpenings, OpeningSymbol, wallFrame, type PlanOpening } from "@/features/permit-package/drawings/planFloor";
import { planSides, type PlanSides } from "@/features/permit-package/drawings/sharedPlan";
import { frameLines, HousePlan } from "@/features/permit-package/drawings/structure";
import { cellKey } from "../../../houseWalls";
import { MODULE_EXTERIOR_M, MODULE_WALL_M } from "../../../specs/moduleSpec";
import type { ModuleConfig, WallSide } from "../../../store";
import type { Rect } from "./planLabels";
import { isUncovered } from "../../../terraceRoof";

/** The package draws its plan at 1:25 in paper mm: 40 mm per metre. Its line weights go with it. */
const DENOM = 25;
const MM = 1000 / DENOM;
const HIGH_WINDOW_M = 0.6; // A2: small high window
const SIDES: WallSide[] = ["north", "south", "east", "west"];

/** The opening built in one wall, from the resolved wall type (a shared wall: its owner's). */
export function planOpening(m: ModuleConfig, side: WallSide, ps: PlanSides): PlanOpening | null {
  const type = ps.walls[side].type;
  if (type !== "door" && type !== "window" && type !== "window-high") return null;
  const kind = type === "door" ? "door" : "window";
  const o = moduleOpenings({ ...m, wallConfigs: { ...m.wallConfigs, [side]: kind } }).find((x) => x.side === side)!;
  return type === "window-high" ? { ...o, w: HIGH_WINDOW_M, a: (MODULE_EXTERIOR_M - HIGH_WINDOW_M) / 2 } : o;
}

/** "shared" on a side = no wall there, as "none" (sharedWalls.ts reads both as open). */
export const openJoints = (m: ModuleConfig): ModuleConfig => ({
  ...m,
  wallConfigs: Object.fromEntries(SIDES.map((s) => {
    const t = m.wallConfigs?.[s] ?? "solid";
    return [s, t === "shared" ? "none" : t];
  })) as unknown as ModuleConfig["wallConfigs"],
});

export default function TimberPlan({ modules, x, y, pxPerM, only }: {
  /** The whole house, doors resolved (houseDoors.ts withHouseDoors). */
  modules: ModuleConfig[];
  /** Outer north-west corner of the house (`only`: of that module), px. */
  x: number; y: number; pxPerM: number;
  /** Show this one module of the house: its own box, with the walls it shares. */
  only?: { row: number; col: number };
}) {
  // a deck without a roof has nothing standing at the height of the cut
  const built = modules.filter((m) => !isUncovered(m)).map(openJoints);
  if (!built.length) return null;
  const b = gridBox(built), sides = planSides(built);
  const origin = moduleXY(only ? { row: only.row, col: only.col } : gridOrigin(modules), b);
  const P = MODULE_EXTERIOR_M * MM;
  const onlyKey = only && cellKey(only.row, only.col);
  const wallAt = (m: ModuleConfig, side: WallSide) => {
    const o = moduleXY(m, b);
    return wallFrame(side, o.x * MM, o.y * MM, P, DENOM);
  };
  const openings = built.flatMap((m) => {
    const ps = sides.get(cellKey(m.row, m.col))!;
    return [...ps.ext, ...ps.shared].flatMap((side) => {
      const n = ps.walls[side].neighbour;
      if (onlyKey && cellKey(m.row, m.col) !== onlyKey && !(ps.shared.includes(side) && n && cellKey(n.row, n.col) === onlyKey)) return [];
      const o = planOpening(m, side, ps);
      return o ? [{ m, side, o, interior: ps.shared.includes(side) }] : [];
    });
  });
  const clip = onlyKey && `timber-clip-${only.row}-${only.col}`;
  const line = 0.01 * MM;
  return (
    <g data-testid="timber-plan" transform={`translate(${x} ${y}) scale(${pxPerM / MM}) translate(${-origin.x * MM} ${-origin.y * MM})`}>
      {clip && (
        <clipPath id={clip}>
          <rect x={origin.x * MM - line} y={origin.y * MM - line} width={P + 2 * line} height={P + 2 * line} />
        </clipPath>
      )}
      <g clipPath={clip ? `url(#${clip})` : undefined}>
        <HousePlan modules={built} at={(a, d) => [a * MM, d * MM]} wallAt={wallAt}
          openings={(m, side) => {
            const o = planOpening(m, side, sides.get(cellKey(m.row, m.col))!);
            return o ? [o] : [];
          }} />
      </g>
      {openings.map(({ m, side, o, interior }) => (
        <g key={`${m.row},${m.col},${side}`} data-opening={o.kind}>
          <OpeningSymbol o={o} at={wallAt(m, side)} interior={interior} />
        </g>
      ))}
    </g>
  );
}

export interface Axis { label: string; m: number }

/**
 * Structural axes, through the middle of the 10 × 10 posts (Costin, 26 Dec
 * 2026): letters west → east, numbers north → south, m from the house's outer
 * north-west corner. A deck without a roof has no posts, so no axis.
 */
export function structuralAxes(modules: ModuleConfig[]): { x: Axis[]; y: Axis[] } {
  const built = modules.filter((m) => !isUncovered(m)).map(openJoints);
  if (!built.length) return { x: [], y: [] };
  const o = moduleXY(gridOrigin(built), gridBox(modules)), lines = frameLines(built);
  const at = (v: number) => Math.round(v * 1000) / 1000;
  return {
    x: lines.x.map((v, i) => ({ label: String.fromCharCode(65 + i), m: at(v + o.x) })),
    y: lines.y.map((v, i) => ({ label: String(i + 1), m: at(v + o.y) })),
  };
}

/** Floor swept by every inward or outward door leaf, m from the house's outer north-west corner: a room name stays off it. */
export function doorSwings(modules: ModuleConfig[]): Rect[] {
  const built = modules.filter((m) => !isUncovered(m)).map(openJoints);
  if (!built.length) return [];
  const sides = planSides(built), origin = gridBox(modules);
  return built.flatMap((m) => {
    const ps = sides.get(cellKey(m.row, m.col))!, c = moduleXY(m, origin);
    return [...ps.ext, ...ps.shared].flatMap((side) => {
      const o = planOpening(m, side, ps);
      if (o?.kind !== "door") return [];
      const at = wallFrame(side, c.x * MM, c.y * MM, MODULE_EXTERIOR_M * MM, DENOM);
      const [p, q] = [at(o.a, 0), at(o.a + o.w, o.inward ? MODULE_WALL_M + o.w : -o.w)].map(([a, d]) => [a / MM, d / MM]);
      return [{ x: Math.min(p[0], q[0]), y: Math.min(p[1], q[1]), w: Math.abs(p[0] - q[0]), h: Math.abs(p[1] - q[1]) }];
    });
  });
}

const gridOrigin = (modules: ModuleConfig[]) => {
  const b = gridBox(modules);
  return { row: b.minRow, col: b.minCol };
};
