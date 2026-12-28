/**
 * A whole house in plan with real furniture symbols, in two looks:
 *  - "line": technical, with timber walls, axes and dimensions. `ink` "material" (screen, PDF, colour
 *    print) keeps the wood coloured and the axes red; "grey" is the same drawing for a black and white print;
 *  - "color": for the site and presentations, wood floor, shadows, garden, people.
 */
import { gridBox, moduleXY } from "@/features/permit-package/drawings/geometry";
import { OpeningSymbol, wallFrame } from "@/features/permit-package/drawings/planFloor";
import { planSides } from "@/features/permit-package/drawings/sharedPlan";
import { MODULE_TYPES } from "@/shared/types";
import { applyOverride } from "../../rules/adapt";
import { getModuleLayout } from "../../layoutRotation";
import { roomParts } from "../../halfBathLayouts";
import { withHouseDoors } from "../../houseDoors";
import { cellKey } from "../../houseWalls";
import { moduleOrigin, ROOM_INTERIOR_M } from "../../sharedWalls";
import type { ModuleConfig } from "../../store";
import { AXIS_RED, AxisChain, PlanAxes } from "../technical/drawings/PlanAxes";
import { freeSpot, type Rect } from "../technical/drawings/planLabels";
import TimberPlan, { doorSwings, openJoints, planOpening, structuralAxes } from "../technical/drawings/TimberPlan";
import { conifer, grass, hedge, tree, walker } from "./nature";
import { Pen, seeded, type PlanLook } from "./pen";
import PlanFurnitureSymbols from "./PlanFurnitureSymbols";

/** The two rooms of a split module (a bathroom with its own hall), else null. */
const splitOf = (m: ModuleConfig) => roomParts(getModuleLayout(m).furniture);

const PX = 100; // px per metre: 1 px = 1 cm, the unit of the symbols
const WALL = 25;
const MARGIN = { line: 130, color: 260 };

function Floor({ x, y, w, h, wet }: { x: number; y: number; w: number; h: number; wet: boolean }) {
  const rnd = seeded(Math.round(x + y) + 7), out = [];
  if (wet) {
    out.push(<rect key="b" x={x} y={y} width={w} height={h} fill="#DDE1E0" />);
    for (let i = 30; i < w; i += 30) out.push(<path key={`v${i}`} d={`M${x + i} ${y}v${h}`} stroke="#fff" strokeWidth="1" />);
    for (let i = 30; i < h; i += 30) out.push(<path key={`h${i}`} d={`M${x} ${y + i}h${w}`} stroke="#fff" strokeWidth="1" />);
  } else {
    const tones = ["#E7D3B3", "#E2CBA8", "#EBD9BC", "#DEC6A1"];
    for (let r = 0; r * 14 < h; r++) for (let c = -rnd() * 110; c < w; c += 120) {
      const x0 = Math.max(0, c), x1 = Math.min(w, c + 120);
      if (x1 > x0) out.push(<rect key={`${r}-${c}`} x={x + x0} y={y + r * 14} width={x1 - x0} height={Math.min(14, h - r * 14)} fill={tones[Math.floor(rnd() * 4)]} stroke="#CDB38C" strokeWidth="0.4" />);
    }
  }
  return <g>{out}</g>;
}

export default function PlanPicture({ modules: raw, look, ink = "material", title, tx = (s) => s }: { modules: ModuleConfig[]; look: PlanLook; ink?: "material" | "grey"; title?: string; tx?: (s: string) => string }) {
  const modules = withHouseDoors(raw), built = modules.map(openJoints);
  const minRow = Math.min(...modules.map((m) => m.row)), minCol = Math.min(...modules.map((m) => m.col));
  const at = (m: ModuleConfig) => { const o = moduleOrigin(m.row - minRow, m.col - minCol); return { x: o.x * PX, y: o.z * PX }; };
  const W = Math.max(...modules.map((m) => at(m).x)) + 300, H = Math.max(...modules.map((m) => at(m).y)) + 300;
  const M = MARGIN[look], color = look === "color";
  const vw = W + 2 * M, vh = color ? H + 2 * M : H + M + 100; // line: scale bar under the plan
  const axes = structuralAxes(modules), swings = doorSwings(modules).map((r) => ({ x: r.x * PX, y: r.y * PX, w: r.w * PX, h: r.h * PX }));
  const sides = planSides(built), box = gridBox(built);
  // walls + openings of the coloured plan, from the same data as the technical one
  const parts = built.flatMap((m) => {
    const ps = sides.get(cellKey(m.row, m.col))!, o = moduleXY(m, box);
    return [...ps.ext, ...ps.shared].map((side) => ({
      key: `${m.row},${m.col},${side}`, side, x: at(m).x, y: at(m).y, opening: planOpening(m, side, ps), interior: ps.shared.includes(side),
      frame: wallFrame(side, o.x * 40, o.y * 40, 120, 25),
    }));
  });
  const front = parts.find((p) => p.opening?.kind === "door" && !p.interior);
  const o0 = moduleXY({ row: minRow, col: minCol }, box);
  const door = front && (() => {
    const [a, d] = front.frame(front.opening!.a + front.opening!.w / 2, 0);
    return { x: (a / 40 - o0.x) * PX, y: (d / 40 - o0.y) * PX, side: front.side };
  })();
  const path = door && { north: [door.x - 60, -M, 120, M + door.y], south: [door.x - 60, door.y, 120, H + M - door.y], west: [-M, door.y - 60, M + door.x, 120], east: [door.x, door.y - 60, W + M - door.x, 120] }[door.side];
  const onPath = (x: number, y: number, r: number) => !!path && x + r > path[0] && x - r < path[0] + path[2] && y + r > path[1] && y - r < path[1] + path[3];
  const inHouse = (x: number, y: number, r: number) => modules.some((m) => { const c = at(m); return x + r > c.x && x - r < c.x + 300 && y + r > c.y && y - r < c.y + 300; });

  const garden = () => {
    const rnd = seeded(11), p = new Pen(look);
    for (let i = 0; i < 260; i++) { const x = -M + rnd() * vw, y = -M + rnd() * vh; if (!onPath(x, y, 6)) p.path(`M${x.toFixed(0)} ${y.toFixed(0)}l-2 -5m3 5l2 -6`, null, 3); }
    const placed: { x: number; y: number; r: number }[] = [];
    const place = (x: number, y: number, r: number, draw: () => void) => {
      if (onPath(x, y, r + 8) || inHouse(x, y, r + 12) || placed.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + r) * 0.92)) return;
      placed.push({ x, y, r }); draw();
    };
    const b = new Pen(look);
    const spots: [number, number, number][] = [[-M + 95, -M + 100, 105], [W + M - 100, -M + 105, 112], [-M + 90, H + M - 100, 98], [W + M - 95, H + M - 100, 108], [W * 0.5, -M + 85, 78], [W * 0.5, H + M - 85, 84], [-M + 85, H * 0.5, 80], [W + M - 85, H * 0.5, 82], [W - 90, H - 90, 100]];
    spots.forEach(([x, y, r], i) => place(x, y, r, () => (i % 4 === 2 ? conifer(b, x, y, r, i + 3) : tree(b, x, y, r, i + 5))));
    for (let x = 30; x < W; x += 62) for (const y of [-42, H + 42]) place(x, y, 24, () => (x % 124 < 62 ? hedge(b, x, y, 1, 24, x) : grass(b, x, y, 24, x + 1)));
    return <><g>{p.out}</g>{path && <g>
      <rect x={path[0]} y={path[1]} width={path[2]} height={path[3]} fill="#D8D0C2" stroke="#B5AB9A" strokeWidth="1" />
      {Array.from({ length: Math.floor(Math.max(path[2], path[3]) / 45) }, (_, i) => path[2] > path[3]
        ? <path key={i} d={`M${path[0] + (i + 1) * 45} ${path[1]}v${path[3]}`} stroke="#B5AB9A" strokeWidth="1" /> : <path key={i} d={`M${path[0]} ${path[1] + (i + 1) * 45}h${path[2]}`} stroke="#B5AB9A" strokeWidth="1" />)}
    </g>}<g filter="url(#plan-tree-shadow)">{b.out}</g></>;
  };
  const person = () => {
    if (!path || !door) return null;
    const p = new Pen(look); walker(p);
    const turn = { north: 180, south: 0, west: 90, east: 270 }[door.side];
    const [dx, dy] = { north: [0, -150], south: [0, 150], west: [-150, 0], east: [150, 0] }[door.side];
    return <g transform={`translate(${door.x + dx} ${door.y + dy}) rotate(${turn})`} filter="url(#plan-shadow)">{p.out}</g>;
  };

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${-M} ${-M} ${vw} ${vh}`} width={vw} height={vh} fontFamily="Arial, sans-serif">
      <defs>
        <filter id="plan-grey"><feColorMatrix type="saturate" values="0" /></filter>
        <filter id="plan-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="3" dy="4" stdDeviation="3" floodColor="#2A2119" floodOpacity="0.32" /></filter>
        <filter id="plan-tree-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="12" dy="15" stdDeviation="7" floodColor="#1F2A14" floodOpacity="0.38" /></filter>
        <filter id="plan-wall-shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="7" dy="9" stdDeviation="5" floodColor="#1F1A14" floodOpacity="0.45" /></filter>
      </defs>
      <rect x={-M} y={-M} width={vw} height={vh} fill={color ? "#B9CB97" : "#fff"} />
      {color && garden()}
      {color && modules.map((m) => <Floor key={cellKey(m.row, m.col)} x={at(m).x + 12} y={at(m).y + 12} w={276} h={276} wet={m.moduleType === "bathroom" && !splitOf(m)} />)}
      {color && modules.flatMap((m) => (splitOf(m) ?? []).filter((p) => p.type === "bathroom").map((p) => <Floor key={`wet-${cellKey(m.row, m.col)}`} x={at(m).x + p.x * PX} y={at(m).y + p.z * PX} w={p.width * PX} h={p.depth * PX} wet />))}
      {modules.map((m, i) => {
        const { furniture, overrides } = getModuleLayout(m);
        return <g key={cellKey(m.row, m.col)} transform={`translate(${at(m).x} ${at(m).y})`}>
          <PlanFurnitureSymbols items={furniture.map((f) => applyOverride(f, overrides[f.id]))} look={look} people={color && i < 2 ? 1 : 0} />
        </g>;
      })}
      {color ? (
        <g>
          <g filter="url(#plan-wall-shadow)">
            {parts.map((p) => {
              const [x, y, w, h] = { north: [p.x, p.y, 300, WALL], south: [p.x, p.y + 300 - WALL, 300, WALL], west: [p.x, p.y, WALL, 300], east: [p.x + 300 - WALL, p.y, WALL, 300] }[p.side];
              return <rect key={p.key} x={x} y={y} width={w} height={h} fill="#4A453F" />;
            })}
          </g>
          <g transform={`scale(${PX / 40}) translate(${-o0.x * 40} ${-o0.y * 40})`}>
            {/* The picture has dark solid walls: every window is drawn as glass, the high one too. */}
            {parts.filter((p) => p.opening).map((p) => <OpeningSymbol key={p.key} o={{ ...p.opening!, high: undefined }} at={p.frame} interior={p.interior} />)}
          </g>
          {person()}
        </g>
      ) : <g filter={ink === "grey" ? "url(#plan-grey)" : undefined}><TimberPlan modules={modules} x={0} y={0} pxPerM={PX} /></g>}
      {modules.flatMap((m) => (splitOf(m) ?? [{ type: m.moduleType, x: 0.25, z: 0.25, width: ROOM_INTERIOR_M, depth: ROOM_INTERIOR_M, area: ROOM_INTERIOR_M ** 2 }]).map((part) => ({ m, part }))).map(({ m, part }) => {
        const { furniture, overrides } = getModuleLayout(m), c = at(m);
        const floor = { x: c.x + part.x * PX + 4, y: c.y + part.z * PX + 4, w: part.width * PX - 8, h: part.depth * PX - 8 };
        const name = tx(MODULE_TYPES.find((t) => t.id === part.type)?.label ?? part.type), area = `${part.area.toFixed(2).replace(".", ",")} m²`;
        const things: Rect[] = furniture.map((f) => applyOverride(f, overrides[f.id])).filter((f) => !/rug|runner/i.test(f.label)).map((f) => ({ x: c.x + f.x * PX, y: c.y + f.z * PX, w: f.width * PX, h: f.depth * PX }));
        for (const k of [1, 0.85, 0.7]) {
          const w = Math.max(name.length * 8.4, area.length * 6) * k + 6, h = 32 * k;
          const s = freeSpot(floor, w, h, [...things, ...swings]) ?? (k === 0.7 ? freeSpot(floor, w, h, things) : null);
          if (s) return <g key={`t-${cellKey(m.row, m.col)}-${part.type}`} textAnchor="middle" fill={color ? "#3A3029" : "#000"}>
            <text x={s.x + w / 2} y={s.y + 14 * k} fontSize={14 * k} fontWeight="bold">{name}</text><text x={s.x + w / 2} y={s.y + 28 * k} fontSize={11 * k}>{area}</text>
          </g>;
        }
        return null;
      })}
      {!color && <>
        <PlanAxes axes={axes} x={0} y={0} w={W} h={H} pxPerM={PX} top={92} left={92} color={ink === "grey" ? "#000" : AXIS_RED} />
        <AxisChain stops={[0, ...axes.x.map((a) => a.m), W / PX]} at={-28} from={0} pxPerM={PX} size={11} />
        <AxisChain stops={[0, W / PX]} at={-54} from={0} pxPerM={PX} size={11} />
        <AxisChain vertical stops={[0, ...axes.y.map((a) => a.m), H / PX]} at={-28} from={0} pxPerM={PX} size={11} />
        <AxisChain vertical stops={[0, H / PX]} at={-54} from={0} pxPerM={PX} size={11} />
        <g transform={`translate(${W + 70} -50)`} stroke="#000" fill="none"><circle r="20" strokeWidth="0.8" /><path d="M0 -26L8 14L0 7Z" fill="#000" strokeWidth="0.8" /><path d="M0 -26L-8 14L0 7Z" strokeWidth="0.8" /><text y={-32} fontSize={13} textAnchor="middle" fill="#000" stroke="none" fontWeight="bold">N</text></g>
        <g transform={`translate(0 ${H + 60})`}>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 50} width={50} height={6} fill={i % 2 ? "#fff" : "#000"} stroke="#000" strokeWidth="0.8" />)}
          {[0, 1, 2].map((i) => <text key={i} x={i * 100} y={20} fontSize={10} textAnchor="middle">{i} {i === 2 ? "m" : ""}</text>)}
          {title && <text x={W} y={10} fontSize={16} fontWeight="bold" textAnchor="end">{title}</text>}
        </g>
      </>}
    </svg>
  );
}
