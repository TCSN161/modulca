import type { ModuleConfig } from "../../../store";
import { fitPxPerMm, FOUNDATION_AREA } from "../sheetScale";
import { isSunk } from "../../../annex/moduleHeight";
import FoundationInset, { FOUNDATION_TEXT } from "./FoundationInset";
import { fmtMm } from "./sheetParts";
import { sameName, wrap, type Lang } from "./wallTexts";
import { MODULE_TYPES } from "@/shared/types";
import { cellStartMm, gridLineMm, gridSpanMm } from "./pitchGrid";

/** The name the user gave, or the room type when it says the same. */
function roomName(m: ModuleConfig): string {
  const type = MODULE_TYPES.find((t) => t.id === m.moduleType)?.label ?? m.moduleType;
  return sameName(m.label, type) ? type : m.label;
}

interface Props {
  modules?: ModuleConfig[];
  lang?: Lang;
  tx?: (s: string) => string;
}

/**
 * Foundation Detail Drawing — architectural convention.
 *
 * Renders a professional foundation plan with:
 *   - Screw piles (standard symbol: circle with X) at module corners
 *   - Dimension chains for pile spacing (5.36: 2.75 m pitch, piles on the
 *     outer faces, the shared-wall axes and the module centres)
 *   - Grid reference labels (A/B/C columns, 1/2/3 rows)
 *   - Lower half: FoundationInset.tsx (count, support detail, notes)
 *
 * Outer title block / border / scale bar are provided by the parent
 * TechnicalDrawing.tsx shell, so this component only returns a <g>.
 */
export default function FoundationDetailDrawing({ modules, lang = "en", tx = (s) => s }: Props) {
  // the whole house stands on one kind of support: sunk only when every module is
  const heights = (modules ?? []).map((m) => m.heightVariant);
  const sunk = heights.length > 0 && heights.every(isSunk);
  const height = sunk ? "sunk" : heights.find((v) => !isSunk(v));
  const hasMultiple = modules && modules.length > 1;

  // Grid bounds for plan layout
  const rows = hasMultiple && modules
    ? Math.max(...modules.map((m) => m.row)) - Math.min(...modules.map((m) => m.row)) + 1
    : 1;
  const cols = hasMultiple && modules
    ? Math.max(...modules.map((m) => m.col)) - Math.min(...modules.map((m) => m.col)) + 1
    : 1;
  const minRow = hasMultiple && modules ? Math.min(...modules.map((m) => m.row)) : 0;
  const minCol = hasMultiple && modules ? Math.min(...modules.map((m) => m.col)) : 0;

  // Plan block geometry — centered in upper half of sheet
  const { w: maxPlanW, h: maxPlanH } = FOUNDATION_AREA;
  const totalW_mm = gridSpanMm(cols);
  const totalH_mm = gridSpanMm(rows);
  const S = fitPxPerMm(modules ?? [], maxPlanW, maxPlanH);
  const planW = totalW_mm * S;
  const planH = totalH_mm * S;
  const planOx = 80 + (maxPlanW - planW) / 2;
  const planOy = 128 + (maxPlanH - planH) / 2;

  // Collect unique pile positions (shared at module corners)
  interface Pile { x: number; y: number; mark: string; centre: boolean }
  const pileMap = new Map<string, Pile>();
  const pushPile = (gx: number, gy: number) => {
    // gx, gy in grid units (0..cols, 0..rows)
    const key = `${gx},${gy}`;
    if (!pileMap.has(key)) {
      const mark = `P${pileMap.size + 1}`;
      pileMap.set(key, {
        x: planOx + gridLineMm(gx, cols) * S,
        y: planOy + gridLineMm(gy, rows) * S,
        mark,
        centre: !Number.isInteger(gx),
      });
    }
  };

  if (hasMultiple && modules) {
    for (const mod of modules) {
      const c = mod.col - minCol;
      const r = mod.row - minRow;
      pushPile(c, r);
      pushPile(c + 1, r);
      pushPile(c, r + 1);
      pushPile(c + 1, r + 1);
      // Center-of-module pile for spans >= 1 module
      pushPile(c + 0.5, r + 0.5);
    }
  } else {
    // Single module: 4 corners + 1 center
    pushPile(0, 0);
    pushPile(1, 0);
    pushPile(0, 1);
    pushPile(1, 1);
    pushPile(0.5, 0.5);
  }

  const piles = Array.from(pileMap.values());
  // Column letters A, B, C ...  Row numbers 1, 2, 3 ...
  const colLetter = (i: number) => String.fromCharCode(65 + i);

  return (
    <g>
      {/* ═══ SVG defs ═══ */}
      <defs>
        <pattern id="fd-ground-plan" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="10" stroke="#A89377" strokeWidth="0.3" opacity="0.25" />
        </pattern>
      </defs>

      {/* ═══════════════════════════════════════════════════ */}
      {/*  FOUNDATION PLAN (upper half of sheet)              */}
      {/* ═══════════════════════════════════════════════════ */}

      {/* Ground shading under footprint */}
      <rect x={planOx - 20} y={planOy - 20} width={planW + 40} height={planH + 40} fill="url(#fd-ground-plan)" opacity="0.5" />

      {/* Module outlines */}
      {hasMultiple && modules
        ? modules.map((mod, mi) => {
            const c = mod.col - minCol;
            const r = mod.row - minRow;
            // 5.36: each module's 3 m box on the 2.75 m pitch (neighbours overlap by one wall)
            const mx = planOx + cellStartMm(c) * S;
            const my = planOy + cellStartMm(r) * S;
            const mw = 3000 * S;
            const mh = 3000 * S;
            return (
              <g key={`mod-${mi}`}>
                <rect x={mx} y={my} width={mw} height={mh} fill="#F5F3EE" stroke="#555" strokeWidth="0.8" />
                <text x={mx + mw / 2} y={my + mh / 2 + 20} fontSize="7" textAnchor="middle" fill="#888" opacity="0.7" letterSpacing="1">
                  {tx(roomName(mod))}
                </text>
              </g>
            );
          })
        : (
            <g>
              <rect x={planOx} y={planOy} width={planW} height={planH} fill="#F5F3EE" stroke="#555" strokeWidth="0.8" />
              <text x={planOx + planW / 2} y={planOy + planH / 2 + 20} fontSize="7" textAnchor="middle" fill="#888" opacity="0.7" letterSpacing="1">
                {tx(modules?.[0]?.label ?? "Module")}
              </text>
            </g>
          )}

      {/* ─── Grid reference markers (A, B, C for columns; 1, 2, 3 for rows) ─── */}
      {Array.from({ length: cols + 1 }).map((_, i) => {
        const gx = planOx + gridLineMm(i, cols) * S;
        return (
          <g key={`gref-c-${i}`}>
            <line x1={gx} y1={planOy - 43} x2={gx} y2={planOy - 4} stroke="#000" strokeWidth="0.3" strokeDasharray="2,2" />
            <circle cx={gx} cy={planOy - 52} r="9" fill="#fff" stroke="#000" strokeWidth="0.7" />
            <text x={gx} y={planOy - 48} fontSize="9" fontWeight="bold" textAnchor="middle" fill="#000">
              {colLetter(i)}
            </text>
          </g>
        );
      })}
      {Array.from({ length: rows + 1 }).map((_, i) => {
        const gy = planOy + gridLineMm(i, rows) * S;
        return (
          <g key={`gref-r-${i}`}>
            <line x1={planOx - 34} y1={gy} x2={planOx - 4} y2={gy} stroke="#000" strokeWidth="0.3" strokeDasharray="2,2" />
            <circle cx={planOx - 42} cy={gy} r="9" fill="#fff" stroke="#000" strokeWidth="0.7" />
            <text x={planOx - 42} y={gy + 4} fontSize="9" fontWeight="bold" textAnchor="middle" fill="#000">
              {i + 1}
            </text>
          </g>
        );
      })}

      {/* ─── Dimension chain (top) — per-bay + overall ─── */}
      {Array.from({ length: cols }).map((_, i) => {
        const x1 = planOx + gridLineMm(i, cols) * S;
        const x2 = planOx + gridLineMm(i + 1, cols) * S;
        const y = planOy - 14;
        return (
          <g key={`dim-top-${i}`}>
            <line x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth="0.4" />
            <line x1={x1 - 3} y1={y - 3} x2={x1 + 3} y2={y + 3} stroke="#000" strokeWidth="0.4" />
            <line x1={x2 - 3} y1={y - 3} x2={x2 + 3} y2={y + 3} stroke="#000" strokeWidth="0.4" />
            <text x={(x1 + x2) / 2} y={y - 4} fontSize="7" textAnchor="middle" fill="#000">{fmtMm(gridLineMm(i + 1, cols) - gridLineMm(i, cols))}</text>
          </g>
        );
      })}

      {/* ─── Dimension chain (right) — per-bay + overall ─── */}
      {Array.from({ length: rows }).map((_, i) => {
        const y1 = planOy + gridLineMm(i, rows) * S;
        const y2 = planOy + gridLineMm(i + 1, rows) * S;
        const x = planOx + planW + 14;
        return (
          <g key={`dim-right-${i}`}>
            <line x1={x} y1={y1} x2={x} y2={y2} stroke="#000" strokeWidth="0.4" />
            <line x1={x - 3} y1={y1 - 3} x2={x + 3} y2={y1 + 3} stroke="#000" strokeWidth="0.4" />
            <line x1={x - 3} y1={y2 - 3} x2={x + 3} y2={y2 + 3} stroke="#000" strokeWidth="0.4" />
            <text
              x={x + 5} y={(y1 + y2) / 2 + 3}
              fontSize="7" fill="#000"
              transform={`rotate(-90, ${x + 5}, ${(y1 + y2) / 2 + 3})`}
              textAnchor="middle"
            >
              {fmtMm(gridLineMm(i + 1, rows) - gridLineMm(i, rows))}
            </text>
          </g>
        );
      })}

      {/* ─── Overall dimension (top, offset further) ─── */}
      {cols > 1 && (
        <g>
          <line x1={planOx} y1={planOy - 28} x2={planOx + planW} y2={planOy - 28} stroke="#000" strokeWidth="0.5" />
          <line x1={planOx - 4} y1={planOy - 32} x2={planOx + 4} y2={planOy - 24} stroke="#000" strokeWidth="0.5" />
          <line x1={planOx + planW - 4} y1={planOy - 32} x2={planOx + planW + 4} y2={planOy - 24} stroke="#000" strokeWidth="0.5" />
          <text x={planOx + planW / 2} y={planOy - 31} fontSize="8" fontWeight="bold" textAnchor="middle" fill="#000">
            {totalW_mm}
          </text>
        </g>
      )}
      {rows > 1 && (
        <g>
          <line x1={planOx + planW + 28} y1={planOy} x2={planOx + planW + 28} y2={planOy + planH} stroke="#000" strokeWidth="0.5" />
          <line x1={planOx + planW + 24} y1={planOy - 4} x2={planOx + planW + 32} y2={planOy + 4} stroke="#000" strokeWidth="0.5" />
          <line x1={planOx + planW + 24} y1={planOy + planH - 4} x2={planOx + planW + 32} y2={planOy + planH + 4} stroke="#000" strokeWidth="0.5" />
          <text
            x={planOx + planW + 36} y={planOy + planH / 2}
            fontSize="8" fontWeight="bold" fill="#000"
            transform={`rotate(-90, ${planOx + planW + 36}, ${planOy + planH / 2})`}
            textAnchor="middle"
          >
            {totalH_mm}
          </text>
        </g>
      )}

      {/* ─── Screw pile symbols (circle with X) ─── */}
      {piles.map((p, i) => (
        <g key={`pile-plan-${i}`}>
          <circle cx={p.x} cy={p.y} r="5" fill="#2d2d2d" stroke="#000" strokeWidth="0.8" />
          <line x1={p.x - 3.5} y1={p.y - 3.5} x2={p.x + 3.5} y2={p.y + 3.5} stroke="#fff" strokeWidth="0.8" />
          <line x1={p.x + 3.5} y1={p.y - 3.5} x2={p.x - 3.5} y2={p.y + 3.5} stroke="#fff" strokeWidth="0.8" />
          {/* Mark label */}
          <text x={p.x + 7} y={p.y - 5} fontSize="5.5" fill="#000" fontWeight="bold">{p.mark}</text>
        </g>
      ))}

      {/* ─── North arrow (top-right corner of plan) ─── */}
      <g>
        <circle cx={planOx + planW - 18} cy={planOy + 18} r="11" fill="#fff" stroke="#000" strokeWidth="0.5" />
        <line x1={planOx + planW - 18} y1={planOy + 26} x2={planOx + planW - 18} y2={planOy + 10} stroke="#000" strokeWidth="0.8" />
        <polygon
          points={`${planOx + planW - 18},${planOy + 6} ${planOx + planW - 22},${planOy + 14} ${planOx + planW - 18},${planOy + 12}`}
          fill="#000"
        />
        <polygon
          points={`${planOx + planW - 18},${planOy + 6} ${planOx + planW - 14},${planOy + 14} ${planOx + planW - 18},${planOy + 12}`}
          fill="none" stroke="#000" strokeWidth="0.4"
        />
        <text x={planOx + planW - 18} y={planOy + 3} fontSize="7" fontWeight="bold" textAnchor="middle" fill="#000">N</text>
      </g>

      {/* Key of the symbol */}
      <g>
        <circle cx={46} cy={92} r="5" fill="#2d2d2d" stroke="#000" strokeWidth="0.8" />
        <line x1={42.5} y1={88.5} x2={49.5} y2={95.5} stroke="#fff" strokeWidth="0.8" />
        <line x1={49.5} y1={88.5} x2={42.5} y2={95.5} stroke="#fff" strokeWidth="0.8" />
        {wrap(FOUNDATION_TEXT[sunk ? "rest" : "pile"][lang], 10).map((l, i) => <text key={i} x={40} y={106 + i * 8} fontSize="6.5">{l}</text>)}
      </g>

      <FoundationInset edge={piles.filter((p) => !p.centre).length} centre={piles.filter((p) => p.centre).length} height={height} lang={lang} />
    </g>
  );
}
