/**
 * A-03 cross section A-A and A-04 / A-05 elevations (2 per sheet), drawn
 * from the project's build-up (geometry.ts). DOM SVG in A3 paper mm.
 */
import type { WallSide } from "@/features/design/store";
import { roNum } from "../conformity";
import { MODULE_EXT_M } from "../projectData";
import { buildUp, facadeWidth, gridBox, openings, paper, SIDE_RO, WALL_M, type BuildUp } from "./geometry";
import { AREA, type SheetProps } from "./planSheets";
import { Boards, Caption, DimH, DimV, FS, Ground, Hatch, Level, LW, Note } from "./svgKit";

/** Supports under a run of `n` modules, seen from the side. */
function SupportsSide({ x, yG, n, bu, denom, f }: { x: number; yG: number; n: number; bu: BuildUp; denom: number; f: SheetProps["project"]["foundation"] }) {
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

/** A-03: section through the middle row, looking north. */
export function SectionSheet({ modules, project, denom }: SheetProps) {
  const p = (m: number) => paper(m, denom);
  const bu = buildUp(project);
  const b = gridBox(modules);
  const midRow = b.minRow + Math.floor((b.maxRow - b.minRow) / 2);
  const cols = modules.filter((m) => m.row === midRow).map((m) => m.col - b.minCol);
  const n = b.maxCol - b.minCol + 1;
  const W = p(n * MODULE_EXT_M);
  const x0 = AREA.cx - W / 2 - 10;
  const yG = AREA.cy + p(bu.total) / 2 - 5;
  const yFloorBot = yG - p(bu.groundGap);
  const yFloorTop = yFloorBot - p(bu.floor);
  const yCeil = yFloorTop - p(bu.clear);
  const yTop = yCeil - p(bu.roof);
  const w = p(WALL_M);
  // Screw piles go ~1.2 m into the ground; keep the dimension below them.
  const below = project.foundation === "screw-piles" ? p(1.2) : 2;
  return (
    <g>
      <Ground x1={x0 - 15} x2={x0 + W + 15} y={yG} />
      <SupportsSide x={x0} yG={yG} n={n} bu={bu} denom={denom} f={project.foundation} />
      {cols.map((c) => {
        const mx = x0 + p(c * 3);
        const mw = p(3);
        return (
          <g key={c}>
            <rect x={mx} y={yTop} width={mw} height={yFloorBot - yTop} fill="#fff" stroke="#000" strokeWidth={LW.cut} />
            <Hatch x={mx} y={yTop} w={mw} h={yFloorBot - yTop} step={1.4} />
            <rect x={mx + w} y={yCeil} width={mw - 2 * w} height={yFloorTop - yCeil} fill="#fff" stroke="#000" strokeWidth={LW.cut} />
            <line x1={mx + w} y1={yFloorTop - 0.4} x2={mx + mw - w} y2={yFloorTop - 0.4} stroke="#000" strokeWidth={LW.thin} />
          </g>
        );
      })}
      <DimV x={x0 - 6} y1={yTop} y2={yCeil} cm={bu.roof * 100} />
      <DimV x={x0 - 6} y1={yCeil} y2={yFloorTop} cm={bu.clear * 100} />
      <DimV x={x0 - 6} y1={yFloorTop} y2={yFloorBot} cm={bu.floor * 100} />
      <DimV x={x0 - 6} y1={yFloorBot} y2={yG} cm={bu.groundGap * 100} />
      <DimV x={x0 - 20} y1={yTop} y2={yG} cm={bu.total * 100} />
      <DimH x1={x0} x2={x0 + W} y={yG + below + 6} cm={n * 300} />
      <Level x={x0 + W + 6} y={yTop} value={bu.topLevel} />
      <Level x={x0 + W + 6} y={yFloorTop} value={0} />
      <Level x={x0 + W + 6} y={yG} value={bu.groundLevel} />
      <Note x={x0 + W - p(1)} y={yTop + p(bu.roof) / 2} tx={x0 + W + 28} ty={yTop - 6} text="acoperiș: EPDM, OSB 18 mm, grinzi lemn C24 + izolație" />
      <Note x={x0 + W - w / 2} y={yCeil + p(bu.clear) / 2} tx={x0 + W + 28} ty={yCeil + p(bu.clear) / 2} text="perete 25 cm: lambriu, folie, montanți lemn + vată, OSB, finisaj" />
      <Note x={x0 + W - p(1)} y={yFloorTop + p(bu.floor) / 2} tx={x0 + W + 28} ty={yFloorTop + 6} text="pardoseală: casetă din lemn 25 cm, izolată" />
      <Caption x={x0 + W / 2} y={yG + below + 20} title="SECȚIUNE A-A" scale={`1:${denom}`} />
      <text x={AREA.x + 2} y={AREA.y + 188} fontSize={FS.small} fontWeight="bold">
        {`Înălțimea maximă de la teren: ${roNum(bu.total)} m · înălțime liberă: ${roNum(bu.clear)} m · ±0,00 = cota pardoselii finite`}
      </text>
      <text x={AREA.x + 2} y={AREA.y + 192} fontSize={FS.small}>Cote în cm. Straturile sunt orientative (R7), de confirmat de proiectant.</text>
    </g>
  );
}

function Elevation({ modules, project, denom, side, cx, yG }: SheetProps & { side: WallSide; cx: number; yG: number }) {
  const p = (m: number) => paper(m, denom);
  const bu = buildUp(project);
  const Wm = facadeWidth(modules, side);
  const W = p(Wm);
  const x0 = cx - W / 2;
  const yBodyBot = yG - p(bu.groundGap);
  const yTop = yG - p(bu.total);
  const yFloorTop = yBodyBot - p(bu.floor);
  const fascia = p(bu.roof);
  const ops = openings(modules, side, project);
  return (
    <g>
      <Ground x1={x0 - 8} x2={x0 + W + 8} y={yG} />
      <SupportsSide x={x0} yG={yG} n={Math.round(Wm / 3)} bu={bu} denom={denom} f={project.foundation} />
      <rect x={x0} y={yTop} width={W} height={yBodyBot - yTop} fill="#fff" stroke="#000" strokeWidth={LW.cut} />
      <Boards x={x0} y={yTop + fascia} w={W} h={yBodyBot - yTop - fascia} step={p(0.12)} />
      <rect x={x0 - 0.3} y={yTop} width={W + 0.6} height={fascia} fill="#555" stroke="#000" strokeWidth={LW.mid} />
      {ops.map((o, i) => {
        const ox = x0 + p(o.x);
        const oy = yFloorTop - p(o.head);
        const ow = p(o.width);
        const oh = p(o.head - o.sill);
        return (
          <g key={i}>
            <rect x={ox} y={oy} width={ow} height={oh} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
            {o.kind === "window" ? (
              <g>
                <line x1={ox + ow / 2} y1={oy} x2={ox + ow / 2} y2={oy + oh} stroke="#000" strokeWidth={LW.thin} />
                <line x1={ox} y1={oy} x2={ox + ow / 2} y2={oy + oh / 2} stroke="#000" strokeWidth={LW.thin} strokeDasharray="0.8 0.6" />
              </g>
            ) : (
              <g>
                <line x1={ox} y1={oy} x2={ox + ow} y2={oy + oh / 2} stroke="#000" strokeWidth={LW.thin} strokeDasharray="0.8 0.6" />
                <circle cx={ox + ow - 1.5} cy={oy + oh / 2 + 1} r={0.4} fill="#000" />
              </g>
            )}
          </g>
        );
      })}
      <DimV x={x0 - 5} y1={yTop} y2={yG} cm={bu.total * 100} />
      <DimH x1={x0} x2={x0 + W} y={yG + 7} cm={Wm * 100} />
      <Level x={x0 + W + 5} y={yTop} value={bu.topLevel} />
      <Level x={x0 + W + 5} y={yG} value={bu.groundLevel} />
      <Caption x={cx} y={yG + 18} title={`FAȚADA ${SIDE_RO[side].toUpperCase()}`} scale={`1:${denom}`} />
    </g>
  );
}

/** A-04 / A-05: two elevations side by side + finishes note. */
export function ElevationSheet({ sides, ...props }: SheetProps & { sides: [WallSide, WallSide] }) {
  const bu = buildUp(props.project);
  const yG = AREA.cy + paper(bu.total, props.denom) / 2;
  return (
    <g>
      <Elevation {...props} side={sides[0]} cx={AREA.cx - 95} yG={yG} />
      <Elevation {...props} side={sides[1]} cx={AREA.cx + 85} yG={yG} />
      <text x={AREA.x + 2} y={AREA.y + 184} fontSize={FS.small} fontWeight="bold">Materiale și culori</text>
      <text x={AREA.x + 2} y={AREA.y + 188} fontSize={FS.small}>{`Finisaj exterior: ${props.project.claddingRo}; culori: ${props.project.colorRo}.`}</text>
      <text x={AREA.x + 2} y={AREA.y + 192} fontSize={FS.small}>Acoperiș plat cu atic din lemn și șorț de tablă gri antracit. Tâmplărie din lemn / PVC cu geam termoizolant.</text>
    </g>
  );
}
