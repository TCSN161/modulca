/**
 * A-01 plan (reuses the app's CombinedFloorPlanDrawing at true scale),
 * A-02 foundation plan (3 variants), A-05 roof plan. DOM SVG in A3 paper mm
 * (420 × 297); the title block is added by the PDF page on top.
 */
import CombinedFloorPlanDrawing from "@/features/design/components/technical/drawings/CombinedFloorPlanDrawing";
import type { ModuleConfig } from "@/features/design/store";
import { MVP_BUILDUP_RO } from "@/features/design/specs/tierBuildUps";
import { roNum } from "../conformity";
import { lowHeightWarningRo } from "../lowHeight";
import { MODULE_EXT_M } from "../projectData";
import type { ProjectData } from "../types";
import { gridBox, paper, supports } from "./geometry";
import { planTranslateRo } from "./roLabels";
import { Caption, DimH, DimV, FS, Hatch, LW, Note, TranslateScope } from "./svgKit";

export interface SheetProps { modules: ModuleConfig[]; project: ProjectData; denom: number }

/** Free drawing area on the A3 sheet (left of / above the title block). */
export const AREA = { x: 25, y: 18, w: 380, h: 200, cx: 215, cy: 112 };

function footprint(modules: ModuleConfig[], denom: number) {
  const b = gridBox(modules);
  const W = paper((b.maxCol - b.minCol + 1) * MODULE_EXT_M, denom);
  const H = paper((b.maxRow - b.minRow + 1) * MODULE_EXT_M, denom);
  return { b, W, H, ox: AREA.cx - W / 2, oy: AREA.cy - H / 2 };
}

function Notes({ x, y, lines }: { x: number; y: number; lines: string[] }) {
  return (
    <g>
      {lines.map((l, i) => (
        <text key={i} x={x} y={y + i * 4} fontSize={FS.small} fontWeight={i === 0 ? "bold" : undefined}>{l}</text>
      ))}
    </g>
  );
}

/** Break a long note at " — " so it fits the left column of the sheet. */
const splitNote = (t: string) => t.split(" — ").map((p, i, a) => (i < a.length - 1 ? `${p} —` : p));

/** A-01: the app's combined plan, scaled so 1 m = 1000/denom mm on paper. */
export function PlanSheet({ modules, project, denom }: SheetProps) {
  const b = gridBox(modules);
  const totalW = (b.maxCol - b.minCol + 1) * 3000;
  const totalH = (b.maxRow - b.minRow + 1) * 3000;
  // Same fit as CombinedFloorPlanDrawing (px per real mm, origin in its 800 × 900 box).
  const S = Math.min(680 / totalW, 600 / totalH);
  const cx = (800 - totalW * S) / 2 + (totalW * S) / 2;
  const cy = 95 + (600 - totalH * S) / 2 + (totalH * S) / 2;
  const k = 1 / denom / S;
  const tx = AREA.cx - 20 - k * cx;
  const ty = AREA.cy - k * cy;
  return (
    <g>
      <g transform={`translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${k.toFixed(5)})`}>
        <TranslateScope translate={planTranslateRo}>
          <CombinedFloorPlanDrawing modules={modules} />
        </TranslateScope>
      </g>
      <Caption x={AREA.cx - 20} y={AREA.cy + paper(totalH / 1000, denom) / 2 + 24} title="PLAN PARTER" scale={`1:${denom}`} />
      <Notes x={AREA.x + 2} y={AREA.y + 150} lines={[
        "Suprafețe",
        `Suprafață construită: ${roNum(project.builtAreaM2)} m²`,
        `Suprafață utilă: ${roNum(project.usableAreaM2)} m²`,
        `Funcțiune: ${project.useRo}`,
        "Cote în cm; mobilierul este orientativ.",
        ...(lowHeightWarningRo(project) ? ["", ...splitNote(lowHeightWarningRo(project)!)] : []),
      ]} />
    </g>
  );
}

const FOUNDATION_NOTES: Record<ProjectData["foundation"], string[]> = {
  pads: [
    "Varianta (a) — tălpi / plăci prefabricate așezate",
    "Plăci de beton prefabricate 40×40×10 cm pe pat de pietriș compactat 10 cm,",
    "fără excavare și fără beton turnat; nivelare cu plăci de reglaj; se scot la demontare.",
    "Implicită pentru P2 (art. 299 alin. 2 lit. c): „fără fundație”.",
  ],
  "screw-piles": [
    "Varianta (b) — piloți metalici înșurubați",
    "Piloți Ø76 mm, L ≈ 1,0–1,5 m (după teren), cu placă de capăt 15×15 cm, zincați;",
    "se scot prin deșurubare la demontare.",
    "P2 numai cu răspunsul scris al primăriei (cerere art. 295 alin. 9); altfel P3.",
  ],
  concrete: [
    "Varianta (c) — radier din beton armat",
    "Radier 15 cm pe pat de pietriș 15 cm și folie; depășește conturul cu 10 cm.",
    "NU se încadrează la „fără formalități”: notificare (P3) sau autorizație (P4).",
  ],
};

/** A-02: supports under the modules (or the raft), with the variant's notes. */
export function FoundationSheet({ modules, project, denom }: SheetProps) {
  const { W, H, ox, oy } = footprint(modules, denom);
  const sup = supports(modules, project.foundation);
  const xs = [...new Set(sup.map((s) => s.x))].sort((a, c) => a - c);
  const ys = [...new Set(sup.map((s) => s.y))].sort((a, c) => a - c);
  const b = gridBox(modules);
  const pad = paper(project.foundation === "pads" ? 0.4 : 0.15, denom);
  return (
    <g>
      {project.foundation === "concrete" && (
        <g>
          <rect x={ox - paper(0.1, denom)} y={oy - paper(0.1, denom)} width={W + paper(0.2, denom)} height={H + paper(0.2, denom)} fill="none" stroke="#000" strokeWidth={LW.cut} />
          <Hatch x={ox - paper(0.1, denom)} y={oy - paper(0.1, denom)} w={W + paper(0.2, denom)} h={H + paper(0.2, denom)} step={2} />
        </g>
      )}
      {modules.map((m) => (
        <rect key={`${m.row},${m.col}`} x={ox + paper((m.col - b.minCol) * 3, denom)} y={oy + paper((m.row - b.minRow) * 3, denom)}
          width={paper(3, denom)} height={paper(3, denom)} fill="none" stroke="#000" strokeWidth={LW.mid} strokeDasharray="2 1" />
      ))}
      {sup.map((s, i) => {
        const x = ox + paper(s.x, denom), y = oy + paper(s.y, denom);
        return project.foundation === "pads" ? (
          <g key={i}>
            <rect x={x - pad / 2} y={y - pad / 2} width={pad} height={pad} fill="#fff" stroke="#000" strokeWidth={LW.cut} />
            <Hatch x={x - pad / 2} y={y - pad / 2} w={pad} h={pad} step={1} />
          </g>
        ) : (
          <g key={i}>
            <rect x={x - pad / 2} y={y - pad / 2} width={pad} height={pad} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
            <circle cx={x} cy={y} r={paper(0.038, denom)} fill="#000" />
          </g>
        );
      })}
      {xs.length > 1 && xs.slice(1).map((x, i) => (
        <DimH key={i} x1={ox + paper(xs[i], denom)} x2={ox + paper(x, denom)} y={oy - 8} cm={(x - xs[i]) * 100} />
      ))}
      {ys.length > 1 && ys.slice(1).map((y, i) => (
        <DimV key={i} x={ox - 8} y1={oy + paper(ys[i], denom)} y2={oy + paper(y, denom)} cm={(y - ys[i]) * 100} />
      ))}
      <DimH x1={ox} x2={ox + W} y={oy - 15} cm={(W * denom) / 10} />
      <DimV x={ox - 17} y1={oy} y2={oy + H} cm={(H * denom) / 10} />
      <text x={ox + W + 4} y={oy + H + 4} fontSize={FS.small}>conturul modulului (deasupra)</text>
      <Caption x={AREA.cx} y={oy + H + 22} title="PLAN FUNDARE" scale={`1:${denom}`} />
      <Notes x={AREA.x + 2} y={AREA.y + 160} lines={FOUNDATION_NOTES[project.foundation]} />
      <text x={AREA.x + 2} y={AREA.y + 160 + FOUNDATION_NOTES[project.foundation].length * 4 + 2} fontSize={FS.small}>
        Celelalte variante: (a) tălpi așezate · (b) piloți înșurubați · (c) radier beton — vezi memoriul tehnic.
      </text>
      <text x={AREA.x + 2} y={AREA.y + 160 + FOUNDATION_NOTES[project.foundation].length * 4 + 6} fontSize={FS.small}>Cote în cm.</text>
    </g>
  );
}

/** A-05 / A-06: flat roof, 2 % slope to a gutter on the north edge. */
export function RoofSheet({ modules, project, denom }: SheetProps) {
  const { W, H, ox, oy } = footprint(modules, denom);
  const t = paper(0.1, denom);
  const midX = ox + W / 2;
  return (
    <g>
      <rect x={ox} y={oy} width={W} height={H} fill="none" stroke="#000" strokeWidth={LW.heavy} />
      <rect x={ox + t} y={oy + t} width={W - 2 * t} height={H - 2 * t} fill="none" stroke="#000" strokeWidth={LW.thin} />
      <line x1={midX} y1={oy + H - 8} x2={midX} y2={oy + 10} stroke="#000" strokeWidth={LW.mid} />
      <polygon points={`${midX},${oy + 7} ${midX - 1.5},${oy + 11} ${midX + 1.5},${oy + 11}`} fill="#000" />
      <text x={midX + 2} y={oy + H / 2} fontSize={FS.normal}>pantă 2 %</text>
      <rect x={ox} y={oy - paper(0.12, denom)} width={W} height={paper(0.12, denom)} fill="none" stroke="#000" strokeWidth={LW.mid} />
      <circle cx={ox + paper(0.2, denom)} cy={oy - paper(0.06, denom)} r={paper(0.05, denom)} fill="none" stroke="#000" strokeWidth={LW.mid} />
      <Note x={ox + W * 0.7} y={oy - paper(0.06, denom)} tx={ox + W + 10} ty={oy - 8} text="jgheab + burlan Ø80 mm" />
      <Note x={ox + W * 0.75} y={oy + H * 0.6} tx={ox + W + 10} ty={oy + H * 0.6} text={MVP_BUILDUP_RO.roof} />
      <Note x={ox + W - t / 2} y={oy + H * 0.3} tx={ox + W + 10} ty={oy + H * 0.3} text="atic / bordură din lemn, șorț de tablă" />
      <DimH x1={ox} x2={ox + W} y={oy + H + 8} cm={(W * denom) / 10} />
      <DimV x={ox - 8} y1={oy} y2={oy + H} cm={(H * denom) / 10} />
      <Caption x={AREA.cx} y={oy + H + 24} title="PLAN ACOPERIȘ" scale={`1:${denom}`} />
      <Notes x={AREA.x + 2} y={AREA.y + 170} lines={[
        "Acoperiș plat (terasă necirculabilă)",
        `Înălțimea maximă a construcției de la teren: ${roNum(project.totalHeightM)} m.`,
        "Apele pluviale se descarcă pe teren propriu, la cel puțin 1 m de limita vecină.",
        "Cote în cm.",
      ]} />
    </g>
  );
}
